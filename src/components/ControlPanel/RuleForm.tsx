import { Plus, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import {
  CATEGORY_LABELS,
  DEVICE_LABELS,
  EVENT_LABELS,
  METRIC_LABELS,
  POWER_MODE_LABELS,
  SCENE_LABELS,
  describeAction,
  describeConditions,
  describeTrigger
} from '../../rules/describe';
import type {
  Comparison,
  DeviceKey,
  Metric,
  PowerModeName,
  Rule,
  RuleAction,
  RuleCategory,
  RuleCondition,
  RuleTrigger,
  SceneId
} from '../../types';
import { Button, Card, Field, SegmentedControl, cx, fieldClass } from '../ui';

// ---------- Varsayılanlar ----------

const TRIGGER_KINDS: { value: RuleTrigger['kind']; label: string }[] = [
  { value: 'time', label: 'Saat' },
  { value: 'event', label: 'Sensör olayı' },
  { value: 'threshold', label: 'Eşik değeri' }
];

const CONDITION_KINDS: { value: RuleCondition['kind']; label: string }[] = [
  { value: 'metric', label: 'Ölçüm' },
  { value: 'timeRange', label: 'Saat aralığı' },
  { value: 'weekdays', label: 'Hafta içi' },
  { value: 'armed', label: 'Güvenlik durumu' }
];

const ACTION_KINDS: { value: RuleAction['kind']; label: string }[] = [
  { value: 'device', label: 'Cihazı aç / kapat' },
  { value: 'setTemp', label: 'Sıcaklık ayarla' },
  { value: 'scene', label: 'Sahne etkinleştir' },
  { value: 'arm', label: 'Güvenlik' },
  { value: 'powerMode', label: 'Güç modu' },
  { value: 'eventRoomLight', label: 'Olayın olduğu odanın ışığı' }
];

const defaultTrigger = (kind: RuleTrigger['kind']): RuleTrigger =>
  kind === 'time'
    ? { kind, at: '08:00' }
    : kind === 'event'
      ? { kind, event: 'motion' }
      : { kind, metric: 'insideTemp', op: '<', value: 18 };

const defaultCondition = (kind: RuleCondition['kind']): RuleCondition => {
  switch (kind) {
    case 'metric':
      return { kind, metric: 'insideTemp', op: '>', value: 20 };
    case 'timeRange':
      return { kind, from: '18:00', to: '07:00' };
    case 'weekdays':
      return { kind };
    case 'armed':
      return { kind, armed: true };
  }
};

const defaultAction = (kind: RuleAction['kind']): RuleAction => {
  switch (kind) {
    case 'device':
      return { kind, device: 'allLights', on: true };
    case 'setTemp':
      return { kind, device: 'thermostat', value: 22 };
    case 'scene':
      return { kind, scene: 'movie' };
    case 'arm':
      return { kind, armed: true };
    case 'powerMode':
      return { kind, mode: 'eco' };
    case 'eventRoomLight':
      return { kind, on: true };
  }
};

export const newRule = (): Rule => ({
  id: `rule-${Date.now()}`,
  name: '',
  category: 'konfor',
  enabled: true,
  trigger: defaultTrigger('time'),
  conditions: [],
  conditionMode: 'all',
  actions: [defaultAction('device')],
  lastFired: null
});

// ---------- Küçük alan bileşenleri ----------

const options = <T extends string>(labels: Record<T, string>) =>
  (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));

const METRIC_OPTIONS = (Object.keys(METRIC_LABELS) as Metric[]).map((m) => ({
  value: m,
  label: `${METRIC_LABELS[m].label} (${METRIC_LABELS[m].unit})`
}));
const OP_OPTIONS: { value: Comparison; label: string }[] = [
  { value: '>', label: 'büyükse' },
  { value: '<', label: 'küçükse' }
];
const ON_OFF = [
  { value: 'on', label: 'Aç' },
  { value: 'off', label: 'Kapat' }
];

interface SelectProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  hideLabel?: boolean;
}

