import type { L } from '../i18n/lang';
import type { IconName } from '../lib/icons';

export interface Area { key: string; name: L; color: string; icon: IconName; img: string; lead: L; modules: string[] }

/** The six module areas. Module names are product names and are not translated. */
export const AREAS: Area[] = [
  { key: 'education', name: { en: 'Education' }, color: '#00A9E6', icon: 'book', img: 'academic-module.png',
    lead: { en: 'Everything teachers and academic leaders use every day: learning, early years, attendance, appointments, results, library, timetables and extracurricular activities.' },
    modules: ['EducoreLMS', 'EducoreEY', 'EducoreIB', 'EducoreAttendance', 'EducoreAppointment', 'EducoreAnalysis', 'EducoreLibrary', 'EducoreDigitalLibrary', 'EducoreTimetable', 'EducoreECA'] },
  { key: 'operations', name: { en: 'Operations' }, color: '#6A3FD0', icon: 'gear', img: 'school-operations.png',
    lead: { en: 'The daily running of the school: student records, enquiries and admissions, approvals, transport, dismissal, menus, withdrawals and reports.' },
    modules: ['EducoreSIS', 'EducoreCRM', 'EducoreAdmission', 'EducoreWorkflow', 'EducoreTransport', 'EducoreDismissal', 'EducoreMenu', 'EducoreWithdrawal', 'EducoreReportCenter'] },
  { key: 'hr', name: { en: 'HR' }, color: '#B43BEF', icon: 'team', img: 'HRM-module.png',
    lead: { en: 'Your staff from hiring to payroll: records, recruitment, payroll, evaluation and the staff team app.' },
    modules: ['EducoreHRM', 'EducoreRecruitment', 'EducorePayroll', 'EducoreEvaluation', 'EducoreAdminEvaluation', 'EducoreTeams'] },
  { key: 'erp', name: { en: 'ERP' }, color: '#E0249A', icon: 'db', img: 'educore-finance-module.png',
    lead: { en: 'The school’s resources and money: billing with ZATCA e-invoicing, accounts, assets, inventory, payments, budgets, the school marketplace and external sales.' },
    modules: ['EducoreBilling', 'EducoreFinance', 'EducoreAssets', 'EducoreInventory', 'EducorePayments', 'EducoreBudgets', 'EducoreMarketplace', 'EducoreExternalOperations'] },
  { key: 'communication', name: { en: 'Communication' }, color: '#00A9E6', icon: 'chat', img: 'module-EducoreCommunicator.png',
    lead: { en: 'Keeping your community connected: announcements and updates, alumni, chat oversight, and the parent and teacher apps.' },
    modules: ['EducoreCommunicator', 'EducoreAlumni', 'EducoreChatMonitor', 'EducoreParent', 'EducoreTeacher'] },
  { key: 'wellbeing', name: { en: 'Well-being' }, color: '#5DAE3B', icon: 'pulse', img: 'feature-3.png',
    lead: { en: 'Caring for every student: health, special educational needs, concerns and positive behaviour.' },
    modules: ['EducoreHealth', 'EducoreSEN', 'EducoreConcerns', 'EducoreSEP'] },
];

export const areaHref = (a: Area) => `modules-${a.key}`;
