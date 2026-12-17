import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Async from '../components/Async';
import { COLORS, GenderDonut, TimeSeries } from '../components/Charts';
import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import { useLive } from '../context/LiveContext';
import { useSite } from '../context/SiteContext';
import { formatDwellLong, formatNumber } from '../utils/format';
import { DAY_MS, dayWindow } from '../utils/time';
import { useApi } from '../utils/useApi';

const REFRESH_MS = 60_000;

export default function Overview() {
  const { site, date } = useSite();
  const { siteId, timezone } = site;
  const reading = useLive().occupancy[siteId];

  // Re-render once a minute so "today" windows move forward even when no socket event arrives.
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setTick((n) => n + 1), REFRESH_MS);
    return () => window.clearInterval(timer);
  }, []);

  // Each request builds its window when it runs, so background refreshes include new data.
  const range = () => {
    const w = dayWindow(date, timezone, Date.now());
    return {
      current: { siteId, fromUtc: w.fromUtc, toUtc: w.toUtc },
      previous: { siteId, fromUtc: w.prevFromUtc, toUtc: w.prevToUtc },
    };
  };
  const view = dayWindow(date, timezone, Date.now());
  const refresh = view.isToday ? REFRESH_MS : undefined;
  // Yesterday changes little, so refresh it rarely and never hold today's figures back for it.
  const slowRefresh = view.isToday ? 5 * REFRESH_MS : undefined;
  const key = (name: string) => [name, siteId, date];

  const footfall = useApi((s) => api.footfall(range().current, s), key('footfall'), refresh);
  const prevFootfall = useApi((s) => api.footfall(range().previous, s), key('footfall-prev'), slowRefresh);
  const dwell = useApi((s) => api.dwell(range().current, s), key('dwell'), refresh);
  const prevDwell = useApi((s) => api.dwell(range().previous, s), key('dwell-prev'), slowRefresh);
  const occupancy = useApi((s) => api.occupancy(range().current, s), key('occupancy'), refresh);
  const prevOccupancy = useApi((s) => api.occupancy(range().previous, s), key('occupancy-prev'), slowRefresh);
  const demographics = useApi((s) => api.demographics(range().current, s), key('demographics'), refresh);

  const live = view.isToday ? reading : undefined;
  const liveAt = view.isToday ? Math.min(live?.ts ?? Date.now(), view.dayEnd) : undefined;

  // Buckets are aligned to UTC hours, so clip them to the site's day (matters for half-hour offsets).
  const inDay = <T extends { utc: number }>(buckets: T[]) =>
    buckets
      .filter((b) => b.utc + 3_600_000 > view.dayStart && b.utc < view.dayEnd)
      .map((b) => ({ ...b, time: Math.max(b.utc, view.dayStart) }));

  const occupancyPoints = inDay(occupancy.data?.buckets ?? []).map((b) => ({ time: b.time, occupancy: b.avg }));
  const genderPoints = inDay(demographics.data?.buckets ?? []).map((b) => ({ time: b.time, male: b.male, female: b.female }));
  if (live && liveAt) {
    occupancyPoints.push({ time: liveAt, occupancy: live.siteOccupancy });
    genderPoints.push({ time: liveAt, ...live.genderCount });
  }

  // Live card: socket reading when it is today, else the day's last hourly average.
  // The API can append an empty bucket for the next midnight, so only read buckets inside the day.
  const lastBucket = inDay(occupancy.data?.buckets ?? []).at(-1)?.avg;
  const currentOccupancy = live?.siteOccupancy ?? lastBucket;
  const previousBuckets = prevOccupancy.data?.buckets;
  const previousOccupancy = previousBuckets
    ?.filter((b) => b.utc <= view.prevToUtc && b.utc < view.prevFromUtc + DAY_MS)
    .at(-1)?.avg;

  const comparedTo = view.isToday ? 'yesterday' : 'the day before';
  const male = genderPoints.reduce((sum, p) => sum + p.male, 0);
  const female = genderPoints.reduce((sum, p) => sum + p.female, 0);

  return (
    <>
      <PageHeader title="Overview" />

      <h3>Occupancy</h3>
      <div className="stats">
        <div className="card stat-pair">
          <StatCard label={view.isToday ? 'Live Occupancy' : 'Closing Occupancy'} comparedTo={comparedTo}
            value={currentOccupancy === undefined ? (occupancy.data ? '--' : null) : formatNumber(currentOccupancy)}
            current={currentOccupancy} previous={previousOccupancy} error={live ? undefined : occupancy.error} pending={prevOccupancy.loading} />
          <StatCard label={view.isToday ? "Today's Footfall" : 'Footfall'} comparedTo={comparedTo}
            value={footfall.data ? formatNumber(footfall.data.footfall) : null}
            current={footfall.data?.footfall} previous={prevFootfall.data?.footfall} error={footfall.error}
            pending={prevFootfall.loading} />
        </div>
        <div className="card">
          <StatCard label="Avg Dwell Time" comparedTo={comparedTo}
            value={dwell.data ? (dwell.data.dwellRecords ? formatDwellLong(dwell.data.avgDwellMinutes) : '--') : null}
            current={dwell.data?.avgDwellMinutes} previous={prevDwell.data?.avgDwellMinutes} error={dwell.error}
            pending={prevDwell.loading} />
        </div>
      </div>

      <section className="card">
        <div className="card-head">
          <h4>Overall Occupancy</h4>
          <ul className="legend"><li><i style={{ background: COLORS.occupancy }} />Occupancy</li></ul>
        </div>
        <Async loading={occupancy.loading} error={occupancy.error} onRetry={occupancy.reload}
          empty={!occupancyPoints.length} height={280}>
          <TimeSeries data={occupancyPoints} domain={[view.dayStart, view.dayEnd]} timeZone={timezone} liveAt={liveAt}
            series={[{ key: 'occupancy', name: 'Occupancy', color: COLORS.occupancy }]} />
        </Async>
      </section>

      <h3>Demographics</h3>
      <div className="demographics">
        <section className="card">
          <div className="card-head"><h4>Chart of Demographics</h4></div>
          <Async loading={demographics.loading} error={demographics.error} onRetry={demographics.reload}
            empty={!(male + female)} height={280}>
            <GenderDonut male={male} female={female} />
          </Async>
        </section>
        <section className="card">
          <div className="card-head">
            <h4>Demographics Analysis</h4>
            <ul className="legend">
              <li><i style={{ background: COLORS.male }} />Male</li>
              <li><i style={{ background: COLORS.female }} />Female</li>
            </ul>
          </div>
          <Async loading={demographics.loading} error={demographics.error} onRetry={demographics.reload}
            empty={!genderPoints.length} height={280}>
            <TimeSeries data={genderPoints} domain={[view.dayStart, view.dayEnd]} timeZone={timezone} liveAt={liveAt}
              series={[
                { key: 'male', name: 'Male', color: COLORS.male },
                { key: 'female', name: 'Female', color: '#7fc4c1' },
              ]} />
          </Async>
        </section>
      </div>
    </>
  );
}
