import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUpRight, Check, Copy, Loader2, Send, X } from 'lucide-react';
import { SOCIAL_LINKS, RESUME_PATH } from '../../config/links';
import githubData from '../../data/github-repos.json';
import { SKILLS } from '../../data/skills';
import { PROFILE } from '../../data/profile';
import { scrollToTarget } from '../../config/motion';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useFooterScroll } from '../../hooks/scroll/useFooterScroll';
import { useToast, useResumeViewer } from '../../context/uiContexts';
import Panel from '../ui/Panel';
import MediaSlot from '../ui/MediaSlot';
import Signature from '../ui/Signature';
import RollingText from '../ui/RollingText';
import TransitionLink from '../ui/TransitionLink';
import Marquee from '../ui/Marquee';

const EMAIL_ADDRESS = PROFILE.contact.email;
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '';

const FOOTER_PAGES = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Projects', id: 'projects' },
  { label: 'Experience', id: 'experience' },
  { label: 'Contact', id: 'contact' },
];

const FOOTER_TECH_STRIP = [
  ...SKILLS.Frontend.slice(0, 4),
  ...SKILLS.Backend.slice(0, 3),
  ...SKILLS.Databases.slice(0, 2),
];

export default function Footer() {
  const footerRef = useRef(null);
  const orbitRef = useRef(null);
  const frameRef = useRef(null);
  const location = useLocation();
  const isHome = location.pathname === '/';
  const { showToast } = useToast();

  const [formOpen, setFormOpen] = useState(false);
  const { openResume } = useResumeViewer();
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useMagnetic(footerRef, '[data-magnetic]', [formOpen]);

  useFooterScroll(footerRef, orbitRef, frameRef);

  const validate = () => {
    const errors = {};
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      errors.name = 'Please enter your name (at least 2 characters).';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!formData.message.trim() || formData.message.trim().length < 10) {
      errors.message = 'Please write a short message (at least 10 characters).';
    }
    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errors = validate();
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setStatus('error');
      setStatusMessage('Please check the highlighted fields before sending.');
      return;
    }

    setStatus('loading');
    setStatusMessage('');

    try {
      if (CONTACT_ENDPOINT) {
        const res = await fetch(CONTACT_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            name: formData.name.trim(),
            email: formData.email.trim(),
            message: formData.message.trim(),
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        setStatus('success');
        setStatusMessage("Thanks for reaching out! Your message has been sent and I'll reply soon.");
        setFormData({ name: '', email: '', message: '' });
      } else {
        const subject = encodeURIComponent(`Portfolio Inquiry from ${formData.name.trim()}`);
        const body = encodeURIComponent(
          `Name: ${formData.name.trim()}\nEmail: ${formData.email.trim()}\n\n${formData.message.trim()}`
        );
        window.location.href = `mailto:${EMAIL_ADDRESS}?subject=${subject}&body=${body}`;
        setStatus('success');
        setStatusMessage(
          `Your email draft to ${EMAIL_ADDRESS} is ready in your mail app. You can also copy the email address above.`
        );
        setFormData({ name: '', email: '', message: '' });
      }
    } catch {
      setStatus('error');
      setStatusMessage(
        `Unable to send automatically right now. Please email ${EMAIL_ADDRESS} directly.`
      );
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopied(true);
      showToast('Email copied');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = SOCIAL_LINKS.emailWithSubject;
    }
  };

  return (
    <Panel
      as="footer"
      ref={footerRef}
      id="contact"
      theme="dark"
      bg="grid"
      transitionIn="curtain"
      label="Contact"
      className="lando-footer"
    >
      <div ref={frameRef} className="footer-viewport-frame" aria-hidden="true" />
      <div data-panel-content className="section-container footer-inner-content">
        {/* Large centered visual showcase block */}
        <div className="footer-center-slot">
          <MediaSlot
            caption={`${PROFILE.name.toUpperCase()} · PORTFOLIO`}
            subcaption={PROFILE.headline}
            aspectRatio="16 / 6"
            tone="forest"
            badge="SV 26"
            imageSrc="/hero/footer-banner.webp"
            imageWidth={1500}
            imageHeight={685}
            imageObjectPosition="center 55%"
            accentOutline
          />
        </div>

        <div className="footer-top-grid">
          <div className="footer-col">
            <h3 className="footer-col-title">Pages</h3>
            <ul className="footer-col-list">
              {FOOTER_PAGES.map((item) => (
                <li key={item.id}>
                  {isHome ? (
                    <a
                      href={`#${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToTarget(item.id);
                      }}
                      className="footer-link"
                    >
                      <RollingText>{item.label}</RollingText>
                    </a>
                  ) : (
                    <TransitionLink to="/" state={{ scrollTo: item.id }} className="footer-link">
                      <RollingText>{item.label}</RollingText>
                    </TransitionLink>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-col-title">Follow on</h3>
            <ul className="footer-col-list">
              <li>
                <a
                  href={SOCIAL_LINKS.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-link"
                >
                  <RollingText>GitHub</RollingText> <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SOCIAL_LINKS.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-link"
                >
                  <RollingText>LinkedIn</RollingText> <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
              <li>
                <a
                  href={SOCIAL_LINKS.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Sumit Vishnu on Instagram (opens in a new tab)"
                  className="footer-link"
                >
                  <RollingText>Instagram</RollingText> <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-col-title">Resume</h3>
            <ul className="footer-col-list">
              <li>
                <a
                  href={RESUME_PATH}
                  className="footer-link"
                  data-cursor="view"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    openResume(e.currentTarget);
                  }}
                >
                  <RollingText>View Resume</RollingText> <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </li>
              <li>
                <TransitionLink to="/projects/celebrate" className="footer-link">
                  <RollingText>Celebrate</RollingText> <ArrowUpRight size={14} aria-hidden="true" />
                </TransitionLink>
              </li>
              <li>
                <TransitionLink to="/projects/chitti-4-0" className="footer-link">
                  <RollingText>CHITTI 4.0</RollingText> <ArrowUpRight size={14} aria-hidden="true" />
                </TransitionLink>
              </li>
            </ul>
          </div>

          <div className="footer-col footer-col--cta">
            <h3 className="footer-col-title footer-contact-heading">Contact</h3>
            <a href={SOCIAL_LINKS.emailWithSubject} className="footer-email-link">
              {EMAIL_ADDRESS}
            </a>
            <a href={PROFILE.contact.phoneHref} className="footer-phone-link">
              {PROFILE.contact.phone}
            </a>
            <div className="footer-cta-actions">
              <button
                type="button"
                onClick={() => setFormOpen((v) => !v)}
                aria-expanded={formOpen}
                aria-controls="footer-contact-form"
                className="footer-say-hello"
                data-magnetic
              >
                <RollingText>{formOpen ? 'Close Form' : 'Say hello'}</RollingText>
                {formOpen ? <X size={16} aria-hidden="true" /> : <Send size={15} className="btn-arrow-icon" aria-hidden="true" />}
              </button>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="footer-copy-btn"
                data-magnetic
              >
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                <RollingText>{copied ? 'Copied' : 'Copy email'}</RollingText>
              </button>
            </div>
          </div>
        </div>

        {formOpen && (
          <form
            id="footer-contact-form"
            className="footer-contact-form"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="footer-form-row">
              <div className="floating-field">
                <input
                  id="footer-name"
                  type="text"
                  autoComplete="name"
                  required
                  placeholder=" "
                  value={formData.name}
                  onChange={(e) => {
                    setFormData((p) => ({ ...p, name: e.target.value }));
                    if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="contact-input floating-input"
                />
                <label htmlFor="footer-name" className="floating-label">
                  Name
                </label>
                <span className="input-focus-line" aria-hidden="true" />
                {fieldErrors.name && (
                  <p role="alert" className="contact-error">
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              <div className="floating-field">
                <input
                  id="footer-email"
                  type="email"
                  autoComplete="email"
                  required
                  placeholder=" "
                  value={formData.email}
                  onChange={(e) => {
                    setFormData((p) => ({ ...p, email: e.target.value }));
                    if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                  }}
                  aria-invalid={Boolean(fieldErrors.email)}
                  className="contact-input floating-input"
                />
                <label htmlFor="footer-email" className="floating-label">
                  Email
                </label>
                <span className="input-focus-line" aria-hidden="true" />
                {fieldErrors.email && (
                  <p role="alert" className="contact-error">
                    {fieldErrors.email}
                  </p>
                )}
              </div>
            </div>

            <div className="floating-field">
              <textarea
                id="footer-message"
                rows={3}
                required
                placeholder=" "
                value={formData.message}
                onChange={(e) => {
                  setFormData((p) => ({ ...p, message: e.target.value }));
                  if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.message)}
                className="contact-input floating-input"
              />
              <label htmlFor="footer-message" className="floating-label">
                Message
              </label>
              <span className="input-focus-line" aria-hidden="true" />
              {fieldErrors.message && (
                <p role="alert" className="contact-error">
                  {fieldErrors.message}
                </p>
              )}
            </div>

            {status !== 'idle' && statusMessage && (
              <div
                role={status === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                className={`contact-status contact-status--${status}`}
              >
                {status === 'success' && (
                  <svg className="status-check-svg" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.75" />
                    <path
                      className="status-check-path"
                      d="M7.5 12.5l3 3 6-6.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                <span>{statusMessage}</span>
              </div>
            )}

            <div>
              <button
                type="submit"
                disabled={status === 'loading'}
                className="footer-say-hello"
                data-magnetic
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 size={16} className="spin-icon" aria-hidden="true" /> Sending...
                  </>
                ) : (
                  <>
                    <Send size={15} className="btn-arrow-icon" aria-hidden="true" />
                    <RollingText>Send Message</RollingText>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        <div className="footer-closing">
          {/* Sponsor-style tech-chip marquee strip */}
          <div className="footer-tech-marquee" aria-label="Core stack">
            <Marquee
              items={FOOTER_TECH_STRIP}
              direction={-1}
              speed={36}
              variant="dark"
              label="Core tech stack"
            />
          </div>

          <div className="footer-closing-row">
            <div className="footer-closing-wrap">
              <p className="footer-closing-line">
                make it <span className="footer-accent-word">fast</span>, make it{' '}
                <span className="footer-accent-word">beautiful</span>, make it{' '}
                <span className="footer-accent-word">work</span>.
              </p>
            </div>

            <div className="footer-closing-marks">
              <Signature
                size="3.5rem"
                color="var(--color-accent)"
                animateOn="scroll"
                triggerClosest=".footer-closing"
                rotateStart={-12}
                rotateEnd={-8}
              />
              <div ref={orbitRef} className="footer-orbit-badge" aria-hidden="true">
                <svg viewBox="0 0 120 120" width="96" height="96">
                  <defs>
                    <path
                      id="footer-orbit-path"
                      d="M 60, 60 m -42, 0 a 42,42 0 1,1 84,0 a 42,42 0 1,1 -84,0"
                    />
                  </defs>
                  <text className="footer-orbit-text">
                    <textPath href="#footer-orbit-path">
                      SUMIT VISHNU · MERN · CHENNAI · 2026 ·
                    </textPath>
                  </text>
                  <circle cx="60" cy="60" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" />
                </svg>
              </div>
            </div>
          </div>

          <div className="footer-meta-bar">
            <span>{PROFILE.name.toUpperCase()} — {PROFILE.headline.toUpperCase()}</span>
            <span>Last synced from GitHub: {githubData.lastSynced} · © 2026</span>
          </div>
        </div>
      </div>
    </Panel>
  );
}
