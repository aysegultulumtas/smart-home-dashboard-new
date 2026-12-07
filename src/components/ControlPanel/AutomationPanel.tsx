import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { useSmartHome } from '../../context/SmartHomeContext';
import { formatDateTime } from '../../lib/format';
import { CATEGORY_LABELS, describeAction, describeConditions, describeTrigger } from '../../rules/describe';
import type { Rule } from '../../types';
import { Badge, Button, Card, EmptyState, SegmentedControl, Switch, cx } from '../ui';
import RuleForm, { newRule } from './RuleForm';

type Tab = 'rules' | 'log';

const AutomationPanel = () => {
  const { devices, dispatch } = useSmartHome();
  const [tab, setTab] = useState<Tab>('rules');
  const [editing, setEditing] = useState<Rule | null>(null);
  const { rules, log } = devices;

  const remove = (rule: Rule) => {
    if (window.confirm(`"${rule.name}" kuralı silinsin mi?`)) dispatch({ type: 'DELETE_RULE', id: rule.id });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <SegmentedControl
          label="Görünüm"
          options={[
            { value: 'rules', label: `Kurallar (${rules.length})` },
            { value: 'log', label: 'Olay günlüğü' }
          ]}
          value={tab}
          onChange={setTab}
        />
        {tab === 'rules' && !editing && (
          <Button variant="primary" size="sm" onClick={() => setEditing(newRule())}>
            <Plus className="h-3.5 w-3.5" /> Yeni kural
          </Button>
        )}
      </div>

      {tab === 'rules' && (
        <>
          {editing && (
            <RuleForm
              key={editing.id}
              initial={editing}
              onCancel={() => setEditing(null)}
              onSave={(rule) => {
                dispatch({ type: 'SAVE_RULE', rule });
                setEditing(null);
              }}
            />
          )}

          <Card
            title="Kurallar"
            description={`${rules.filter((r) => r.enabled).length} etkin · simülasyonun her dakikasında ve her sensör olayında değerlendirilir`}
            bodyClassName="divide-y divide-border p-0"
          >
            {rules.length === 0 && (
              <div className="p-5">
                <EmptyState>Henüz kural yok.</EmptyState>
              </div>
            )}
            {rules.map((rule) => (
              <article key={rule.id} className={cx('flex items-start gap-4 px-5 py-4', !rule.enabled && 'opacity-60')}>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-medium">{rule.name}</h3>
                    <Badge>{CATEGORY_LABELS[rule.category]}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    <span className="text-foreground">{describeTrigger(rule.trigger)}</span>
                    {rule.conditions.length > 0 && <>, {describeConditions(rule)} ise</>}
                    {' → '}
                    {rule.actions.map((a) => describeAction(a)).join(', ')}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {rule.lastFired ? `Son çalışma: ${formatDateTime(rule.lastFired)}` : 'Henüz çalışmadı'}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <Switch
                    label={`${rule.name} kuralı`}
                    checked={rule.enabled}
                    onChange={() => dispatch({ type: 'TOGGLE_RULE', id: rule.id })}
                  />
                  <Button
                    size="icon"
                    variant="ghost"
                    className="ml-2"
                    onClick={() => setEditing(rule)}
                    aria-label={`${rule.name} kuralını düzenle`}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => remove(rule)}
                    aria-label={`${rule.name} kuralını sil`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </article>
            ))}
          </Card>
        </>
      )}

      {tab === 'log' && (
        <Card title="Olay günlüğü" description="Son 100 kayıt · simüle zaman">
          {log.length === 0 ? (
            <EmptyState>
              Henüz olay yok. Simülasyon ilerledikçe kural tetiklenmeleri ve alarmlar burada görünür.
            </EmptyState>
          ) : (
            <ul className="divide-y divide-border">
              {log.map((entry) => (
                <li key={entry.id} className="flex items-start gap-3 py-2.5 text-sm first:pt-0 last:pb-0">
                  <span className="w-28 shrink-0 text-xs tabular-nums text-muted-foreground">
                    {formatDateTime(entry.time)}
                  </span>
                  <Badge tone={entry.kind === 'security' ? 'danger' : entry.kind === 'rule' ? 'primary' : 'neutral'}>
                    {entry.kind === 'security' ? 'Alarm' : entry.kind === 'rule' ? 'Kural' : 'Cihaz'}
                  </Badge>
                  <span className="min-w-0">{entry.message}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}
    </div>
  );
};

export default AutomationPanel;
