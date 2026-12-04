export const modules = {
  meta: { title: 'Modules · Educore', description: 'Educore modules in six areas: Education, Operations, HR, ERP, Communication and Well-being.' },
  hero: { crumb: 'Modules', title: 'Educore', accent: 'Modules', lead: 'Six functional areas, with each module grouped by its main purpose. Choose an area to see what it includes.' },
  explore: 'Explore',
  ai: { title: 'EducoreAI', text: 'Top up your Educore with AI tokens and use AI across every area.', checks: ['Generate activities', 'Generate lesson plans', 'Enhance your communication and posts', 'Enable translation for parents', 'Use AI for your admissions and CRM'] },
  optional: {
    title: 'Optional Services', sub: 'Available on request for schools that need them.',
    items: [
      { title: 'Private Server', text: 'Your own private ecosystem on Oracle Cloud Infrastructure (OCI), with server maintenance and software updates.' },
      { title: 'School Website Integration', text: 'Connect your school website to Educore with a Contact Us form and an online Registration application.' },
      { title: 'School-Branded Parent App', text: 'EducoreParent built with your school logo and published on the App Store and Google Play.' },
    ],
  },
  area: {
    metaTitle: '{area} Modules · Educore',
    metaDescription: 'Educore {area} modules: {modules}.',
    listTitle: 'Modules in {area}',
    listSub: 'Each module below is part of the {area} area. Select one to jump to it.',
    moreTitle: 'More {area} modules',
    allTitle: '{area} modules',
  },
};
export type ModulesCopy = typeof modules;
