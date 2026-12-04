import * as React from 'react';
import { Input } from '@/components/ui/shadcn/input';
import { Label } from '@/components/ui/shadcn/label';
import { cn } from '@/lib/utils';

export const fieldClass = 'h-12 rounded-xl bg-white px-4 text-base shadow-none';
export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type Errors = Record<string, string | undefined>;

export function Field({ id, label, error, full, children }: { id: string; label: string; error?: string; full?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn('grid gap-2', full && 'sm:col-span-2')}>
      <Label htmlFor={id} className="text-sm font-semibold text-ink">{label}</Label>
      {children}
      {error && <p id={`${id}-error`} className="text-sm text-destructive" role="alert">{error}</p>}
    </div>
  );
}

export function TextField({ id, label, value, onChange, error, type = 'text', placeholder, full, dir }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error?: string; type?: string; placeholder?: string; full?: boolean; dir?: 'ltr';
}) {
  return (
    <Field id={id} label={label} error={error} full={full}>
      <Input id={id} name={id} type={type} value={value} placeholder={placeholder} dir={dir} onChange={(e) => onChange(e.target.value)}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined} className={fieldClass} />
    </Field>
  );
}

/** Native select styled like shadcn inputs (better than a custom popover for ~90 countries, especially on phones). */
export function SelectField({ id, label, value, onChange, error, placeholder, options, full }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error?: string; placeholder: string; options: { value: string; label: string }[]; full?: boolean;
}) {
  return (
    <Field id={id} label={label} error={error} full={full}>
      <select id={id} name={id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
        className={cn(fieldClass, 'w-full appearance-none border border-input bg-[length:16px] bg-no-repeat outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive',
          'bg-[url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%236B7280%27 stroke-width=%272%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")] bg-[position:right_14px_center] pe-10 rtl:bg-[position:left_14px_center]')}>
        <option value="">{placeholder}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

export function Success({ message, onReset, resetLabel }: { message: string; onReset: () => void; resetLabel: string }) {
  return (
    <div className="grid place-items-center gap-5 py-10 text-center" role="status">
      <span className="grid size-16 place-items-center rounded-full text-white" style={{ background: 'var(--grad)' }}>
        <svg viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5" /></svg>
      </span>
      <p className="max-w-sm text-lg font-semibold text-ink">{message}</p>
      <button type="button" className="btn btn-ghost" onClick={onReset}>{resetLabel}</button>
    </div>
  );
}

export const required = (v: string, msg: string) => (v.trim() ? undefined : msg);
export const emailError = (v: string, req: string, bad: string) => (!v.trim() ? req : EMAIL.test(v) ? undefined : bad);
export const hasErrors = (e: Errors) => Object.values(e).some(Boolean);
