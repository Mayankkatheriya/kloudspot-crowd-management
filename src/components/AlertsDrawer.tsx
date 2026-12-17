import { useEffect } from 'react';
import type { AlertEvent } from '../api/types';
import { CloseIcon } from './Icons';

const ACTIONS: Record<string, string> = { entry: 'Entered', exit: 'Exited', 'zone-entry': 'Entered zone' };

interface Props {
  alerts: AlertEvent[];
  timeZone: string;
  onClose: () => void;
}

export default function AlertsDrawer({ alerts, timeZone, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const stamp = new Intl.DateTimeFormat('en-US', {
    timeZone, month: 'long', day: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false,
  });

  return (
    <>
      <div className="backdrop" onClick={onClose} />
      <aside className="drawer" aria-label="Alerts">
        <header>
          <h2>Alerts</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close alerts"><CloseIcon /></button>
        </header>
        {alerts.length === 0 && <p className="state">No alerts for this site yet.</p>}
        <ul>
          {alerts.map((a) => (
            <li key={a.eventId}>
              <time>{stamp.format(a.ts)}</time>
              <strong>{a.personName} {ACTIONS[a.direction] ?? a.direction}</strong>
              <span>{a.zoneName}</span>
              <em className={`badge ${a.severity}`}>{a.severity}</em>
            </li>
          ))}
        </ul>
      </aside>
    </>
  );
}
