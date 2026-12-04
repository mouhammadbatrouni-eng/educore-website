import type { L } from '../i18n/lang';
import type { UIKey } from '../i18n/ui';
import type { IconName } from '../lib/icons';
import type { BrandName } from '../lib/brand-icons';

export interface NavChild { key: string; label: L; desc: L; icon: IconName }
export interface NavItem { key: string; label: L; match: string[]; children?: NavChild[] }

const SERVICE_KEYS = ['services', 'early-years', 'school', 'education-groups'];
const MODULE_KEYS = ['modules', 'mobile-app', 'modules-education', 'modules-operations', 'modules-hr', 'modules-erp', 'modules-communication', 'modules-wellbeing'];

export const NAV: NavItem[] = [
  { key: 'index', label: { en: 'Home' }, match: ['index'] },
  { key: 'about', label: { en: 'About' }, match: ['about'] },
  {
    key: 'services', label: { en: 'Services' }, match: SERVICE_KEYS, children: [
      { key: 'early-years', label: { en: 'Early Years' }, desc: { en: 'Curriculum compass for nurseries & ECE' }, icon: 'baby' },
      { key: 'school', label: { en: 'School' }, desc: { en: 'All-in-one school management system' }, icon: 'school' },
      { key: 'education-groups', label: { en: 'Education Institution' }, desc: { en: 'Multi-school control for groups' }, icon: 'building' },
    ],
  },
  { key: 'features', label: { en: 'Features' }, match: ['features'] },
  {
    key: 'modules', label: { en: 'Modules' }, match: MODULE_KEYS, children: [
      { key: 'modules-education', label: { en: 'Education' }, desc: { en: 'LMS, Early Years, IB, Attendance, Appointment, Analysis, Library, Digital Library, Timetable, ECA' }, icon: 'book' },
      { key: 'modules-operations', label: { en: 'Operations' }, desc: { en: 'SIS, CRM, Admission, Workflow, Transport, Dismissal, Menu, Withdrawal, Report Center' }, icon: 'gear' },
      { key: 'modules-hr', label: { en: 'HR' }, desc: { en: 'HRM, Recruitment, Payroll, Evaluation, AdminEvaluation, Teams' }, icon: 'team' },
      { key: 'modules-erp', label: { en: 'ERP' }, desc: { en: 'Billing, Finance, Assets, Inventory, Payments, Budgets, Marketplace, External Operations' }, icon: 'db' },
      { key: 'modules-communication', label: { en: 'Communication' }, desc: { en: 'Communicator, Alumni, Chat Monitor, EducoreParent, EducoreTeacher' }, icon: 'chat' },
      { key: 'modules-wellbeing', label: { en: 'Well-being' }, desc: { en: 'Health, SEN, Concerns, SEP' }, icon: 'pulse' },
    ],
  },
  { key: 'certificates', label: { en: 'Certifications' }, match: ['certificates'] },
  { key: 'contact-us', label: { en: 'Contact' }, match: ['contact-us'] },
];

export const SIGN_IN: { url: string; icon: IconName; label: UIKey; sub: UIKey }[] = [
  { url: 'https://academic.educore.io/', icon: 'school', label: 'schoolSignIn', sub: 'schoolSignInSub' },
  { url: 'https://parent.educore.io/', icon: 'users', label: 'parentSignIn', sub: 'parentSignInSub' },
];

export const FOOTER_LINKS: { key: string; label: L }[] = [
  { key: 'index', label: { en: 'Home' } },
  { key: 'about', label: { en: 'About Us' } },
  { key: 'services', label: { en: 'Services' } },
  { key: 'features', label: { en: 'Features' } },
  { key: 'modules', label: { en: 'Modules' } },
  { key: 'terms', label: { en: 'Terms of Service' } },
  { key: 'privacy', label: { en: 'Privacy & Policy' } },
];

export const SOCIAL: { name: string; url: string; icon: BrandName }[] = [
  { name: 'Facebook', url: 'https://www.facebook.com/educoreme', icon: 'facebook' },
  { name: 'LinkedIn', url: 'https://www.linkedin.com/company/ieducore/', icon: 'linkedin' },
  { name: 'YouTube', url: 'https://www.youtube.com/@educoresystemstechnologies8012', icon: 'youtube' },
  { name: 'Instagram', url: 'https://www.instagram.com/educoresystemstechnologies', icon: 'instagram' },
];

export const CONTACT = {
  tel: '+971504051555',
  telLabel: '+971 50 405 1555',
  email: 'info@ieducore.com',
  whatsapp: 'https://wa.me/971504051555',
  map: 'https://www.google.com/maps/search/?api=1&query=Educore+Systems+and+Technologies+Dubai+Silicon+Oasis',
};
