import type { L } from '../i18n/lang';
import type { UIKey } from '../i18n/ui';
import type { IconName } from '../lib/icons';
import type { BrandName } from '../lib/brand-icons';

export interface NavChild { key: string; label: L; desc: L; icon: IconName }
export interface NavItem { key: string; label: L; match: string[]; children?: NavChild[] }

const SERVICE_KEYS = ['services', 'early-years', 'school', 'education-groups'];
const MODULE_KEYS = ['modules', 'mobile-app', 'modules-education', 'modules-operations', 'modules-hr', 'modules-erp', 'modules-communication', 'modules-wellbeing'];

export const NAV: NavItem[] = [
  { key: 'index', label: { en: 'Home', ar: 'الرئيسية' }, match: ['index'] },
  { key: 'about', label: { en: 'About', ar: 'من نحن' }, match: ['about'] },
  {
    key: 'services', label: { en: 'Services', ar: 'الخدمات' }, match: SERVICE_KEYS, children: [
      { key: 'early-years', label: { en: 'Early Years', ar: 'الطفولة المبكرة' }, desc: { en: 'Curriculum compass for nurseries & ECE', ar: 'بوصلة المناهج للحضانات ومراكز الطفولة المبكرة' }, icon: 'baby' },
      { key: 'school', label: { en: 'School', ar: 'المدرسة' }, desc: { en: 'All-in-one school management system', ar: 'نظام متكامل لإدارة المدارس' }, icon: 'school' },
      { key: 'education-groups', label: { en: 'Education Institution', ar: 'المؤسسات التعليمية' }, desc: { en: 'Multi-school control for groups', ar: 'إدارة مدارس متعددة للمجموعات التعليمية' }, icon: 'building' },
    ],
  },
  { key: 'features', label: { en: 'Features', ar: 'المزايا' }, match: ['features'] },
  {
    key: 'modules', label: { en: 'Modules', ar: 'الوحدات' }, match: MODULE_KEYS, children: [
      { key: 'modules-education', label: { en: 'Education', ar: 'التعليم' }, desc: { en: 'LMS, Early Years, IB, Attendance, Appointment, Analysis, Library, Digital Library, Timetable, ECA', ar: 'LMS، الطفولة المبكرة، IB، الحضور، المواعيد، التحليل، المكتبة، المكتبة الرقمية، الجدول الدراسي، الأنشطة اللاصفية' }, icon: 'book' },
      { key: 'modules-operations', label: { en: 'Operations', ar: 'العمليات' }, desc: { en: 'SIS, CRM, Admission, Workflow, Transport, Dismissal, Menu, Withdrawal, Report Center', ar: 'SIS، CRM، القبول، سير العمل، النقل، الانصراف، قائمة الطعام، الانسحاب، مركز التقارير' }, icon: 'gear' },
      { key: 'modules-hr', label: { en: 'HR', ar: 'الموارد البشرية' }, desc: { en: 'HRM, Recruitment, Payroll, Evaluation, AdminEvaluation, Teams', ar: 'HRM، التوظيف، الرواتب، التقييم، تقييم الإدارة، فرق العمل' }, icon: 'team' },
      { key: 'modules-erp', label: { en: 'ERP', ar: 'تخطيط موارد المؤسسة' }, desc: { en: 'Billing, Finance, Assets, Inventory, Payments, Budgets, Marketplace, External Operations', ar: 'الفوترة، المالية، الأصول، المخزون، المدفوعات، الميزانيات، المتجر، العمليات الخارجية' }, icon: 'db' },
      { key: 'modules-communication', label: { en: 'Communication', ar: 'التواصل' }, desc: { en: 'Communicator, Alumni, Chat Monitor, EducoreParent, EducoreTeacher', ar: 'منصة التواصل، الخريجون، مراقبة المحادثات، EducoreParent، EducoreTeacher' }, icon: 'chat' },
      { key: 'modules-wellbeing', label: { en: 'Well-being', ar: 'الرفاه' }, desc: { en: 'Health, SEN, Concerns, SEP', ar: 'الصحة، الاحتياجات الخاصة SEN، الملاحظات والشكاوى، SEP' }, icon: 'pulse' },
    ],
  },
  { key: 'certificates', label: { en: 'Certifications', ar: 'الشهادات' }, match: ['certificates'] },
  { key: 'contact-us', label: { en: 'Contact', ar: 'تواصل معنا' }, match: ['contact-us'] },
];

export const SIGN_IN: { url: string; icon: IconName; label: UIKey; sub: UIKey }[] = [
  { url: 'https://academic.educore.io/', icon: 'school', label: 'schoolSignIn', sub: 'schoolSignInSub' },
  { url: 'https://parent.educore.io/', icon: 'users', label: 'parentSignIn', sub: 'parentSignInSub' },
];

export const FOOTER_LINKS: { key: string; label: L }[] = [
  { key: 'index', label: { en: 'Home', ar: 'الرئيسية' } },
  { key: 'about', label: { en: 'About Us', ar: 'من نحن' } },
  { key: 'services', label: { en: 'Services', ar: 'الخدمات' } },
  { key: 'features', label: { en: 'Features', ar: 'المزايا' } },
  { key: 'modules', label: { en: 'Modules', ar: 'الوحدات' } },
  { key: 'terms', label: { en: 'Terms of Service', ar: 'شروط الخدمة' } },
  { key: 'privacy', label: { en: 'Privacy & Policy', ar: 'سياسة الخصوصية' } },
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
