import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Async from '../components/Async';
import PageHeader from '../components/PageHeader';
import { TableSkeleton } from '../components/Skeletons';
import { useSite } from '../context/SiteContext';
import { formatDwellShort, formatNumber, formatTime, pageList } from '../utils/format';
import { dayWindow } from '../utils/time';
import { useApi } from '../utils/useApi';

const PAGE_SIZE = 10;
const COLUMNS = ['Name', 'Sex', 'Entry', 'Exit', 'Dwell Time'];

// Kept outside the component so returning to this page reuses the same snapshot and its cached rows.
const snapshots = new Map<string, number>();

const initials = (name: string) => name.split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const capitalise = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : '--');

export default function Entries() {
  const { site, date } = useSite();
  // Remounting on site or day change resets the page and the snapshot time together.
  return (
    <>
      <PageHeader title="Crowd Entries" />
      <Table key={`${site.siteId}:${date}`} siteId={site.siteId} timeZone={site.timezone} date={date} />
    </>
  );
}

function Table({ siteId, timeZone, date }: { siteId: string; timeZone: string; date: string }) {
  const [page, setPage] = useState(1);
  // New visitors arrive constantly. A fixed end time keeps rows from shifting between pages.
  const snapshot = `${siteId}:${date}`;
  const [asOf, setAsOf] = useState(() => snapshots.get(snapshot) ?? Date.now());
  useEffect(() => {
    snapshots.set(snapshot, asOf);
  }, [snapshot, asOf]);
  const w = dayWindow(date, timeZone, asOf);
  const { data, error, loading, reload } = useApi(
    (signal) =>
      api.entryExit({ siteId, fromUtc: w.fromUtc, toUtc: w.toUtc, pageNumber: page, pageSize: PAGE_SIZE }, signal),
    ['entries', siteId, date, page, asOf],
  );

  const [totalPages, setTotalPages] = useState(0);
  useEffect(() => {
    if (data) setTotalPages(data.totalPages);
  }, [data]);

  return (
    <>
      <div className="table-tools">
        <span>{data ? `${formatNumber(data.totalRecords)} records as of ${formatTime(w.toUtc, timeZone)}` : ''}</span>
        {w.isToday && (
          <button className="btn" onClick={() => { setAsOf(Date.now()); setPage(1); }}>Refresh</button>
        )}
      </div>
      <div className="card table-card">
        <Async loading={loading} error={error} onRetry={reload} empty={data?.records.length === 0} height={480}
          skeleton={<TableSkeleton columns={COLUMNS} rows={PAGE_SIZE} />}>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>{COLUMNS.map((c) => <th key={c}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {data?.records.map((r) => (
                  <tr key={`${r.personId}:${r.entryUtc}:${r.exitUtc}`}>
                    <td><span className="avatar" aria-hidden="true">{initials(r.personName)}</span>{r.personName}</td>
                    <td>{capitalise(r.gender)}</td>
                    <td>{formatTime(r.entryUtc, timeZone)}</td>
                    <td>{formatTime(r.exitUtc, timeZone)}</td>
                    <td>{formatDwellShort(r.dwellMinutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Async>
      </div>
      {totalPages > 1 && (
        <nav className="pagination" aria-label="Pagination">
          <button onClick={() => setPage(page - 1)} disabled={page === 1} aria-label="Previous page">‹</button>
          {pageList(page, totalPages).map((p, i) =>
            p === null ? <span key={`gap-${i}`}>…</span> : (
              <button key={p} onClick={() => setPage(p)} aria-current={p === page ? 'page' : undefined}>{p}</button>
            ),
          )}
          <button onClick={() => setPage(page + 1)} disabled={page === totalPages} aria-label="Next page">›</button>
        </nav>
      )}
    </>
  );
}
