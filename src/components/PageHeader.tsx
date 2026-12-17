import { useRef } from 'react';
import { useSite } from '../context/SiteContext';
import { CalendarIcon } from './Icons';

export default function PageHeader({ title }: { title: string }) {
  const { date, today, setDate } = useSite();
  const input = useRef<HTMLInputElement>(null);
  const label = date === today
    ? 'Today'
    : new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' });
  return (
    <div className="page-header">
      <h2>{title}</h2>
      <div className="date-field">
        <button type="button" onClick={() => input.current?.showPicker()}>
          <CalendarIcon />
          {label}
        </button>
        <input ref={input} type="date" value={date} max={today} onChange={(e) => setDate(e.target.value)}
          aria-label="Date" tabIndex={-1} />
      </div>
    </div>
  );
}
