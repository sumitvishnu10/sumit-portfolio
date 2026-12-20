export default function PanelDots({ panels, activeIndex, onSelect, isDark }) {
  if (!panels || panels.length === 0) return null;

  return (
    <nav
      className="panel-dots"
      aria-label="Section progress"
      style={{ color: isDark ? 'var(--color-cloud)' : 'var(--color-primary)' }}
    >
      {panels.map((panel) => {
        const isActive = panel.index === activeIndex;
        return (
          <button
            key={panel.id}
            type="button"
            onClick={() => onSelect(panel.index)}
            className={`panel-dot-btn clickable ${isActive ? 'is-active' : ''}`}
            aria-label={`Jump to ${panel.label}`}
            aria-current={isActive ? 'true' : undefined}
          >
            <span className="panel-dot-tooltip" aria-hidden="true">
              {panel.label}
            </span>
            <span className="panel-dot-pip" aria-hidden="true" />
          </button>
        );
      })}
    </nav>
  );
}
