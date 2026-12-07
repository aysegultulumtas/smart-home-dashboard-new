import { Suspense, lazy, useEffect, useState, type ComponentType } from 'react';
import {
  Home,
  LayoutDashboard,
  Moon,
  Plug,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Workflow,
  Zap,
  type LucideIcon
} from 'lucide-react';
import { SmartHomeProvider } from './context/SmartHomeContext';
import Dashboard from './components/Dashboard/Dashboard';
import ControlPanel from './components/ControlPanel/ControlPanel';
import SecurityPanel from './components/ControlPanel/SecurityPanel';
import AutomationPanel from './components/ControlPanel/AutomationPanel';
import DevicesPanel from './components/ControlPanel/DevicesPanel';
import VoiceControl from './components/VoiceControl/VoiceControl';
import SimulationControls from './components/SimulationControls';
import { cx } from './components/ui';
import { loadTheme, saveTheme } from './state/storage';
import type { Theme } from './types';

// Grafik kütüphanesi (Recharts) yalnızca Enerji sayfası açıldığında yüklenir.
const EnergyPanel = lazy(() => import('./components/ControlPanel/EnergyPanel'));

interface Page {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  component: ComponentType;
}

const PAGES: Page[] = [
  {
    id: 'overview',
    name: 'Genel bakış',
    description: 'Kat planı ve evin anlık durumu',
    icon: LayoutDashboard,
    component: Dashboard
  },
  {
    id: 'control',
    name: 'Kontrol',
    description: 'İklim, sahneler ve hızlı eylemler',
    icon: SlidersHorizontal,
    component: ControlPanel
  },
  { id: 'devices', name: 'Cihazlar', description: 'Odalara göre cihaz kontrolü', icon: Plug, component: DevicesPanel },
  { id: 'energy', name: 'Enerji', description: 'Tüketim, maliyet ve güç modu', icon: Zap, component: EnergyPanel },
  {
    id: 'security',
    name: 'Güvenlik',
    description: 'Alarm sistemi, kapılar ve olaylar',
    icon: ShieldCheck,
    component: SecurityPanel
  },
  {
    id: 'automation',
    name: 'Otomasyon',
    description: 'Kurallar ve olay günlüğü',
    icon: Workflow,
    component: AutomationPanel
  }
];

const SmartHomeApp = () => {
  const [theme, setTheme] = useState<Theme>(loadTheme);
  const [activeId, setActiveId] = useState(PAGES[0].id);
  const page = PAGES.find((p) => p.id === activeId) ?? PAGES[0];
  const ActivePage = page.component;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    saveTheme(theme);
  }, [theme]);

  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const ThemeIcon = theme === 'dark' ? Sun : Moon;

  return (
    <SmartHomeProvider>
      <div className="min-h-screen md:flex">
        <aside className="border-b border-border bg-card md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-b-0 md:border-r">
          <div className="flex h-14 items-center gap-2.5 px-4">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Home className="h-4 w-4" aria-hidden />
            </div>
            <div className="leading-tight">
              <h1 className="text-sm font-semibold">Akıllı Ev</h1>
              <p className="text-[11px] text-muted-foreground">Ev otomasyonu simülatörü</p>
            </div>
          </div>

          <nav
            aria-label="Bölümler"
            className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-1 md:flex-col md:overflow-visible md:pb-0 md:pt-2"
          >
            {PAGES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActiveId(p.id)}
                aria-current={p.id === page.id ? 'page' : undefined}
                className={cx(
                  'flex shrink-0 items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm transition-colors',
                  p.id === page.id
                    ? 'bg-muted font-medium text-foreground'
                    : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                )}
              >
                <p.icon className="h-4 w-4" aria-hidden />
                {p.name}
              </button>
            ))}
          </nav>

          <div className="hidden border-t border-border p-3 md:block">
            <button
              type="button"
              onClick={() => setTheme(nextTheme)}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground"
            >
              <ThemeIcon className="h-4 w-4" aria-hidden />
              {nextTheme === 'light' ? 'Açık tema' : 'Koyu tema'}
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
            <div>
              <h2 className="text-lg font-semibold tracking-tight">{page.name}</h2>
              <p className="text-xs text-muted-foreground">{page.description}</p>
            </div>
            <div className="flex items-center gap-2">
              <SimulationControls />
              <button
                type="button"
                onClick={() => setTheme(nextTheme)}
                aria-label={nextTheme === 'light' ? 'Açık tema' : 'Koyu tema'}
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-border bg-card md:hidden"
              >
                <ThemeIcon className="h-4 w-4" aria-hidden />
              </button>
            </div>
          </header>

          <main className="mx-auto max-w-6xl p-6 pb-24">
            <Suspense fallback={<p className="text-sm text-muted-foreground">Yükleniyor…</p>}>
              <ActivePage />
            </Suspense>
          </main>
        </div>

        <VoiceControl />
      </div>
    </SmartHomeProvider>
  );
};

export default SmartHomeApp;
