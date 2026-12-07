import { Clock, Pause, Play } from 'lucide-react';
import { useSmartHome } from '../context/SmartHomeContext';
import { formatSimDate } from '../lib/format';
import { formatClock } from '../simulation/time';
import type { SimSpeed } from '../types';
import { Button, SegmentedControl } from './ui';

const SPEEDS: { value: SimSpeed; label: string }[] = [
  { value: 1, label: '1 dk/sn' },
  { value: 10, label: '10 dk/sn' },
  { value: 60, label: '1 sa/sn' }
];

const SimulationControls = () => {
  const { devices, dispatch } = useSmartHome();
  const { time, running, speed } = devices.sim;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex h-8 items-center gap-2 rounded-md border border-border bg-card px-3 text-xs">
        <Clock className="h-3.5 w-3.5 text-muted-foreground" aria-hidden />
        <span className="text-muted-foreground">{formatSimDate(time)}</span>
        <span className="font-semibold tabular-nums" aria-label="Simülasyon saati">
          {formatClock(time)}
        </span>
      </div>
      <Button
        size="icon"
        variant="secondary"
        onClick={() => dispatch({ type: 'SET_SIM_RUNNING', running: !running })}
        aria-label={running ? 'Simülasyonu duraklat' : 'Simülasyonu başlat'}
        title={running ? 'Duraklat' : 'Başlat'}
      >
        {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </Button>
      <SegmentedControl
        label="Simülasyon hızı"
        options={SPEEDS}
        value={speed}
        onChange={(value) => dispatch({ type: 'SET_SIM_SPEED', speed: value })}
      />
    </div>
  );
};

export default SimulationControls;
