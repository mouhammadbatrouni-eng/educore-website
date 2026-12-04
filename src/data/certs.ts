import type { L } from '../i18n/lang';

export interface Cert { img: string; title: string; sub: L }

export const CERTS: Cert[] = [
  { img: 'certificate1.png', title: 'ISO 9001:2015', sub: { en: 'Quality management', ar: 'إدارة الجودة' } },
  { img: 'certificate2.png', title: 'ISO 27001:2022', sub: { en: 'Information security', ar: 'أمن المعلومات' } },
  { img: 'certificate3.png', title: 'Oracle Cloud', sub: { en: 'OCI partner', ar: 'شريك OCI' } },
  { img: 'certificate4.png', title: 'MySQL HeatWave', sub: { en: 'Official partner', ar: 'شريك رسمي' } },
  { img: 'certificate5.png', title: 'HIK Vision', sub: { en: 'Security solutions', ar: 'حلول أمنية' } },
];
