export default function Panel({
  as = 'section',
  id,
  theme = 'light',
  bg = 'topo',
  transitionIn = 'none',
  tall = false,
  label = '',
  className = '',
  children,
  ...props
}) {
  const Tag = as;

  return (
    <Tag
      id={id}
      className={`panel ${className}`.trim()}
      data-panel={id || 'true'}
      data-theme={theme}
      data-bg={bg}
      data-transition-in={transitionIn}
      data-tall={tall ? 'true' : 'false'}
      data-label={label || id || ''}
      {...props}
    >
      {transitionIn === 'curtain' && (
        <span className="panel-curtain-shadow" aria-hidden="true" />
      )}
      {children}
    </Tag>
  );
}
