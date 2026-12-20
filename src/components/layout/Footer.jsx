import { SOCIAL_LINKS } from '../../config/links';

export default function Footer({ integrated = false }) {
  return (
    <footer
      className={integrated ? 'site-footer' : undefined}
      style={
        integrated
          ? undefined
          : {
              padding: '2.5rem var(--gutter)',
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-cloud)',
            }
      }
    >
      <div className="site-footer-inner">
        <p style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: 'var(--text-lg)' }}>
          &ldquo;Every journey starts somewhere.&rdquo;
        </p>

        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" className="interactive-link clickable">
            GitHub
          </a>
          <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="interactive-link clickable">
            LinkedIn
          </a>
          <a href={SOCIAL_LINKS.email} className="interactive-link clickable">
            Email
          </a>
          <a href={SOCIAL_LINKS.resume} target="_blank" rel="noopener noreferrer" className="interactive-link clickable">
            Resume
          </a>
        </div>

        <p>© 2026 Sumit Vishnu M</p>
      </div>
    </footer>
  );
}
