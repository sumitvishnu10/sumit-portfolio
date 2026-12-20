import { useRef, useState } from 'react';
import { Check, Copy, Loader2, Send } from 'lucide-react';
import MagneticButton from '../ui/MagneticButton';
import Footer from '../layout/Footer';
import { SOCIAL_LINKS } from '../../config/links';
import { usePanelReveal } from '../../hooks/usePanelReveal';

const EMAIL_ADDRESS = 'sumitvishnu10@gmail.com';
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '';

export default function Contact() {
  const panelRef = useRef(null);
  usePanelReveal(panelRef);

  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [copied, setCopied] = useState(false);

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
          `Your email draft to ${EMAIL_ADDRESS} is ready in your mail app. You can also copy the email address below.`
        );
        setFormData({ name: '', email: '', message: '' });
      }
    } catch {
      setStatus('error');
      setStatusMessage(
        `Unable to send automatically right now. Please email ${EMAIL_ADDRESS} directly or use the mail button below.`
      );
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL_ADDRESS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.location.href = SOCIAL_LINKS.emailWithSubject;
    }
  };

  return (
    <section
      ref={panelRef}
      id="contact"
      className="panel contact-panel"
      data-panel="contact"
      data-label="Contact"
      data-theme="night"
    >
      <div className="panel-bg-wrap" aria-hidden="true">
        <img
          src="/assets/contact_sunset.webp"
          alt=""
          className="panel-bg"
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div
        className="panel-wash"
        aria-hidden="true"
        style={{ backgroundColor: 'rgba(30, 33, 43, 0.86)' }}
      />

      <div className="panel-inner contact-grid">
        <div>
          <p className="panel-eyebrow panel-fade" style={{ color: 'var(--color-warm-sunlight)' }}>
            Get in Touch
          </p>
          <h2
            className="panel-heading"
            style={{ color: 'var(--color-cloud)', marginBottom: '1.25rem' }}
          >
            LET&apos;S CREATE SOMETHING WORTH REMEMBERING.
          </h2>
          <p
            className="panel-fade"
            style={{ color: 'rgba(245, 241, 232, 0.82)', maxWidth: '460px', marginBottom: '2rem' }}
          >
            Open for freelance projects, internships, collaborations, and product builds.
          </p>

          <div className="panel-fade" style={{ display: 'flex', gap: '0.85rem', flexWrap: 'wrap' }}>
            <MagneticButton
              onClick={() => {
                window.location.href = SOCIAL_LINKS.emailWithSubject;
              }}
              style={{
                backgroundColor: 'var(--color-cloud)',
                color: 'var(--color-primary)',
                minHeight: '44px',
              }}
            >
              Email Directly
            </MagneticButton>
            <MagneticButton
              onClick={() => window.open(SOCIAL_LINKS.github, '_blank', 'noopener,noreferrer')}
              style={{
                backgroundColor: 'transparent',
                border: '1px solid var(--color-warm-sunlight)',
                color: 'var(--color-warm-sunlight)',
                minHeight: '44px',
              }}
            >
              GitHub
            </MagneticButton>
            <MagneticButton
              onClick={() => window.open(SOCIAL_LINKS.linkedin, '_blank', 'noopener,noreferrer')}
              style={{
                backgroundColor: 'transparent',
                border: '1px solid var(--color-warm-sunlight)',
                color: 'var(--color-warm-sunlight)',
                minHeight: '44px',
              }}
            >
              LinkedIn
            </MagneticButton>
          </div>
        </div>

        <div className="panel-fade">
          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div>
              <label htmlFor="contact-name" className="contact-label">
                Name
              </label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                required
                placeholder="Your name"
                value={formData.name}
                onChange={(e) => {
                  setFormData((p) => ({ ...p, name: e.target.value }));
                  if (fieldErrors.name) setFieldErrors((p) => ({ ...p, name: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                className="contact-input"
              />
              {fieldErrors.name && (
                <p id="contact-name-error" role="alert" style={{ color: '#F7A8A8', fontSize: '0.8rem', marginTop: '0.3rem' }}>
                  {fieldErrors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-email" className="contact-label">
                Email
              </label>
              <input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={formData.email}
                onChange={(e) => {
                  setFormData((p) => ({ ...p, email: e.target.value }));
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                className="contact-input"
              />
              {fieldErrors.email && (
                <p id="contact-email-error" role="alert" style={{ color: '#F7A8A8', fontSize: '0.8rem', marginTop: '0.3rem' }}>
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-message" className="contact-label">
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                rows={3}
                required
                placeholder="Tell me about your project or idea..."
                value={formData.message}
                onChange={(e) => {
                  setFormData((p) => ({ ...p, message: e.target.value }));
                  if (fieldErrors.message) setFieldErrors((p) => ({ ...p, message: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                className="contact-input"
                style={{ resize: 'vertical', minHeight: '96px' }}
              />
              {fieldErrors.message && (
                <p id="contact-message-error" role="alert" style={{ color: '#F7A8A8', fontSize: '0.8rem', marginTop: '0.3rem' }}>
                  {fieldErrors.message}
                </p>
              )}
            </div>

            {status !== 'idle' && statusMessage && (
              <div
                role={status === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                style={{
                  padding: '0.75rem 0.9rem',
                  borderRadius: '8px',
                  fontSize: 'var(--text-sm)',
                  backgroundColor:
                    status === 'success' ? 'rgba(125, 150, 95, 0.24)' : 'rgba(220, 90, 90, 0.22)',
                  border:
                    status === 'success'
                      ? '1px solid rgba(125, 150, 95, 0.5)'
                      : '1px solid rgba(247, 168, 168, 0.45)',
                }}
              >
                {statusMessage}
              </div>
            )}

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <MagneticButton
                type="submit"
                disabled={status === 'loading'}
                style={{
                  backgroundColor: 'var(--color-warm-sunlight)',
                  color: 'var(--color-primary)',
                  minHeight: '44px',
                  opacity: status === 'loading' ? 0.75 : 1,
                }}
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 size={16} aria-hidden="true" /> Sending...
                  </>
                ) : (
                  <>
                    <Send size={15} aria-hidden="true" /> Send Message
                  </>
                )}
              </MagneticButton>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="btn-pill clickable"
                style={{
                  border: '1px solid rgba(245, 241, 232, 0.28)',
                  color: 'var(--color-cloud)',
                }}
              >
                {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                {copied ? 'Copied Email' : 'Copy Email'}
              </button>
            </div>
          </form>
        </div>
      </div>

      <Footer integrated />
    </section>
  );
}
