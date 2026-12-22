import { Link } from 'react-router-dom';
import { useRouteTransition } from '../../context/uiContexts';

/**
 * Drop-in Link replacement that triggers the route wipe curtain (and optional Flip snapshot)
 * on normal left clicks while preserving middle/modifier clicks.
 */
export default function TransitionLink({
  to,
  state,
  projectId,
  flipFromClosest,
  onClick,
  children,
  ...rest
}) {
  const { navigateWithTransition } = useRouteTransition();

  const handleClick = (e) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    const sourceEl =
      projectId && flipFromClosest
        ? e.currentTarget.closest(flipFromClosest)?.querySelector('.media-slot-box') ||
          e.currentTarget.closest(flipFromClosest)
        : e.currentTarget;

    navigateWithTransition(to, {
      state,
      projectId,
      sourceEl,
    });
  };

  return (
    <Link to={to} state={state} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
