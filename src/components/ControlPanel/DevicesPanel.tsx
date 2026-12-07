import {
  AirVent,
  Coffee,
  Droplets,
  Fan,
  Lightbulb,
  Music,
  Thermometer,
  Tv,
  UtensilsCrossed,
  WashingMachine,
  type LucideIcon
} from 'lucide-react';
import { useSmartHome } from '../../context/SmartHomeContext';
import type { LightId, SwitchableSmartDeviceId } from '../../types';
import { Card, Switch, cx } from '../ui';

type RoomDevice = { name: string; icon: LucideIcon; isOn: boolean } & (
  | { type: 'light'; id: LightId }
  | { type: 'thermostat'; id: 'thermostat' }
  | { type: 'airConditioner'; id: 'airConditioner' }
  | { type: 'smartDevice'; id: SwitchableSmartDeviceId }
);

interface RoomConfig {
  id: string;
  name: string;
  devices: RoomDevice[];
}

const DevicesPanel = () => {
  const { devices, dispatch } = useSmartHome();
  const sd = devices.smartDevices;

  const rooms: RoomConfig[] = [
    {
      id: 'livingRoom',
      name: 'Oturma odası',
      devices: [
        { type: 'light', id: 'livingRoom', name: 'Tavan ışığı', icon: Lightbulb, isOn: devices.lights.livingRoom.isOn },
        { type: 'thermostat', id: 'thermostat', name: 'Termostat', icon: Thermometer, isOn: devices.thermostat.isOn },
        { type: 'smartDevice', id: 'smartTV', name: 'Akıllı TV', icon: Tv, isOn: sd.smartTV.isOn },
        { type: 'smartDevice', id: 'musicSystem', name: 'Müzik sistemi', icon: Music, isOn: sd.musicSystem.isOn }
      ]
    },
    {
      id: 'kitchen',
      name: 'Mutfak',
      devices: [
        { type: 'light', id: 'kitchen', name: 'Tavan ışığı', icon: Lightbulb, isOn: devices.lights.kitchen.isOn },
        {
          type: 'airConditioner',
          id: 'airConditioner',
          name: 'Klima',
          icon: AirVent,
          isOn: devices.airConditioner.isOn
        },
        { type: 'smartDevice', id: 'coffee', name: 'Kahve makinesi', icon: Coffee, isOn: sd.coffee.isOn },
        {
          type: 'smartDevice',
          id: 'dishwasher',
          name: 'Bulaşık makinesi',
          icon: UtensilsCrossed,
          isOn: sd.dishwasher.isOn
        }
      ]
    },
    {
      id: 'bedroom',
      name: 'Yatak odası',
      devices: [
        { type: 'light', id: 'bedroom', name: 'Tavan ışığı', icon: Lightbulb, isOn: devices.lights.bedroom.isOn },
        { type: 'smartDevice', id: 'airPurifier', name: 'Hava temizleyici', icon: Fan, isOn: sd.airPurifier.isOn }
      ]
    },
    {
      id: 'bathroom',
      name: 'Banyo',
      devices: [
        { type: 'light', id: 'bathroom', name: 'Tavan ışığı', icon: Lightbulb, isOn: devices.lights.bathroom.isOn },
        { type: 'smartDevice', id: 'waterHeater', name: 'Termosifon', icon: Droplets, isOn: sd.waterHeater.isOn },
        {
          type: 'smartDevice',
          id: 'washingMachine',
          name: 'Çamaşır makinesi',
          icon: WashingMachine,
          isOn: sd.washingMachine.isOn
        }
      ]
    }
  ];

  const setPower = (device: RoomDevice, isOn: boolean) => {
    const patch = { isOn };
    if (device.type === 'light') {
      dispatch({ type: 'UPDATE_LIGHT', id: device.id, patch });
    } else if (device.type === 'smartDevice') {
      dispatch({ type: 'UPDATE_SMART_DEVICE', id: device.id, patch });
    } else {
      dispatch({ type: 'UPDATE_DEVICE', category: device.type, patch });
    }
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {rooms.map((room) => {
        const activeCount = room.devices.filter((d) => d.isOn).length;
        return (
          <Card
            key={room.id}
            title={room.name}
            description={`${activeCount} / ${room.devices.length} cihaz açık`}
            bodyClassName="divide-y divide-border p-0"
          >
            {room.devices.map((device) => (
              <div key={device.id} className="flex items-center justify-between px-5 py-3">
                <div className="flex items-center gap-3">
                  <device.icon
                    className={cx('h-4 w-4', device.isOn ? 'text-primary' : 'text-muted-foreground')}
                    aria-hidden
                  />
                  <span className="text-sm">{device.name}</span>
                </div>
                <Switch
                  label={`${room.name} – ${device.name}`}
                  checked={device.isOn}
                  onChange={(isOn) => setPower(device, isOn)}
                />
              </div>
            ))}
          </Card>
        );
      })}
    </div>
  );
};

export default DevicesPanel;
