export const certificates = {
  meta: { title: 'Certifications · Educore', description: 'Educore certifications and partnerships: ISO 9001:2015, ISO 27001:2022, Oracle Cloud Infrastructure, Oracle MySQL HeatWave and HIK Vision.' },
  hero: {
    crumb: 'Certifications', title: 'Certifications &', accent: 'Partnerships',
    lead: 'Discover how Educore\'s industry certifications and strategic partnerships ensure quality, security, and innovation in our educational technology solutions.',
    pills: ['ISO 9001:2015', 'ISO 27001:2022', 'Oracle OCI', 'MySQL HeatWave', 'HIK Vision'],
  },
  tabs: ['Industry Certifications', 'Strategic Partnerships'],
  industry: {
    title: 'Industry Certifications', sub: 'Our commitment to quality and security is backed by internationally recognized certifications.',
    items: [
      { img: 'page-certificate1.png', title: 'ISO 27001:2022 Information Security Management System (ISMS)', text: 'Confirms Educore\'s commitment to protecting sensitive data and managing information security risks.', tags: ['Information Security', 'Data Protection', 'Risk Management'] },
      { img: 'page-certificate2.png', title: 'ISO 9001:2015 Quality Management System', text: 'Demonstrates our ability to consistently provide products and services that meet customer and regulatory requirements.', tags: ['Quality Management', 'Customer Satisfaction', 'Process Improvement'] },
    ],
  },
  partners: {
    title: 'Technology Partnerships', sub: 'We collaborate with industry leaders to provide innovative, reliable and secure solutions for educational institutions.',
    items: [
      { img: 'page-certificate-3.png', title: 'Oracle Cloud Infrastructure', role: 'Cloud Infrastructure Partner', text: 'Our partnership with Oracle Cloud Infrastructure enables Educore to deliver enterprise-grade cloud computing with unmatched performance, security and cost savings.', checks: ['High-performance cloud infrastructure', 'Enhanced security and compliance', 'Scalable resources for institutions', 'Cost-effective cloud solutions'] },
      { img: 'page-certificate-4.png', title: 'Oracle MySQL HeatWave', role: 'Database Technology Partner', text: 'Trusted partner for British Schools in the Middle East, powering Educore with enterprise-grade database performance and reliability.', checks: ['High-performance database engine', 'Enhanced security and compliance', 'Scales with your institution', 'Cost-effective operations'] },
      { img: 'page-certificate-5.png', title: 'HIK Vision Partnership', role: 'Security Technology Partner', text: 'Integrates advanced security technology with our education management system for comprehensive campus safety and monitoring.', checks: ['Integrated campus security management', 'Real-time monitoring and alerts', 'Seamless integration with attendance', 'Advanced access control'] },
    ],
  },
};
export type CertificatesCopy = typeof certificates;
