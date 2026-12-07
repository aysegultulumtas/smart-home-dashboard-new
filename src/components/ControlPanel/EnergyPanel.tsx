import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { useSmartHome } from '../../context/SmartHomeContext';
import { formatNumber, formatTl } from '../../lib/format';
import { POWER_MODE_LABELS } from '../../rules/describe';
import { TARIFF_TL_PER_KWH, powerBreakdown, totalPowerKw } from '../../simulation/power';
import { dateKey, formatClock, minuteOfDay } from '../../simulation/time';
import type { PowerModeName } from '../../types';
import { Card, EmptyState, SegmentedControl, Stat } from '../ui';

type Period = 1 | 7 | 30;

const PERIODS: { value: Period; label: string }[] = [
  { value: 1, label: 'Bugün' },
  { value: 7, label: '7 gün' },
  { value: 30, label: '30 gün' }
];

const MODE_HINTS: Record<PowerModeName, string> = {
  normal: 'Cihazlar tam güçte çalışır.',
  eco: 'Cihaz yükleri %15 azaltılır; sabit yük etkilenmez.',
  performance: 'Cihaz yükleri %10 artar.'
};

const AXIS_TICK = { fill: 'rgb(var(--muted-foreground))', fontSize: 11 };

const shortDate = (key: string) => {
  const [y, m, d] = key.split('-').map(Number);
  return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' }).format(new Date(y, m - 1, d));
};

const ChartTooltip = ({ title, value }: { title: string; value: string }) => (
  <div className="rounded-md border border-border bg-card px-3 py-2 text-xs shadow-sm">
    <p className="text-muted-foreground">{title}</p>
    <p className="mt-0.5 font-semibold tabular-nums text-foreground">{value}</p>
  </div>
);

