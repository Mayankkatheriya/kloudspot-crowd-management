import {
  Area, AreaChart, CartesianGrid, Cell, Label, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { formatHour } from '../utils/format';

export const COLORS = { occupancy: '#4f9c99', male: '#6ba8a6', female: '#a9dbd9' };
const HOUR = 3_600_000;
const HEIGHT = 280;

export interface Series {
  key: string;
  name: string;
  color: string;
}

interface Props {
  data: Array<Record<string, number>>;
  series: Series[];
  domain: [number, number];
  timeZone: string;
  liveAt?: number;
}

export function TimeSeries({ data, series, domain, timeZone, liveAt }: Props) {
  const ticks: number[] = [];
  for (let t = domain[0]; t <= domain[1]; t += 3 * HOUR) ticks.push(t);
  return (
    <ResponsiveContainer width="100%" height={HEIGHT}>
      <AreaChart data={data} margin={{ top: 16, right: 16, bottom: 20, left: 4 }}>
        <CartesianGrid strokeDasharray="4 4" stroke="#e8ebee" />
        <XAxis dataKey="time" type="number" domain={domain} ticks={ticks} tickFormatter={(t) => formatHour(t, timeZone)}
          tickLine={false} fontSize={12}>
          <Label value="Time" position="insideBottom" offset={-12} fontSize={12} />
        </XAxis>
        <YAxis tickLine={false} axisLine={false} fontSize={12} width={48}>
          <Label value="Count" angle={-90} position="insideLeft" fontSize={12} />
        </YAxis>
        <Tooltip labelFormatter={(t) => formatHour(Number(t), timeZone)} />
        {series.map((s) => (
          <Area key={s.key} dataKey={s.key} name={s.name} type="monotone" stroke={s.color} strokeWidth={2}
            fill={s.color} fillOpacity={0.12} isAnimationActive={false} />
        ))}
        {liveAt && <ReferenceLine x={liveAt} stroke="#b42318" strokeDasharray="4 3"
          label={{ value: 'LIVE', position: 'top', fill: '#b42318', fontSize: 11, fontWeight: 700 }} />}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function GenderDonut({ male, female }: { male: number; female: number }) {
  const total = male + female;
  const malePct = total ? Math.round((male / total) * 100) : 0;
  const data = [
    { name: 'Males', value: malePct, color: COLORS.male },
    { name: 'Females', value: 100 - malePct, color: COLORS.female },
  ];
  return (
    <div className="donut">
      <div className="donut-chart">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={data} dataKey="value" innerRadius={68} outerRadius={90} paddingAngle={4} cornerRadius={5}
              isAnimationActive={false}>
              {data.map((d) => <Cell key={d.name} fill={d.color} />)}
            </Pie>
            <Tooltip formatter={(v) => `${v}%`} />
          </PieChart>
        </ResponsiveContainer>
        <div className="donut-center"><span>Total Crowd</span><strong>100%</strong></div>
      </div>
      <ul className="legend column">
        {data.map((d) => (
          <li key={d.name}>
            <svg width="12" height="28" viewBox="0 0 12 28" fill={d.color} aria-hidden="true">
              <circle cx="6" cy="3.5" r="3" />
              <path d={d.name === 'Males' ? 'M1 8h10v10H9v10H3V18H1z' : 'M3 8h6l3 12H9v8H3v-8H0z'} />
            </svg>
            <strong>{d.value}%</strong> {d.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
