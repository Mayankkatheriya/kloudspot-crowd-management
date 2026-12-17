import { useEffect, useState } from 'react';

/** Explains a long wait, so a slow server does not look like a broken page. */
export default function SlowHint({ afterMs = 8000 }: { afterMs?: number }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSlow(true), afterMs);
    return () => window.clearTimeout(timer);
  }, [afterMs]);
  return slow ? <p className="slow-hint" role="status">The server is taking longer than usual…</p> : null;
}
