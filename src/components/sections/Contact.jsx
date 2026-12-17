import { useRef, useState } from 'react';
import { Check, Copy, Loader2, Send } from 'lucide-react';
import MagneticButton from '../ui/MagneticButton';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, SplitText, MOTION } from '../../config/motion';

const EMAIL_ADDRESS = 'sumitvishnu10@gmail.com';
const CONTACT_ENDPOINT = import.meta.env.VITE_CONTACT_ENDPOINT || '';

export default function Contact() {
  const sectionRef = useRef(null);
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [statusMessage, setStatusMessage] = useState('');
  const [copied, setCopied] = useState(false);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.contact-title', { type: 'words' });

        gsap.from('.contact-landscape-bg', {
          opacity: 0,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'center center',
            scrub: 1,
          },
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: MOTION.scroll.start,
            once: true,
          },
        });

        tl.fromTo(
          '.contact-overlay',
          { opacity: 0.96 },
          { opacity: 0.85, duration: MOTION.duration.slow, ease: MOTION.ease.inOut }
        )
          .from(
            split.words,
            {
              opacity: 0,
              y: 22,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.words,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.75'
          )
          .from(
            '.contact-form-wrap',
            {
              opacity: 0,
              y: 24,
              duration: MOTION.duration.base,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          )
          .from(
            '.contact-button',
            {
              opacity: 0,
              y: 16,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.items,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          );

        return () => split.revert();
      });
    },
    { scope: sectionRef }
  );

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
      id="contact"
      ref={sectionRef}
      className="contact-landscape"
      style={{
        position: 'relative',
        padding: 'clamp(5rem, 18vh, 11rem) 4vw clamp(5rem, 14vh, 9rem)',
        backgroundColor: 'transparent',
        color: 'var(--color-cloud)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        className="contact-landscape-bg bg-parallax"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: "url('/assets/contact_sunset.webp')",
          backgroundSize: 'cover',
          backgroundPosition: 'center bottom',
          zIndex: 0,
        }}
      ></div>

      <div
        className="contact-overlay"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#1E212B',
          opacity: 0.85,
          zIndex: 0,
          pointerEvents: 'none',
        }}
      ></div>

      <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: '1000px', margin: '0 auto' }}>
        <h2
          className="contact-title"
          style={{
            fontFamily: 'var(--font-secondary)',
            fontSize: 'clamp(2.4rem, 7vw, 5.5rem)',
            lineHeight: 1.1,
            color: 'var(--color-cloud)',
            marginBottom: 'clamp(2rem, 5vw, 3.5rem)',
            textShadow: '0 4px 20px rgba(0,0,0,0.2)',
          }}
        >
          LET&apos;S CREATE SOMETHING
          <br />
          WORTH REMEMBERING.
        </h2>

        <div className="contact-form-wrap">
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
                  setFormData((prev) => ({ ...prev, name: e.target.value }));
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                className="contact-input"
              />
              {fieldErrors.name && (
                <p
                  id="contact-name-error"
                  role="alert"
                  style={{ color: '#F7A8A8', fontSize: '0.82rem', marginTop: '0.35rem' }}
                >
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
                  setFormData((prev) => ({ ...prev, email: e.target.value }));
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                className="contact-input"
              />
              {fieldErrors.email && (
                <p
                  id="contact-email-error"
                  role="alert"
                  style={{ color: '#F7A8A8', fontSize: '0.82rem', marginTop: '0.35rem' }}
                >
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
                rows={4}
                required
                placeholder="Tell me about your project or idea..."
                value={formData.message}
                onChange={(e) => {
                  setFormData((prev) => ({ ...prev, message: e.target.value }));
                  if (fieldErrors.message) setFieldErrors((prev) => ({ ...prev, message: '' }));
                }}
                aria-invalid={Boolean(fieldErrors.message)}
                aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                className="contact-input"
                style={{ resize: 'vertical', minHeight: '110px' }}
              />
              {fieldErrors.message && (
                <p
                  id="contact-message-error"
                  role="alert"
                  style={{ color: '#F7A8A8', fontSize: '0.82rem', marginTop: '0.35rem' }}
                >
                  {fieldErrors.message}
                </p>
              )}
            </div>

            {status !== 'idle' && statusMessage && (
              <div
                role={status === 'error' ? 'alert' : 'status'}
                aria-live="polite"
                style={{
                  padding: '0.85rem 1rem',
                  borderRadius: '10px',
                  fontSize: '0.9rem',
                  lineHeight: 1.5,
                  backgroundColor:
                    status === 'success'
                      ? 'rgba(125, 150, 95, 0.22)'
                      : status === 'error'
                        ? 'rgba(220, 90, 90, 0.2)'
                        : 'rgba(245, 241, 232, 0.1)',
                  border:
                    status === 'success'
                      ? '1px solid rgba(125, 150, 95, 0.5)'
                      : status === 'error'
                        ? '1px solid rgba(247, 168, 168, 0.45)'
                        : '1px solid rgba(245, 241, 232, 0.2)',
                  color: 'var(--color-cloud)',
                }}
              >
                {statusMessage}
              </div>
            )}

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center', marginTop: '0.25rem' }}>
              <MagneticButton
                type="submit"
                disabled={status === 'loading'}
                style={{
                  backgroundColor: 'var(--color-warm-sunlight)',
                  color: 'var(--color-primary)',
                  padding: '13px 28px',
                  fontWeight: 600,
                  opacity: status === 'loading' ? 0.75 : 1,
                }}
              >
                {status === 'loading' ? (
                  <>
                    <Loader2 size={16} aria-hidden="true" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send size={15} aria-hidden="true" />
                    Send Message
                  </>
                )}
              </MagneticButton>

              <button
                type="button"
                onClick={handleCopyEmail}
                className="clickable interactive-link"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.45rem',
                  padding: '12px 20px',
                  borderRadius: '50px',
                  border: '1px solid rgba(245, 241, 232, 0.28)',
                  backgroundColor: 'transparent',
                  color: 'var(--color-cloud)',
                  fontSize: '0.8rem',
                  letterSpacing: '1px',
                  textTransform: 'uppercase',
                }}
              >
                {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                {copied ? 'Copied Email' : 'Copy Email'}
              </button>
            </div>
          </form>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '1.25rem', flexWrap: 'wrap' }}>
          <MagneticButton
            className="contact-button"
            style={{
              backgroundColor: 'var(--color-cloud)',
              color: 'var(--color-primary)',
              padding: '14px 32px',
              borderRadius: '50px',
              fontSize: '0.85rem',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              border: 'none',
            }}
            onClick={() => {
              window.location.href = SOCIAL_LINKS.emailWithSubject;
            }}
          >
            Email Directly
          </MagneticButton>
          <MagneticButton
            className="contact-button"
            style={{
              backgroundColor: 'transparent',
              border: '1px solid var(--color-warm-sunlight)',
              color: 'var(--color-warm-sunlight)',
              padding: '14px 32px',
              borderRadius: '50px',
              fontSize: '0.85rem',
              textTransform: 'uppercase',
              letterSpacing: '2px',
            }}
            onClick={() => window.open(SOCIAL_LINKS.github, '_blank', 'noopener,noreferrer')}
          >
            GitHub
          </MagneticButton>
          <MagneticButton
            className="contact-button"
            style={{
              backgroundColor: 'transparent',
              border: '1px solid var(--color-warm-sunlight)',
              color: 'var(--color-warm-sunlight)',
              padding: '14px 32px',
              borderRadius: '50px',
              fontSize: '0.85rem',
              textTransform: 'uppercase',
              letterSpacing: '2px',
            }}
            onClick={() => window.open(SOCIAL_LINKS.linkedin, '_blank', 'noopener,noreferrer')}
          >
            LinkedIn
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
