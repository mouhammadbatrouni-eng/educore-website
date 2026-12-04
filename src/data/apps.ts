import type { L } from '../i18n/lang';
import type { IconName } from '../lib/icons';

export interface App { name: string; icon: IconName; desc: L; screen: string }

export const APPS: App[] = [
  { name: 'EducoreParent', icon: 'users', screen: 'feature-1.png', desc: { en: 'Instant access to everything about their child, daily reports, activities, notifications, fee payments and attendance.' } },
  { name: 'EducoreTeacher', icon: 'grad', screen: 'feature-2.png', desc: { en: 'Create and share assignments and schedules, record observations and run tailored online assessments.' } },
  { name: 'EducoreHealth', icon: 'heart', screen: 'feature-3.png', desc: { en: 'Connected to the Health Module: declaration forms and health logs for students, employees and visitors.' } },
  { name: 'EducoreForms', icon: 'form', screen: 'feature-4.png', desc: { en: 'Used by school receptions to capture visitor data for follow-up and tracking, and to power admissions.' } },
  { name: 'EducoreTeam', icon: 'team', screen: 'feature-5.png', desc: { en: 'Staff notifications linked to HR & Payroll, with documents and leave records always at hand.' } },
  { name: 'EducoreStudent', icon: 'book', screen: 'feature-6.png', desc: { en: 'Distance learning made easy: lesson plans, homework, curricula, sessional exams and performance.' } },
  { name: 'EducoreAttendance', icon: 'qr', screen: 'feature-7.png', desc: { en: 'Mark daily staff attendance by proximity card or QR code, linked directly to HR & Payroll.' } },
  { name: 'EducoreAppraisal', icon: 'award', screen: 'feature-8.png', desc: { en: 'Design appraisal questionnaires, set benchmarks, run periodic staff appraisals and generate reports.' } },
];
