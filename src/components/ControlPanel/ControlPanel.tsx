import {
  BookOpen,
  Bot,
  Briefcase,
  Clapperboard,
  LightbulbOff,
  Lightbulb,
  LogOut,
  Moon,
  Music,
  ShieldCheck,
  type LucideIcon
} from 'lucide-react';
import type { ReactNode } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { formatNumber } from '../../lib/format';
import type { SceneId } from '../../types';
import { Badge, Button, Card, cx, type Tone } from '../ui';

const SCENE_ICONS: Record<SceneId, LucideIcon> = {
  movie: Clapperboard,
  sleep: Moon,
  party: Music,
  away: LogOut,
  work: Briefcase,
  study: BookOpen
};

const comfortLevel = (inside: number, humidity: number): { label: string; tone: Tone } => {
  if (inside >= 20 && inside <= 24 && humidity >= 40 && humidity <= 60) return { label: 'Konforlu', tone: 'success' };
  if (inside >= 18 && inside <= 26 && humidity >= 30 && humidity <= 70)
    return { label: 'Kabul edilebilir', tone: 'primary' };
  return { label: 'Ayar gerekli', tone: 'warning' };
};

const aqiTone = (aqi: number): Tone => (aqi < 50 ? 'success' : aqi < 100 ? 'warning' : 'danger');

const Metric = ({ label, value, children }: { label: string; value: string; children?: ReactNode }) => (
  <div>
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    {children && <div className="mt-1">{children}</div>}
  </div>
);

const ControlPanel = () => {
  const { devices, dispatch } = useSmartHome();
  const { weather, scenes } = devices;
  const comfort = comfortLevel(weather.inside, weather.humidity);

  const quickActions: { id: string; label: string; icon: LucideIcon; action: () => void }[] = [
    {
      id: 'lights-off',
      label: 'Tüm ışıkları kapat',
      icon: LightbulbOff,
      action: () => dispatch({ type: 'SET_ALL_LIGHTS', patch: { isOn: false } })
    },
    {
      id: 'lights-on',
      label: 'Tüm ışıkları aç',
      icon: Lightbulb,
      action: () => dispatch({ type: 'SET_ALL_LIGHTS', patch: { isOn: true } })
    },
    {
      id: 'security',
      label: devices.security.isArmed ? 'Güvenliği kapat' : 'Güvenliği kur',
      icon: ShieldCheck,
      action: () => dispatch({ type: 'SET_SECURITY_ARMED', armed: !devices.security.isArmed })
    },
    {
      id: 'vacuum',
      label: devices.robotVacuum.status === 'cleaning' ? 'Süpürgeyi durdur' : 'Süpürgeyi başlat',
      icon: Bot,
      action: () =>
        dispatch({
          type: 'UPDATE_DEVICE',
          category: 'robotVacuum',
          patch:
            devices.robotVacuum.status === 'cleaning'
              ? { isOn: false, status: 'idle' }
              : { isOn: true, status: 'cleaning', isCharging: false }
        })
    }
  ];

  return (
    <div className="space-y-6">
      <Card title="İklim" description="Simülasyondan gelen anlık ölçümler">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          <Metric label="İç sıcaklık" value={`${formatNumber(weather.inside)} °C`}>
            <Badge tone={comfort.tone}>{comfort.label}</Badge>
          </Metric>
          <Metric label="Dış sıcaklık" value={`${formatNumber(weather.outside)} °C`}>
            <span className="text-xs text-muted-foreground">{weather.forecast}</span>
          </Metric>
          <Metric label="Nem" value={`%${Math.round(weather.humidity)}`} />
          <Metric label="Hava kalitesi" value={`${Math.round(weather.aqi)} AQI`}>
            <Badge tone={aqiTone(weather.aqi)}>{weather.airQuality}</Badge>
          </Metric>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Sahneler" description="Birden fazla cihazı tek seferde ayarlar" className="lg:col-span-2">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {(Object.keys(scenes) as SceneId[]).map((id) => {
              const scene = scenes[id];
              const Icon = SCENE_ICONS[id];
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={scene.active}
                  onClick={() => dispatch({ type: 'ACTIVATE_SCENE', scene: id })}
                  className={cx(
                    'flex items-start gap-3 rounded-md border p-3 text-left transition-colors',
                    scene.active ? 'border-primary bg-primary/5' : 'border-border hover:bg-muted/60'
                  )}
                >
                  <Icon
                    className={cx('mt-0.5 h-4 w-4 shrink-0', scene.active ? 'text-primary' : 'text-muted-foreground')}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">{scene.name}</span>
                      {scene.active && <Badge tone="primary">Aktif</Badge>}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">{scene.description}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card title="Hızlı eylemler">
          <div className="space-y-2">
            {quickActions.map(({ id, label, icon: Icon, action }) => (
              <Button key={id} onClick={action} className="w-full !justify-start">
                <Icon className="h-4 w-4 text-muted-foreground" aria-hidden />
                {label}
              </Button>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            Sağ alttaki mikrofonla Türkçe komut da verebilirsiniz, ör. "mutfak ışığını aç".
          </p>
        </Card>
      </div>
    </div>
  );
};

export default ControlPanel;
