import { createContext, useContext } from 'react';

export const ToastContext = createContext({ showToast: () => {} });
export const RouteTransitionContext = createContext({
  navigateWithTransition: () => {},
  consumeFlipSnapshot: () => null,
});
export const ResumeViewerContext = createContext({
  isOpen: false,
  openResume: () => {},
  closeResume: () => {},
});

export function useToast() {
  return useContext(ToastContext);
}

export function useRouteTransition() {
  return useContext(RouteTransitionContext);
}

export function useResumeViewer() {
  return useContext(ResumeViewerContext);
}
