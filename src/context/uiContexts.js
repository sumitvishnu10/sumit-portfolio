import { createContext, useContext } from 'react';

export const ToastContext = createContext({ showToast: () => {} });
export const RouteTransitionContext = createContext({
  navigateWithTransition: () => {},
  consumeFlipSnapshot: () => null,
});

export function useToast() {
  return useContext(ToastContext);
}

export function useRouteTransition() {
  return useContext(RouteTransitionContext);
}