const Select = <T extends string>({ label, value, options: opts, onChange, hideLabel }: SelectProps<T>) => {
  const select = (
    <select aria-label={label} className={fieldClass} value={value} onChange={(e) => onChange(e.target.value as T)}>
      {opts.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
  return hideLabel ? select : <Field label={label}>{select}</Field>;
};

const NumberInput = ({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) => (
  <input
    type="number"
    aria-label={label}
    className={cx(fieldClass, 'w-24')}
    value={Number.isFinite(value) ? value : ''}
    step="any"
    onChange={(e) => onChange(e.target.valueAsNumber)}
  />
);

const TimeInput = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => (
  <input
    type="time"
    aria-label={label}
    className={fieldClass}
    value={value}
    onChange={(e) => onChange(e.target.value)}
    required
  />
);

const Row = ({
  children,
  onRemove,
  removeLabel
}: {
  children: ReactNode;
  onRemove: () => void;
  removeLabel: string;
}) => (
  <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-muted/40 p-2">
    {children}
    <Button size="icon" variant="ghost" className="ml-auto" onClick={onRemove} aria-label={removeLabel}>
      <X className="h-4 w-4" />
    </Button>
  </div>
);

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <fieldset className="space-y-2">
    <legend className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</legend>
    {children}
  </fieldset>
);

// ---------- Form ----------

interface RuleFormProps {
  initial: Rule;
  onSave: (rule: Rule) => void;
  onCancel: () => void;
}

const RuleForm = ({ initial, onSave, onCancel }: RuleFormProps) => {
  const [rule, setRule] = useState<Rule>(initial);
  const [submitted, setSubmitted] = useState(false);
  const update = (patch: Partial<Rule>) => setRule((r) => ({ ...r, ...patch }));
  const setCondition = (i: number, c: RuleCondition) =>
    update({ conditions: rule.conditions.map((x, j) => (j === i ? c : x)) });
  const setAction = (i: number, a: RuleAction) => update({ actions: rule.actions.map((x, j) => (j === i ? a : x)) });

  const numbersValid = [
    rule.trigger.kind === 'threshold' ? rule.trigger.value : 0,
    ...rule.conditions.map((c) => (c.kind === 'metric' ? c.value : 0)),
    ...rule.actions.map((a) => (a.kind === 'setTemp' ? a.value : 0))
  ].every(Number.isFinite);
  const errors = [
    !rule.name.trim() && 'Kural adı gerekli.',
    rule.actions.length === 0 && 'En az bir aksiyon ekleyin.',
    !numbersValid && 'Sayısal alanları doldurun.'
  ].filter(Boolean) as string[];

  const t = rule.trigger;
  const summary = `${describeTrigger(t)}${rule.conditions.length ? `, ${describeConditions(rule)} ise` : ''} → ${rule.actions.map((a) => describeAction(a)).join(', ') || '…'}`;

  return (
    <Card title={initial.name ? `Kuralı düzenle: ${initial.name}` : 'Yeni kural'} description={summary}>
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmitted(true);
          if (errors.length === 0) onSave({ ...rule, name: rule.name.trim() });
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ad">
            <input
              className={fieldClass}
              value={rule.name}
              aria-invalid={submitted && !rule.name.trim()}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="ör. Akşam aydınlatması"
            />
          </Field>
          <Select<RuleCategory>
            label="Kategori"
            value={rule.category}
            options={options(CATEGORY_LABELS)}
            onChange={(category) => update({ category })}
          />
        </div>

        <Section title="Ne zaman">
          <div className="flex flex-wrap items-center gap-2">
            <Select
              label="Tetikleyici türü"
              hideLabel
              value={t.kind}
              options={TRIGGER_KINDS}
              onChange={(k) => update({ trigger: defaultTrigger(k) })}
            />
            {t.kind === 'time' && (
              <TimeInput label="Tetikleme saati" value={t.at} onChange={(at) => update({ trigger: { ...t, at } })} />
            )}
            {t.kind === 'event' && (
              <Select
                label="Olay"
                hideLabel
                value={t.event}
                options={options(EVENT_LABELS)}
                onChange={(event) => update({ trigger: { ...t, event } })}
              />
            )}
            {t.kind === 'threshold' && (
              <>
                <Select
                  label="Ölçüm"
                  hideLabel
                  value={t.metric}
                  options={METRIC_OPTIONS}
                  onChange={(metric) => update({ trigger: { ...t, metric } })}
                />
                <Select
                  label="Karşılaştırma"
                  hideLabel
                  value={t.op}
                  options={[
                    { value: '>', label: 'üstüne çıkınca' },
                    { value: '<', label: 'altına düşünce' }
                  ]}
                  onChange={(op) => update({ trigger: { ...t, op } })}
                />
                <NumberInput
                  label="Eşik değeri"
                  value={t.value}
                  onChange={(value) => update({ trigger: { ...t, value } })}
                />
              </>
            )}
          </div>
        </Section>

        <Section title="Koşullar (isteğe bağlı)">
          {rule.conditions.length > 1 && (
            <SegmentedControl
              label="Koşul birleştirme"
              options={[
                { value: 'all', label: 'Hepsi (VE)' },
                { value: 'any', label: 'Herhangi biri (VEYA)' }
              ]}
              value={rule.conditionMode}
              onChange={(conditionMode) => update({ conditionMode })}
            />
          )}
          {rule.conditions.map((c, i) => (
            <Row
              key={i}
              onRemove={() => update({ conditions: rule.conditions.filter((_, j) => j !== i) })}
              removeLabel="Koşulu kaldır"
            >
              <Select
                label="Koşul türü"
                hideLabel
                value={c.kind}
                options={CONDITION_KINDS}
                onChange={(k) => setCondition(i, defaultCondition(k))}
              />
              {c.kind === 'metric' && (
                <>
                  <Select
                    label="Ölçüm"
                    hideLabel
                    value={c.metric}
                    options={METRIC_OPTIONS}
                    onChange={(metric) => setCondition(i, { ...c, metric })}
                  />
                  <Select
                    label="Karşılaştırma"
                    hideLabel
                    value={c.op}
                    options={OP_OPTIONS}
                    onChange={(op) => setCondition(i, { ...c, op })}
                  />
                  <NumberInput label="Değer" value={c.value} onChange={(value) => setCondition(i, { ...c, value })} />
                </>
              )}
              {c.kind === 'timeRange' && (
                <>
                  <TimeInput label="Başlangıç" value={c.from} onChange={(from) => setCondition(i, { ...c, from })} />
                  <span className="text-xs text-muted-foreground">–</span>
                  <TimeInput label="Bitiş" value={c.to} onChange={(to) => setCondition(i, { ...c, to })} />
                </>
              )}
              {c.kind === 'weekdays' && <span className="text-sm text-muted-foreground">Pazartesi – Cuma</span>}
              {c.kind === 'armed' && (
                <Select
                  label="Güvenlik durumu"
                  hideLabel
                  value={c.armed ? 'on' : 'off'}
                  options={[
                    { value: 'on', label: 'Kuruluysa' },
                    { value: 'off', label: 'Kapalıysa' }
                  ]}
                  onChange={(v) => setCondition(i, { ...c, armed: v === 'on' })}
                />
              )}
            </Row>
          ))}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => update({ conditions: [...rule.conditions, defaultCondition('metric')] })}
          >
            <Plus className="h-3.5 w-3.5" /> Koşul ekle
          </Button>
        </Section>

        <Section title="Ne yapılsın">
          {rule.actions.map((a, i) => (
            <Row
              key={i}
              onRemove={() => update({ actions: rule.actions.filter((_, j) => j !== i) })}
              removeLabel="Aksiyonu kaldır"
            >
              <Select
                label="Aksiyon türü"
                hideLabel
                value={a.kind}
                options={ACTION_KINDS}
                onChange={(k) => setAction(i, defaultAction(k))}
              />
              {a.kind === 'device' && (
                <>
                  <Select<DeviceKey>
                    label="Cihaz"
                    hideLabel
                    value={a.device}
                    options={options(DEVICE_LABELS)}
                    onChange={(device) => setAction(i, { ...a, device })}
                  />
                  <Select
                    label="Durum"
                    hideLabel
                    value={a.on ? 'on' : 'off'}
                    options={ON_OFF}
                    onChange={(v) => setAction(i, { ...a, on: v === 'on' })}
                  />
                </>
              )}
              {a.kind === 'setTemp' && (
                <>
                  <Select
                    label="Cihaz"
                    hideLabel
                    value={a.device}
                    options={[
                      { value: 'thermostat', label: 'Termostat' },
                      { value: 'airConditioner', label: 'Klima' }
                    ]}
                    onChange={(device) => setAction(i, { ...a, device })}
                  />
                  <NumberInput
                    label="Hedef sıcaklık"
                    value={a.value}
                    onChange={(value) => setAction(i, { ...a, value })}
                  />
                  <span className="text-xs text-muted-foreground">°C</span>
                </>
              )}
              {a.kind === 'scene' && (
                <Select<SceneId>
                  label="Sahne"
                  hideLabel
                  value={a.scene}
                  options={options(SCENE_LABELS)}
                  onChange={(scene) => setAction(i, { ...a, scene })}
                />
              )}
              {a.kind === 'arm' && (
                <Select
                  label="Güvenlik"
                  hideLabel
                  value={a.armed ? 'on' : 'off'}
                  options={[
                    { value: 'on', label: 'Kur' },
                    { value: 'off', label: 'Devre dışı bırak' }
                  ]}
                  onChange={(v) => setAction(i, { ...a, armed: v === 'on' })}
                />
              )}
              {a.kind === 'powerMode' && (
                <Select<PowerModeName>
                  label="Güç modu"
                  hideLabel
                  value={a.mode}
                  options={options(POWER_MODE_LABELS)}
                  onChange={(mode) => setAction(i, { ...a, mode })}
                />
              )}
              {a.kind === 'eventRoomLight' && (
                <>
                  <Select
                    label="Durum"
                    hideLabel
                    value={a.on ? 'on' : 'off'}
                    options={ON_OFF}
                    onChange={(v) => setAction(i, { ...a, on: v === 'on' })}
                  />
                  {t.kind !== 'event' && (
                    <span className="text-xs text-warning">
                      Yalnızca hareket olayıyla tetiklenen kurallarda çalışır.
                    </span>
                  )}
                </>
              )}
            </Row>
          ))}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => update({ actions: [...rule.actions, defaultAction('device')] })}
          >
            <Plus className="h-3.5 w-3.5" /> Aksiyon ekle
          </Button>
        </Section>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
          {submitted && errors.length > 0 && (
            <p className="mr-auto text-xs text-danger" role="alert">
              {errors[0]}
            </p>
          )}
          <Button onClick={onCancel}>Vazgeç</Button>
          <Button type="submit" variant="primary">
            Kaydet
          </Button>
        </div>
      </form>
    </Card>
  );
};

export default RuleForm;
