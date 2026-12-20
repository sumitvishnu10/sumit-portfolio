import { useRef } from 'react';
import MagneticButton from '../ui/MagneticButton';
import { SOCIAL_LINKS } from '../../config/links';
import { usePanelReveal } from '../../hooks/usePanelReveal';

export default function NyxoraSection() {
  const panelRef = useRef(null);
  usePanelReveal(panelRef);

  return (
    <section
      ref={panelRef}
      id="nyxora"
      className="panel"
      data-panel="nyxora"
      data-label="NYXORA"
      data-theme="nyxora"
      style={{ textAlign: 'center', color: 'var(--color-cloud)' }}
    >
      <div className="panel-bg-wrap" aria-hidden="true">
        <img
          src="/assets/nyxora_forest.webp"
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
        style={{
          background:
            'linear-gradient(to bottom, rgba(38, 59, 43, 0.72) 0%, rgba(38, 59, 43, 0.94) 100%)',
        }}
      />

      <div className="panel-inner" style={{ maxWidth: '760px' }}>
        <p
          className="panel-eyebrow panel-fade"
          style={{ color: 'var(--color-warm-sunlight)' }}
        >
          Building Something of My Own
        </p>

        <h2
          className="panel-heading"
          style={{
            fontSize: 'var(--text-hero)',
            color: 'var(--color-cloud)',
            marginBottom: '1.5rem',
          }}
        >
          NYXORA
        </h2>

        <p
          className="panel-fade"
          style={{
            maxWidth: '580px',
            margin: '0 auto 2.5rem',
            color: 'var(--color-soft-sky)',
            lineHeight: 1.75,
          }}
        >
          A digital agency focused on building next-generation web applications, immersive
          experiences, and scalable software solutions. Merging aesthetics with powerful engineering.
        </p>

        <div className="panel-fade">
          <MagneticButton
            onClick={() => window.open(SOCIAL_LINKS.nyxora, '_blank', 'noopener,noreferrer')}
            style={{
              backgroundColor: 'transparent',
              border: '1px solid var(--color-warm-sunlight)',
              color: 'var(--color-warm-sunlight)',
              minHeight: '46px',
            }}
          >
            Discover Nyxora
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
