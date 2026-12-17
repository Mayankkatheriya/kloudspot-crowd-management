const Bar = ({ width, height = 12 }: { width: number | string; height?: number }) => (
  <span className="skeleton bar" style={{ width, height }} />
);

/** Placeholder rows in the same shape as the entries table. */
export function TableSkeleton({ columns, rows }: { columns: string[]; rows: number }) {
  return (
    <div className="table-scroll" role="status" aria-label="Loading">
      <table>
        <thead>
          <tr>{columns.map((c) => <th key={c}>{c}</th>)}</tr>
        </thead>
        <tbody aria-hidden="true">
          {Array.from({ length: rows }, (_, row) => (
            <tr key={row}>
              {columns.map((c, col) => (
                <td key={c}>
                  {col === 0 && <span className="skeleton avatar" />}
                  <Bar width={col === 0 ? 140 : 64} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const NoteSkeleton = () => (
  <p className="stat-note"><Bar width={170} /></p>
);

/** Placeholder for the value and comparison line of a stat card. */
export function StatSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <p className="stat-value"><Bar width={96} height={24} /></p>
      <NoteSkeleton />
    </div>
  );
}
