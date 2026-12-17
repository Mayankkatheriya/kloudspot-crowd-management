import type { ReactNode } from 'react';
import SlowHint from './SlowHint';

interface Props {
  loading: boolean;
  error?: string;
  empty?: boolean;
  onRetry: () => void;
  height?: number;
  /** Placeholder shaped like the content; defaults to a plain block. */
  skeleton?: ReactNode;
  children: ReactNode;
}

/** Shared loading, error and empty states for a data panel. */
export default function Async({ loading, error, empty, onRetry, height, skeleton, children }: Props) {
  if (loading) {
    return (
      <>
        {skeleton ?? <div className="skeleton" style={{ height }} role="status" aria-label="Loading" />}
        <SlowHint />
      </>
    );
  }
  if (error) {
    return (
      <div className="state" style={{ minHeight: height }}>
        <p>{error}</p>
        <button className="btn" onClick={onRetry}>Retry</button>
      </div>
    );
  }
  if (empty) return <div className="state" style={{ minHeight: height }}>No data for this day.</div>;
  return <>{children}</>;
}
