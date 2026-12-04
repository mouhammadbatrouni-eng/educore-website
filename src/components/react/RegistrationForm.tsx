import { useState } from 'react';
import { Checkbox } from '@/components/ui/shadcn/checkbox';
import { Label } from '@/components/ui/shadcn/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/shadcn/radio-group';
import { Textarea } from '@/components/ui/shadcn/textarea';
import type { FormsCopy } from '@/i18n/pages/forms.en';
import { Field, SelectField, Success, TextField, emailError, fieldClass, hasErrors, required, type Errors } from './fields';

type Option = { value: string; label: string };
type Props = { copy: FormsCopy['registration']; common: FormsCopy['common']; countries: Option[] };
const empty = { title: '', name: '', institution: '', gender: '', cycles: [] as string[], description: '', state: '', type: '', phone: '', email: '', country: '' };

function Choices({ id, label, options, value, onChange }: { id: string; label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="grid gap-3 sm:col-span-2" role="group" aria-labelledby={`${id}-label`}>
      <span id={`${id}-label`} className="text-sm font-semibold text-ink">{label}</span>
      <RadioGroup value={value} onValueChange={onChange} className="flex flex-wrap gap-2">
        {options.map((o, i) => (
          <Label key={o} htmlFor={`${id}-${i}`} className="choice"><RadioGroupItem id={`${id}-${i}`} value={o} />{o}</Label>
        ))}
      </RadioGroup>
    </div>
  );
}

export default function RegistrationForm({ copy, common, countries }: Props) {
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const set = <K extends keyof typeof empty>(k: K) => (val: (typeof empty)[K]) => setV((s) => ({ ...s, [k]: val }));
  const f = copy.fields;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {
      name: required(v.name, common.required), institution: required(v.institution, common.required),
      phone: required(v.phone, common.required), email: emailError(v.email, common.required, common.invalidEmail),
      country: required(v.country, common.required),
    };
    setErrors(next);
    if (!hasErrors(next)) setSent(true); // front-end only: nothing is sent yet
  };

  if (sent) return <Success message={copy.success} resetLabel={common.sendAnother} onReset={() => { setV(empty); setSent(false); }} />;
  return (
    <form noValidate onSubmit={submit} className="grid gap-6 sm:grid-cols-2">
      <Choices id="r-title" label={f.title.label} options={f.title.options} value={v.title} onChange={set('title')} />
      <TextField id="r-name" label={f.name} value={v.name} onChange={set('name')} error={errors.name} />
      <TextField id="r-institution" label={f.institution} value={v.institution} onChange={set('institution')} error={errors.institution} />
      <Choices id="r-gender" label={f.gender.label} options={f.gender.options} value={v.gender} onChange={set('gender')} />
      <div className="grid gap-3 sm:col-span-2" role="group" aria-labelledby="r-cycles-label">
        <span id="r-cycles-label" className="text-sm font-semibold text-ink">{f.cycles.label}</span>
        <div className="flex flex-wrap gap-2">
          {f.cycles.options.map((o, i) => (
            <Label key={o} htmlFor={`r-cycle-${i}`} className="choice">
              <Checkbox id={`r-cycle-${i}`} checked={v.cycles.includes(o)} onCheckedChange={(on) => set('cycles')(on ? [...v.cycles, o] : v.cycles.filter((x) => x !== o))} />{o}
            </Label>
          ))}
        </div>
      </div>
      <Field id="r-description" label={f.description} full>
        <Textarea id="r-description" value={v.description} onChange={(e) => set('description')(e.target.value)} className={`${fieldClass} h-auto min-h-28 py-3`} />
      </Field>
      <Choices id="r-state" label={f.state.label} options={f.state.options} value={v.state} onChange={set('state')} />
      <Choices id="r-type" label={f.type.label} options={f.type.options} value={v.type} onChange={set('type')} />
      <TextField id="r-phone" type="tel" dir="ltr" label={f.phone} value={v.phone} onChange={set('phone')} error={errors.phone} />
      <TextField id="r-email" type="email" dir="ltr" label={f.email} value={v.email} onChange={set('email')} error={errors.email} />
      <SelectField id="r-country" full label={f.country} placeholder={common.selectPlaceholder} options={countries} value={v.country} onChange={set('country')} error={errors.country} />
      <div className="sm:col-span-2"><button type="submit" className="btn btn-primary">{copy.submit}</button></div>
    </form>
  );
}
