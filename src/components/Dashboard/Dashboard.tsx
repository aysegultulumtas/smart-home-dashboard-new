import { Minus, Plus } from 'lucide-react';
import type { KeyboardEvent } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { formatNumber } from '../../lib/format';
import { isHeating, totalPowerKw } from '../../simulation/power';
import { formatClock } from '../../simulation/time';
import type { LightId } from '../../types';
import { Badge, Button, Card, EmptyState, Stat, Switch } from '../ui';

interface Room {
  id: LightId;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const ROOMS: Room[] = [
  { id: 'livingRoom', name: 'Oturma odası', x: 0, y: 0, width: 340, height: 200 },
  { id: 'kitchen', name: 'Mutfak', x: 340, y: 0, width: 260, height: 200 },
  { id: 'bedroom', name: 'Yatak odası', x: 0, y: 200, width: 380, height: 160 },
  { id: 'bathroom', name: 'Banyo', x: 380, y: 200, width: 220, height: 160 }
];

const VACUUM_STATUS = { cleaning: 'Temizliyor', charging: 'Şarj oluyor', idle: 'Beklemede' } as const;

const Dashboard = () => {
  const { devices, dispatch } = useSmartHome();
  const { weather, thermostat, robotVacuum: vacuum, security } = devices;
  const toggleLight = (id: LightId) =>
    dispatch({ type: 'UPDATE_LIGHT', id, patch: { isOn: !devices.lights[id].isOn } });
  const setTarget = (temperature: number) =>
    dispatch({
      type: 'UPDATE_DEVICE',
      category: 'thermostat',
      patch: { temperature: Math.min(30, Math.max(10, temperature)) }
    });
  const activeAlerts = security.alerts.filter((a) => a.status === 'active').length;

  const onRoomKey = (e: KeyboardEvent, id: LightId) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggleLight(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat
          label="İç sıcaklık"
          value={formatNumber(weather.inside)}
          unit="°C"
          hint={
            thermostat.isOn
              ? `Hedef ${thermostat.temperature} °C · ${isHeating(devices) ? 'ısıtılıyor' : 'beklemede'}`
              : 'Termostat kapalı'
          }
        />
        <Stat
          label="Dış sıcaklık"
          value={formatNumber(weather.outside)}
          unit="°C"
          hint={`Nem %${Math.round(weather.humidity)}`}
        />
        <Stat
          label="Anlık tüketim"
          value={formatNumber(totalPowerKw(devices), 2)}
          unit="kW"
          hint={`Bugün ${formatNumber(devices.energy.todayKwh)} kWh`}
        />
        <Stat
          label="Güvenlik"
          value={security.isArmed ? 'Kurulu' : 'Devre dışı'}
          hint={activeAlerts > 0 ? `${activeAlerts} aktif alarm` : 'Aktif alarm yok'}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Kat planı" description="Bir odaya tıklayarak ışığını açıp kapatın" className="lg:col-span-2">
          <svg viewBox="0 0 600 360" className="h-auto w-full" role="group" aria-label="Kat planı">
            {ROOMS.map((room) => {
              const light = devices.lights[room.id];
              return (
                <g
                  key={room.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={light.isOn}
                  aria-label={`${room.name} ışığı`}
                  onClick={() => toggleLight(room.id)}
                  onKeyDown={(e) => onRoomKey(e, room.id)}
                  className="group cursor-pointer outline-none"
                >
                  <rect
                    x={room.x + 1}
                    y={room.y + 1}
                    width={room.width - 2}
                    height={room.height - 2}
                    className={
                      light.isOn
                        ? 'fill-warning/10 stroke-border transition-colors'
                        : 'fill-transparent stroke-border transition-colors group-hover:fill-muted/60'
                    }
                    strokeWidth={2}
                  />
                  <rect
                    x={room.x + 6}
                    y={room.y + 6}
                    width={room.width - 12}
                    height={room.height - 12}
                    rx={4}
                    className="fill-none stroke-primary opacity-0 group-focus-visible:opacity-100"
                    strokeWidth={2}
                  />
                  <text x={room.x + 20} y={room.y + 34} className="fill-foreground text-[14px] font-semibold">
                    {room.name}
                  </text>
                  <circle
                    cx={room.x + 24}
                    cy={room.y + room.height - 26}
                    r={5}
                    className={light.isOn ? 'fill-warning' : 'fill-muted-foreground/40'}
                  />
                  <text x={room.x + 36} y={room.y + room.height - 22} className="fill-muted-foreground text-[12px]">
                    {light.isOn ? `Işık açık · %${light.brightness}` : 'Işık kapalı'}
                  </text>
                </g>
              );
            })}
          </svg>
        </Card>

        <Card title="Cihazlar" bodyClassName="divide-y divide-border p-0">
          <div className="space-y-2 px-5 py-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium">Robot süpürge</p>
                <p className="text-xs text-muted-foreground">{VACUUM_STATUS[vacuum.status]}</p>
              </div>
              <Button
                size="sm"
                onClick={() =>
                  dispatch({
                    type: 'UPDATE_DEVICE',
                    category: 'robotVacuum',
                    patch:
                      vacuum.status === 'cleaning'
                        ? { isOn: false, status: 'idle' }
                        : { isOn: true, status: 'cleaning', isCharging: false }
                  })
                }
              >
                {vacuum.status === 'cleaning' ? 'Durdur' : 'Başlat'}
              </Button>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
                <div className="h-full rounded-full bg-success" style={{ width: `${vacuum.batteryLevel}%` }} />
              </div>
              <span className="tabular-nums">%{Math.round(vacuum.batteryLevel)}</span>
            </div>
          </div>

          <div className="flex items-center justify-between px-5 py-4">
            <div>
              <p className="text-sm font-medium">Termostat</p>
              <div className="mt-1 flex items-center gap-1.5">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6"
                  onClick={() => setTarget(thermostat.temperature - 1)}
                  aria-label="Hedef sıcaklığı azalt"
                >
                  <Minus className="h-3.5 w-3.5" />
                </Button>
                <span className="w-12 text-center text-sm tabular-nums">{thermostat.temperature} °C</span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-6 w-6"
                  onClick={() => setTarget(thermostat.temperature + 1)}
                  aria-label="Hedef sıcaklığı artır"
                >
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
            <Switch
              label="Termostat"
              checked={thermostat.isOn}
              onChange={(isOn) => dispatch({ type: 'UPDATE_DEVICE', category: 'thermostat', patch: { isOn } })}
            />
          </div>

          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-sm font-medium">Klima</p>
            <Switch
              label="Klima"
              checked={devices.airConditioner.isOn}
              onChange={(isOn) => dispatch({ type: 'UPDATE_DEVICE', category: 'airConditioner', patch: { isOn } })}
            />
          </div>

          <div className="flex items-center justify-between px-5 py-4">
            <p className="text-sm font-medium">Müzik sistemi</p>
            <Switch
              label="Müzik sistemi"
              checked={devices.smartDevices.musicSystem.isOn}
              onChange={(isOn) => dispatch({ type: 'UPDATE_SMART_DEVICE', id: 'musicSystem', patch: { isOn } })}
            />
          </div>
        </Card>
      </div>

      <Card title="Son olaylar" description="Kural tetiklenmeleri, alarmlar ve cihaz bildirimleri">
        {devices.log.length === 0 ? (
          <EmptyState>Henüz olay yok. Simülasyon ilerledikçe kural tetiklenmeleri burada görünür.</EmptyState>
        ) : (
          <ul className="divide-y divide-border">
            {devices.log.slice(0, 5).map((entry) => (
              <li key={entry.id} className="flex items-center gap-3 py-2 text-sm first:pt-0 last:pb-0">
                <span className="w-12 shrink-0 text-xs tabular-nums text-muted-foreground">
                  {formatClock(entry.time)}
                </span>
                <Badge tone={entry.kind === 'security' ? 'danger' : entry.kind === 'rule' ? 'primary' : 'neutral'}>
                  {entry.kind === 'security' ? 'Alarm' : entry.kind === 'rule' ? 'Kural' : 'Cihaz'}
                </Badge>
                <span className="min-w-0 truncate">{entry.message}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};

export default Dashboard;
