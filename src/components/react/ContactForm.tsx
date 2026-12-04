import { useState } from 'react';
import { Textarea } from '@/components/ui/shadcn/textarea';
import type { FormsCopy } from '@/i18n/pages/forms.en';
import { Field, Success, TextField, emailError, fieldClass, hasErrors, required, type Errors } from './fields';

type Props = { copy: FormsCopy['contact']; common: FormsCopy['common'] };
const empty = { name: '', email: '', subject: '', message: '' };

export default function ContactForm({ copy, common }: Props) {
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof empty) => (val: string) => setV((s) => ({ ...s, [k]: val }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Errors = {
      name: required(v.name, common.required),
      email: emailError(v.email, common.required, common.invalidEmail),
      subject: required(v.subject, common.required),
      message: required(v.message, common.required),
    };
    setErrors(next);
    if (!hasErrors(next)) setSent(true); // front-end only: nothing is sent yet
  };

  if (sent) return <Success message={copy.success} resetLabel={common.sendAnother} onReset={() => { setV(empty); setSent(false); }} />;
  const f = copy.fields;
  return (
    <form noValidate onSubmit={submit} className="grid gap-5 sm:grid-cols-2">
      <TextField id="name" label={f.name.label} placeholder={f.name.placeholder} value={v.name} onChange={set('name')} error={errors.name} />
      <TextField id="email" type="email" dir="ltr" label={f.email.label} placeholder={f.email.placeholder} value={v.email} onChange={set('email')} error={errors.email} />
      <TextField id="subject" full label={f.subject.label} placeholder={f.subject.placeholder} value={v.subject} onChange={set('subject')} error={errors.subject} />
      <Field id="message" label={f.message.label} error={errors.message} full>
        <Textarea id="message" name="message" value={v.message} placeholder={f.message.placeholder} onChange={(e) => set('message')(e.target.value)}
          aria-invalid={Boolean(errors.message)} className={`${fieldClass} h-auto min-h-36 py-3`} />
      </Field>
      <div className="sm:col-span-2"><button type="submit" className="btn btn-primary">{copy.submit}</button></div>
    </form>
  );
}
