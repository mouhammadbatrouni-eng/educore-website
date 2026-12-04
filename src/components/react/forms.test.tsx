// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ContactForm from './ContactForm';
import QuoteForm from './QuoteForm';
import { forms } from '@/i18n/pages/forms.en';

afterEach(cleanup);
const countries = [{ value: 'United Arab Emirates', label: 'United Arab Emirates' }, { value: 'Other', label: 'Other' }];
const interests = [
  { value: 'Education', title: 'Education', desc: 'LMS…', icon: '' },
  { value: 'HR', title: 'HR', desc: 'Payroll…', icon: '' },
];

describe('ContactForm', () => {
  it('shows errors for empty and invalid fields, then a confirmation once valid', async () => {
    const u = userEvent.setup();
    render(<ContactForm copy={forms.contact} common={forms.common} />);
    await u.click(screen.getByRole('button', { name: forms.contact.submit }));
    expect(screen.getAllByText(forms.common.required)).toHaveLength(4);

    await u.type(screen.getByLabelText('Name'), 'Sara');
    await u.type(screen.getByLabelText('Email'), 'not-an-email');
    await u.type(screen.getByLabelText('Subject'), 'Demo');
    await u.type(screen.getByLabelText('Message'), 'Hello');
    await u.click(screen.getByRole('button', { name: forms.contact.submit }));
    expect(screen.getByText(forms.common.invalidEmail)).toBeTruthy();

    await u.clear(screen.getByLabelText('Email'));
    await u.type(screen.getByLabelText('Email'), 'sara@school.com');
    await u.click(screen.getByRole('button', { name: forms.contact.submit }));
    expect(screen.getByRole('status').textContent).toContain(forms.contact.success);
  });
});

describe('QuoteForm', () => {
  it('walks details → interests → review → confirmation, blocking invalid steps', async () => {
    const u = userEvent.setup();
    render(<QuoteForm copy={forms.quote} common={forms.common} countries={countries} interests={interests} />);
    const cont = () => u.click(screen.getByRole('button', { name: forms.common.continue }));

    await cont();
    expect(screen.getAllByText(forms.common.required)).toHaveLength(5);

    await u.type(screen.getByLabelText('Your Name'), 'Sara');
    await u.type(screen.getByLabelText('Institution'), 'Green Valley');
    await u.type(screen.getByLabelText('Email Address'), 'sara@school.com');
    await u.type(screen.getByLabelText('Phone Number'), '+971500000000');
    await u.selectOptions(screen.getByLabelText('Your Country'), 'United Arab Emirates');
    await cont();

    expect(screen.getByText(forms.quote.interests.title)).toBeTruthy();
    await cont();
    expect(screen.getByText(forms.common.chooseOne)).toBeTruthy();
    await u.click(screen.getByText('HR'));
    await cont();

    const review = screen.getByText(forms.quote.review.interestsLabel, { selector: 'dt' }).closest('dl')!;
    expect(review.textContent).toContain('Green Valley');
    expect(review.textContent).toContain('United Arab Emirates');
    expect(review.textContent).toContain('HR');

    await u.click(screen.getByRole('button', { name: forms.common.back }));
    expect(screen.getByText(forms.quote.interests.title)).toBeTruthy();
    await cont();
    await u.click(screen.getByRole('button', { name: forms.quote.submit }));
    expect(screen.getByRole('status').textContent).toContain(forms.quote.success);
  });
});
