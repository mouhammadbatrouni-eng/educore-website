import { useState } from 'react';
import type { FormsCopy } from '@/i18n/pages/forms.en';
import { cn } from '@/lib/utils';
import { SelectField, Success, TextField, emailError, hasErrors, required, type Errors } from './fields';

type Option = { value: string; label: string };
type Interest = { value: string; title: string; desc: string; icon: string };
type Props = { copy: FormsCopy['quote']; common: FormsCopy['common']; countries: Option[]; interests: Interest[] };
const emptyDetails = { name: '', institution: '', email: '', phone: '', country: '' };

export default function QuoteForm({ copy, common, countries, interests }: Props) {
  const [step, setStep] = useState(0);
  const [d, setD] = useState(emptyDetails);
  const [picked, setPicked] = useState<string[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof emptyDetails) => (val: string) => setD((s) => ({ ...s, [k]: val }));
  const f = copy.fields;

  const validate = (s: number): Errors => s === 0
    ? { name: required(d.name, common.required), institution: required(d.institution, common.required), email: emailError(d.email, common.required, common.invalidEmail), phone: required(d.phone, common.required), country: required(d.country, common.required) }
    : s === 1 ? { interests: picked.length ? undefined : common.chooseOne } : {};
  const next = () => { const e = validate(step); setErrors(e); if (!hasErrors(e)) setStep(step + 1); };
  const toggle = (val: string) => setPicked((p) => (p.includes(val) ? p.filter((x) => x !== val) : [...p, val]));

  if (sent) return <Success message={copy.success} resetLabel={common.sendAnother} onReset={() => { setD(emptyDetails); setPicked([]); setStep(0); setSent(false); }} />;
  const countryLabel = countries.find((c) => c.value === d.country)?.label ?? '';
  const review: [string, string][] = [[f.name, d.name], [f.institution, d.institution], [f.email, d.email], [f.phone, d.phone], [f.country, countryLabel],
    [copy.review.interestsLabel, interests.filter((i) => picked.includes(i.value)).map((i) => i.title).join(', ')]];

  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); if (step === 2) setSent(true); else next(); }}>
      <ol className="mb-8 flex gap-2" aria-label="Progress">
        {copy.steps.map((label, i) => (
          <li key={label} className={cn('flex flex-1 items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold transition-colors', i <= step ? 'bg-navy text-white' : 'bg-soft text-muted')} aria-current={i === step ? 'step' : undefined}>
            <span className={cn('grid size-6 place-items-center rounded-full text-xs', i <= step ? 'bg-white text-navy' : 'bg-white text-muted')}>{i + 1}</span>{label}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <fieldset>
          <legend className="text-xl font-bold text-ink">{copy.details.title}</legend>
          <p className="mt-1">{copy.details.text}</p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <TextField id="q-name" label={f.name} value={d.name} onChange={set('name')} error={errors.name} />
            <TextField id="q-institution" label={f.institution} value={d.institution} onChange={set('institution')} error={errors.institution} />
            <TextField id="q-email" type="email" dir="ltr" label={f.email} value={d.email} onChange={set('email')} error={errors.email} />
            <TextField id="q-phone" type="tel" dir="ltr" label={f.phone} value={d.phone} onChange={set('phone')} error={errors.phone} />
            <SelectField id="q-country" full label={f.country} placeholder={copy.countryPlaceholder} options={countries} value={d.country} onChange={set('country')} error={errors.country} />
          </div>
        </fieldset>
      )}

      {step === 1 && (
        <fieldset>
          <legend className="text-xl font-bold text-ink">{copy.interests.title}</legend>
          <p className="mt-1">{copy.interests.text}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {interests.map((it) => {
              const on = picked.includes(it.value);
              return (
                <label key={it.value} className={cn('ccard', on && 'is-on')}>
                  <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(it.value)} />
                  <span className="ccard-ic" dangerouslySetInnerHTML={{ __html: it.icon }} />
                  <span><b>{it.title}</b><small>{it.desc}</small></span>
                  <span className="ccard-tick" aria-hidden="true">✓</span>
                </label>
              );
            })}
          </div>
          {errors.interests && <p className="mt-3 text-sm text-destructive" role="alert">{errors.interests}</p>}
        </fieldset>
      )}

      {step === 2 && (
        <div>
          <h3 className="text-xl font-bold">{copy.review.title}</h3>
          <p className="mt-1">{copy.review.text}</p>
          <dl className="review mt-6">
            {review.map(([k, val]) => <div key={k}><dt>{k}</dt><dd>{val}</dd></div>)}
          </dl>
        </div>
      )}

      <div className="mt-8 flex flex-wrap gap-3">
        {step > 0 && <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>{common.back}</button>}
        <button type="submit" className="btn btn-primary">{step === 2 ? copy.submit : common.continue}</button>
      </div>
    </form>
  );
}
