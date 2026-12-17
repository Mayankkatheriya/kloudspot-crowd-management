import { percentChange } from '../utils/format';
import { NoteSkeleton, StatSkeleton } from './Skeletons';

interface Props {
  label: string;
  value: string | null;
  current?: number;
  previous?: number;
  comparedTo: string;
  error?: string;
  /** The value is ready but the comparison is still loading. */
  pending?: boolean;
}

export default function StatCard({ label, value, current, previous, comparedTo, error, pending }: Props) {
  const change = current === undefined || previous === undefined ? null : percentChange(current, previous);
  if (value === null && !error) {
    return (
      <div className="stat">
        <h4>{label}</h4>
        <StatSkeleton />
      </div>
    );
  }
  return (
    <div className="stat">
      <h4>{label}</h4>
      <p className="stat-value">{value ?? '--'}</p>
      {error ? (
        <p className="stat-note">{error}</p>
      ) : pending ? (
        <NoteSkeleton />
      ) : change === null ? (
        <p className="stat-note">No comparison available</p>
      ) : change === 0 ? (
        <p className="stat-note">Same as {comparedTo}</p>
      ) : (
        <p className="stat-note">
          <svg className={`trend ${change > 0 ? 'up' : 'down'}`} width="18" height="10" viewBox="0 0 18 10" aria-hidden="true">
            <path d={change > 0 ? 'M1 8c3-7 6-4 8-3s4 2 8-4M13 1h4v4' : 'M1 2c3 7 6 4 8 3s4-2 8 4M13 9h4V5'} />
          </svg>
          {Math.abs(change)}% {change > 0 ? 'More' : 'Less'} than {comparedTo}
        </p>
      )}
    </div>
  );
}
