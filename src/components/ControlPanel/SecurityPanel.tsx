import {
  DoorOpen,
  Flame,
  HeartPulse,
  Lock,
  LockOpen,
  PersonStanding,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Siren,
  Video,
  VideoOff,
  type LucideIcon
} from 'lucide-react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { formatClock } from '../../simulation/time';
import type { EmergencyKind, SecurityAlert } from '../../types';
import { Badge, Button, Card, EmptyState, Switch, cx } from '../ui';

const ALERT_LABELS: Record<SecurityAlert['type'], { icon: LucideIcon; label: string }> = {
  motion: { icon: PersonStanding, label: 'Hareket algılandı' },
  door: { icon: DoorOpen, label: 'Kapı açıldı' },
  fire: { icon: Flame, label: 'Yangın alarmı' },
  medical: { icon: HeartPulse, label: 'Sağlık acil durumu' },
  police: { icon: Siren, label: 'Polis / güvenlik çağrısı' }
};

const EMERGENCIES: { kind: EmergencyKind; label: string; icon: LucideIcon }[] = [
  { kind: 'fire', label: 'Yangın', icon: Flame },
  { kind: 'medical', label: 'Sağlık', icon: HeartPulse },
  { kind: 'police', label: 'Polis', icon: Siren }
];

const CAMERAS = [
  { id: 1, name: 'Ana giriş', online: true, recording: true },
  { id: 2, name: 'Oturma odası', online: true, recording: false },
  { id: 3, name: 'Arka bahçe', online: true, recording: true },
  { id: 4, name: 'Garaj', online: false, recording: false }
];

const SecurityPanel = () => {
  const { devices, dispatch } = useSmartHome();
  const { isArmed, alerts, sensors } = devices.security;
  const StatusIcon = isArmed ? ShieldCheck : ShieldOff;

  const handleEmergency = (kind: EmergencyKind) => {
    dispatch({
      type: 'TRIGGER_EMERGENCY',
      alert: {
        id: Math.max(0, ...alerts.map((a) => a.id)) + 1,
        type: kind,
        location: 'Acil durum bildirimi',
        time: formatClock(devices.sim.time),
        status: 'active'
      }
    });
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-lg border border-border bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div
            className={cx(
              'flex h-10 w-10 items-center justify-center rounded-md',
              isArmed ? 'bg-success/10 text-success' : 'bg-muted text-muted-foreground'
            )}
          >
            <StatusIcon className="h-5 w-5" aria-hidden />
          </div>
          <div>
            <h3 className="text-sm font-semibold">{isArmed ? 'Sistem kurulu' : 'Sistem devre dışı'}</h3>
            <p className="text-xs text-muted-foreground">
              {isArmed ? 'Sensör olayları alarm üretir. Kapılar kilitli.' : 'Sensör olayları alarm üretmez.'}
            </p>
          </div>
        </div>
        <Button
          variant={isArmed ? 'secondary' : 'primary'}
          onClick={() => dispatch({ type: 'SET_SECURITY_ARMED', armed: !isArmed })}
        >
          {isArmed ? 'Devre dışı bırak' : 'Sistemi kur'}
        </Button>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card
            title="Kameralar"
            description={`${CAMERAS.filter((c) => c.online).length} / ${CAMERAS.length} çevrimiçi`}
          >
            <div className="grid grid-cols-2 gap-3">
              {CAMERAS.map((camera) => {
                const Icon = camera.online ? Video : VideoOff;
                return (
                  <div
                    key={camera.id}
                    className="flex aspect-video flex-col justify-between rounded-md border border-border bg-muted/50 p-3"
                  >
                    <div className="flex items-center justify-between">
                      <Badge tone={camera.online ? 'success' : 'neutral'}>
                        {camera.online ? 'Canlı' : 'Çevrimdışı'}
                      </Badge>
                      {camera.recording && (
                        <span className="flex items-center gap-1 text-[11px] font-medium text-danger">
                          <span className="h-1.5 w-1.5 rounded-full bg-danger" aria-hidden /> Kayıt
                        </span>
                      )}
                    </div>
                    <Icon className="mx-auto h-5 w-5 text-muted-foreground/60" aria-hidden />
                    <span className="text-xs font-medium">{camera.name}</span>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card title="Sensörler">
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: 'Hareket', count: sensors.motion },
                { label: 'Kapı', count: sensors.door },
                { label: 'Pencere', count: sensors.window },
                { label: 'Duman', count: sensors.smoke }
              ].map((sensor) => (
                <div key={sensor.label}>
                  <dt className="text-xs text-muted-foreground">{sensor.label}</dt>
                  <dd className="mt-1 text-xl font-semibold tabular-nums">{sensor.count}</dd>
                </div>
              ))}
            </dl>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Kapılar" bodyClassName="divide-y divide-border p-0">
            {Object.values(devices.doors).map((door) => {
              const Icon = door.isLocked ? Lock : LockOpen;
              return (
                <div key={door.id} className="flex items-center justify-between px-5 py-3">
                  <div className="flex items-center gap-3">
                    <Icon className={cx('h-4 w-4', door.isLocked ? 'text-success' : 'text-warning')} aria-hidden />
                    <div>
                      <p className="text-sm">{door.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {door.isLocked ? 'Kilitli' : 'Kilit açık'} · son erişim {door.lastAccess}
                      </p>
                    </div>
                  </div>
                  <Switch
                    label={`${door.name} kilidi`}
                    checked={door.isLocked}
                    onChange={(isLocked) => dispatch({ type: 'UPDATE_DOOR', id: door.id, patch: { isLocked } })}
                  />
                </div>
              );
            })}
          </Card>

          <Card title="Acil durum" description="Olay kaydı oluşturur ve sistemi kurar">
            <div className="grid grid-cols-3 gap-2">
              {EMERGENCIES.map(({ kind, label, icon: Icon }) => (
                <Button key={kind} variant="danger" size="sm" onClick={() => handleEmergency(kind)}>
                  <Icon className="h-3.5 w-3.5" aria-hidden />
                  {label}
                </Button>
              ))}
            </div>
          </Card>

          <Card title="Son olaylar">
            {alerts.length === 0 ? (
              <EmptyState>Kayıtlı olay yok.</EmptyState>
            ) : (
              <ul className="max-h-72 space-y-3 overflow-y-auto">
                {alerts.map((alert) => {
                  const { icon: Icon, label } = ALERT_LABELS[alert.type];
                  return (
                    <li key={alert.id} className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Icon className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                        <div className="min-w-0">
                          <p className="truncate text-sm">{label}</p>
                          <p className="text-xs text-muted-foreground">
                            {alert.location} · {alert.time}
                          </p>
                        </div>
                      </div>
                      <Badge tone={alert.status === 'active' ? 'danger' : 'success'}>
                        {alert.status === 'active' ? <ShieldAlert className="h-3 w-3" aria-hidden /> : null}
                        {alert.status === 'active' ? 'Aktif' : 'Çözüldü'}
                      </Badge>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};

export default SecurityPanel;
