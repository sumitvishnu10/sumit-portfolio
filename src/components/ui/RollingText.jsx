/**
 * Dual-layer rolling label hover effect over 0.4s on fine-pointer devices.
 */
export default function RollingText({ children, className = '' }) {
  return (
    <span className={`rolling-text ${className}`.trim()}>
      <span className="rolling-text-track">
        <span className="rolling-text-line">{children}</span>
        <span className="rolling-text-line rolling-text-clone" aria-hidden="true">
          {children}
        </span>
      </span>
    </span>
  );
}
