import type { IconName } from '../../lib/icons';

export const about = {
  meta: { title: 'About · Educore', description: 'About Educore, a holistic, cloud-based school management system covering academic, administrative and financial operations.' },
  hero: { crumb: 'About', title: 'About Educore', accent: 'System', lead: 'Educore is a holistic system that serves the entire education system with a digitally empowered platform.', pills: ['SaaS', 'Cloud-based ERP', 'Multi-lingual', 'Localized'] },
  stats: [
    { value: 137, suffix: '+', label: 'Clients' },
    { value: 81337, suffix: '+', label: 'Students & parents' },
    { value: 6119, suffix: '+', label: 'Total staff' },
    { value: 5, suffix: '', label: 'Cities, global presence' },
  ],
  what: {
    title: 'What We Do',
    sub: 'A holistic and coherent system for education that covers all the operations of an educational establishment, academic, administrative or financial.',
    items: [
      { icon: 'layers' as IconName, title: 'Full workflow coverage', text: 'We cover the full workflow of your processes: School CRM & Admissions, School Management, Learning Management (LMS), HRM and ERP.' },
      { icon: 'cloud' as IconName, title: 'Software as a Service', text: 'Educore is served on SaaS, always up to date, always available.' },
      { icon: 'spark' as IconName, title: 'Fast, accurate data', text: 'Quick, accurate allocation and maintenance of student and enquiry information boosts administration capability.' },
      { icon: 'chat' as IconName, title: 'Engaging communication', text: 'An effective communication app that lifts the engagement of parents and students.' },
      { icon: 'calendar' as IconName, title: 'One platform', text: 'Digitally plan, manage and monitor daily activities on a single platform.' },
      { icon: 'puzzle' as IconName, title: 'Integrates with what you use', text: 'Educore integrates with 3rd-party systems chosen by schools, payment gateways, people access control, bus tracking and more.' },
    ],
  },
  mission: {
    title: 'Our Mission',
    desc: 'Our mission is to make educational administration straightforward and effective. We empower schools with a comprehensive, cloud-based ERP designed to manage every aspect of school life, from academic tracking to administrative functions.',
    checks: ['Automates daily tasks', 'Enhances enrollment processes', 'Provides insightful analytics', 'Frees educators to focus on nurturing students'],
    badges: [{ icon: 'target' as IconName, text: 'Mission-driven' }, { icon: 'trend' as IconName, text: 'Always improving' }],
  },
  vision: {
    title: 'Our Vision',
    text: 'We aim to be the top choice for school management systems globally, setting a new standard in educational technology. Our vision is a vibrant ecosystem where schools thrive on advanced, intuitive tools, and by continuously advancing our solutions, we strive to lead the evolution of education management in a rapidly changing world.',
  },
  usps: {
    title: 'Our USP’s',
    items: [
      { icon: 'layers' as IconName, title: 'All-in-one holistic system', text: 'Every operation of an educational establishment, covered end to end.' },
      { icon: 'puzzle' as IconName, title: 'Highly adaptable & modular', text: 'Start with what you need and switch on more modules as you grow.' },
      { icon: 'shield' as IconName, title: 'Localized for local authorities', text: 'Configured to comply with the laws and regulations where you operate.' },
      { icon: 'lang' as IconName, title: 'Multi-lingual', text: 'Serve families and staff in the languages they speak.' },
      { icon: 'headset' as IconName, title: 'Professional first-line support', text: 'A distinguished team that understands schools and childcare.' },
      { icon: 'award' as IconName, title: 'Certified quality & security', text: 'ISO 9001:2015 and ISO 27001:2022 certified.' },
    ],
  },
};

export type AboutCopy = typeof about;
