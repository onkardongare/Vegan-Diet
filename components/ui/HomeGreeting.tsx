import { Component, lazy, memo, Suspense, useEffect, useState, type PropsWithChildren } from 'react';

// Keep the native Realm module out of the catalog's initial render.
const StoredProfileGreeting = lazy(() => import('./StoredProfileGreeting'));

class GreetingBoundary extends Component<PropsWithChildren, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export const HomeGreeting = memo(function HomeGreeting() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (typeof requestIdleCallback === 'function') {
      const task = requestIdleCallback(() => setReady(true));
      return () => cancelIdleCallback(task);
    }

    const task = setTimeout(() => setReady(true), 0);
    return () => clearTimeout(task);
  }, []);

  if (!ready) return null;
  return (
    <GreetingBoundary>
      <Suspense fallback={null}>
        <StoredProfileGreeting />
      </Suspense>
    </GreetingBoundary>
  );
});
