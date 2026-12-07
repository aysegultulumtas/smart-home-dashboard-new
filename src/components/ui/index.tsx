import type { ButtonHTMLAttributes, ReactNode } from 'react';

export const cx = (...classes: (string | false | null | undefined)[]) => classes.filter(Boolean).join(' ');

// ---------- Card ----------

interface CardProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

export const Card = ({ title, description, action, children, className, bodyClassName }: CardProps) => (
  <section className={cx('rounded-lg border border-border bg-card', className)}>
    {(title || action) && (
      <header className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
        <div className="min-w-0">
          {title && <h2 className="text-sm font-semibold">{title}</h2>}
          {description && <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
    )}
    <div className={cx('p-5', bodyClassName)}>{children}</div>
  </section>
);

// ---------- Button ----------

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const BUTTON_VARIANTS: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
  secondary: 'border border-border bg-card hover:bg-muted',
  ghost: 'hover:bg-muted',
  danger: 'border border-danger/40 text-danger hover:bg-danger/10'
};

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'icon';
}

export const Button = ({ variant = 'secondary', size = 'md', className, type = 'button', ...props }: ButtonProps) => (
  <button
    type={type}
    className={cx(
      'inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors disabled:pointer-events-none disabled:opacity-50',
      size === 'sm' && 'h-8 px-3 text-xs',
      size === 'md' && 'h-9 px-4 text-sm',
      size === 'icon' && 'h-8 w-8',
      BUTTON_VARIANTS[variant],
      className
    )}
    {...props}
  />
);

// ---------- Switch ----------

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}

export const Switch = ({ checked, onChange, label }: SwitchProps) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={cx(
      'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors',
      checked ? 'bg-primary' : 'bg-muted-foreground/30'
    )}
  >
    <span
      className={cx(
        'inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform',
        checked ? 'translate-x-[18px]' : 'translate-x-0.5'
      )}
    />
  </button>
);

// ---------- Badge ----------

export type Tone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

const BADGE_TONES: Record<Tone, string> = {
  neutral: 'bg-muted text-muted-foreground',
  primary: 'bg-primary/10 text-primary',
  success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning',
  danger: 'bg-danger/10 text-danger'
};

export const Badge = ({ tone = 'neutral', children }: { tone?: Tone; children: ReactNode }) => (
  <span className={cx('inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium', BADGE_TONES[tone])}>
    {children}
  </span>
);

// ---------- Stat ----------

interface StatProps {
  label: string;
  value: ReactNode;
  unit?: string;
  hint?: ReactNode;
}

export const Stat = ({ label, value, unit, hint }: StatProps) => (
  <div className="rounded-lg border border-border bg-card px-4 py-3">
    <p className="text-xs text-muted-foreground">{label}</p>
    <p className="mt-1 text-2xl font-semibold tabular-nums tracking-tight">
      {value}
      {unit && <span className="ml-1 text-sm font-normal text-muted-foreground">{unit}</span>}
    </p>
    {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
  </div>
);

// ---------- SegmentedControl ----------

interface SegmentedControlProps<T extends string | number> {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}

export const SegmentedControl = <T extends string | number>({ options, value, onChange, label }: SegmentedControlProps<T>) => (
  <div role="radiogroup" aria-label={label} className="inline-flex rounded-md border border-border bg-muted p-0.5">
    {options.map((o) => (
      <button
        key={o.value}
        type="button"
        role="radio"
        aria-checked={o.value === value}
        onClick={() => onChange(o.value)}
        className={cx(
          'rounded px-2.5 py-1 text-xs font-medium transition-colors',
          o.value === value ? 'bg-card text-foreground shadow-sm' : 'text-muted-foreground hover:text-foreground'
        )}
      >
        {o.label}
      </button>
    ))}
  </div>
);

// ---------- Form alanları ----------

export const fieldClass =
  'h-9 rounded-md border border-border bg-card px-3 text-sm focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-0';

export const Field = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => (
  <label className={cx('flex flex-col gap-1.5 text-xs font-medium text-muted-foreground', className)}>
    {label}
    {children}
  </label>
);

export const EmptyState = ({ children }: { children: ReactNode }) => (
  <p className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">{children}</p>
);