const EnergyPanel = () => {
  const { devices, dispatch } = useSmartHome();
  const [period, setPeriod] = useState<Period>(1);
  const { todayKwh, days, samples, ecoSavedKwh } = devices.energy;

  const pastDays = period === 1 ? [] : days.slice(-(period - 1));
  const periodKwh = todayKwh + pastDays.reduce((sum, d) => sum + d.kwh, 0);
  const dailyBars = [
    ...days.slice(-(period === 30 ? 29 : 6)).map((d) => ({ ...d, partial: false })),
    { date: dateKey(devices.sim.time), kwh: todayKwh, partial: true }
  ];

  // X ekseninde yalnızca 00, 06, 12, 18 gibi tam saatler
  const hourTicks = samples.filter((s) => minuteOfDay(s.time) % 360 === 0).map((s) => s.time);

  const breakdown = powerBreakdown(devices).sort((a, b) => b.watts - a.watts);
  const totalWatts = breakdown.reduce((sum, i) => sum + i.watts, 0);
  const maxWatts = breakdown[0]?.watts ?? 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl label="Dönem" options={PERIODS} value={period} onChange={setPeriod} />
        <p className="text-xs text-muted-foreground">Örnek tarife: {formatTl(TARIFF_TL_PER_KWH)} / kWh</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Anlık tüketim" value={formatNumber(totalPowerKw(devices), 2)} unit="kW" />
        <Stat label="Dönem tüketimi" value={formatNumber(periodKwh)} unit="kWh" />
        <Stat label="Dönem maliyeti" value={formatTl(periodKwh * TARIFF_TL_PER_KWH)} />
        <Stat
          label="Eko mod tasarrufu"
          value={formatNumber(ecoSavedKwh, 2)}
          unit="kWh"
          hint={`${formatTl(ecoSavedKwh * TARIFF_TL_PER_KWH)} · toplam`}
        />
      </div>

      <Card title="Son 24 saat" description="15 dakikalık ortalama güç (kW)">
        {samples.length < 2 ? (
          <EmptyState>Veri toplanıyor. Simülasyon her 15 dakikada bir ölçüm ekler.</EmptyState>
        ) : (
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={samples} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="rgb(var(--border))" />
                <XAxis
                  dataKey="time"
                  type="number"
                  domain={['dataMin', 'dataMax']}
                  ticks={hourTicks}
                  tickFormatter={formatClock}
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  width={36}
                  tickFormatter={(v: number) => formatNumber(v, 1)}
                />
                <Tooltip
                  cursor={{ stroke: 'rgb(var(--muted-foreground))', strokeWidth: 1 }}
                  content={({ active, payload }) =>
                    active && payload?.[0] ? (
                      <ChartTooltip
                        title={formatClock(Number(payload[0].payload.time))}
                        value={`${formatNumber(Number(payload[0].value), 2)} kW`}
                      />
                    ) : null
                  }
                />
                <Area
                  type="monotone"
                  dataKey="kw"
                  stroke="rgb(var(--chart))"
                  strokeWidth={2}
                  fill="rgb(var(--chart))"
                  fillOpacity={0.1}
                  isAnimationActive={false}
                  activeDot={{ r: 4, strokeWidth: 2, stroke: 'rgb(var(--card))' }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Günlük tüketim" description="kWh · son çubuk bugünün devam eden toplamı" className="lg:col-span-2">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyBars} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid vertical={false} stroke="rgb(var(--border))" />
                <XAxis
                  dataKey="date"
                  tickFormatter={shortDate}
                  tick={AXIS_TICK}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={16}
                />
                <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={36} />
                <Tooltip
                  cursor={{ fill: 'rgb(var(--muted))' }}
                  content={({ active, payload }) => {
                    const row = payload?.[0]?.payload as (typeof dailyBars)[number] | undefined;
                    return active && row ? (
                      <ChartTooltip
                        title={row.partial ? `${shortDate(row.date)} (devam ediyor)` : shortDate(row.date)}
                        value={`${formatNumber(row.kwh)} kWh · ${formatTl(row.kwh * TARIFF_TL_PER_KWH)}`}
                      />
                    ) : null;
                  }}
                />
                <Bar dataKey="kwh" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false}>
                  {dailyBars.map((d) => (
                    <Cell key={d.date} fill="rgb(var(--chart))" fillOpacity={d.partial ? 0.45 : 1} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <details className="mt-3 text-xs">
            <summary className="cursor-pointer text-muted-foreground">Tablo olarak göster</summary>
            <table className="mt-2 w-full tabular-nums">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-1 font-medium">Tarih</th>
                  <th className="py-1 text-right font-medium">kWh</th>
                  <th className="py-1 text-right font-medium">Maliyet</th>
                </tr>
              </thead>
              <tbody>
                {dailyBars.map((d) => (
                  <tr key={d.date} className="border-t border-border">
                    <td className="py-1">
                      {shortDate(d.date)}
                      {d.partial ? ' (bugün)' : ''}
                    </td>
                    <td className="py-1 text-right">{formatNumber(d.kwh)}</td>
                    <td className="py-1 text-right">{formatTl(d.kwh * TARIFF_TL_PER_KWH)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </Card>

        <Card title="Güç modu">
          <SegmentedControl
            label="Güç modu"
            options={(Object.keys(POWER_MODE_LABELS) as PowerModeName[]).map((m) => ({
              value: m,
              label: POWER_MODE_LABELS[m]
            }))}
            value={devices.powerMode.mode}
            onChange={(mode) => dispatch({ type: 'UPDATE_DEVICE', category: 'powerMode', patch: { mode } })}
          />
          <p className="mt-3 text-xs text-muted-foreground">{MODE_HINTS[devices.powerMode.mode]}</p>
        </Card>
      </div>

      <Card title="Cihaz bazlı anlık çekiş" description="Güç modu uygulanmadan, watt">
        <ul className="space-y-3">
          {breakdown.map((item) => (
            <li
              key={item.key}
              className="grid grid-cols-[8rem_1fr_6rem] items-center gap-3 text-sm sm:grid-cols-[10rem_1fr_7rem]"
            >
              <span className="truncate">{item.label}</span>
              <div className="h-2 rounded-full bg-muted" aria-hidden>
                <div className="h-full rounded-full bg-chart" style={{ width: `${(item.watts / maxWatts) * 100}%` }} />
              </div>
              <span className="text-right tabular-nums text-muted-foreground">
                {Math.round(item.watts)} W · %{Math.round((item.watts / totalWatts) * 100)}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
};

export default EnergyPanel;
