import type { IconName } from '../../lib/icons';

export const mobileApp = {
  meta: { title: 'Mobile App · Educore', description: 'The Educore mobile family: EducoreParent, EducoreTeacher, EducoreHealth, EducoreForms, EducoreTeam, EducoreStudent, EducoreAttendance and EducoreAppraisal.' },
  hero: { crumb: 'Mobile App', title: 'About Educore', accent: 'App', lead: 'Educore is a holistic system that serves the entire education system with a digitally empowered platform.' },
  family: { title: 'Exclusive Mobile Family', sub: 'Eight apps for parents, teachers, students, staff and school receptions.' },
  usps: {
    title: 'USP’s',
    items: [
      { icon: 'layers' as IconName, title: 'All-in-one Holistic System', text: 'Every operation of an educational establishment, covered end to end.' },
      { icon: 'puzzle' as IconName, title: 'Highly adaptable', text: 'Configured to the way your institution works.' },
      { icon: 'shield' as IconName, title: 'Localized', text: 'As per the laws of local authorities.' },
      { icon: 'lang' as IconName, title: 'Multi-lingual', text: 'Serve families and staff in the languages they speak.' },
      { icon: 'headset' as IconName, title: 'Distinguished Professional First-line Support', text: 'A team that understands schools and childcare.' },
      { icon: 'grid' as IconName, title: 'Modular System', text: 'Start with what you need and add more as you grow.' },
    ],
  },
};
export type MobileAppCopy = typeof mobileApp;
