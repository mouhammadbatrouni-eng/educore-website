import type { L } from '../i18n/lang';

export interface Video { yt: string; title: L; duration: string }

/** Educore's own YouTube videos (thumbnails saved as src/assets/img/yt-<id>.jpg). */
export const VIDEOS = {
  home: { yt: '5IMLWCYQXzY', title: { en: "Advance Your School Management with Educore's 360° Holistic System" }, duration: '1:23' },
  montessori: { yt: 'niKLfuWlclY', title: { en: "Empower Young Minds with Educore's Montessori Curriculum" }, duration: '1:08' },
  lms: { yt: '9FjHfAEq3-c', title: { en: 'Smart Assessment Solutions with Educore' }, duration: '2:14' },
  ey: { yt: 'Wrn8m0IKcmA', title: { en: 'Educore Observation Module Helps ECE Centers Meet Regulatory Compliance' }, duration: '1:17' },
  attendance: { yt: 'WIhpYhLL-N4', title: { en: "Transform Your School's Attendance Management with Educore" }, duration: '0:52' },
  analysis: { yt: 'B1oxD5FP8V0', title: { en: 'Academic Analytics in Educore' }, duration: '1:25' },
  crm: { yt: 'iZXNZlNv6Fs', title: { en: "Revamp Your School's Registration Process with EducoreCRM" }, duration: '1:33' },
  admission: { yt: '_gOgjRaV-C8', title: { en: 'Increase Admissions with the Educore Registration Workflow' }, duration: '1:53' },
  payments: { yt: 'wTkPcW77qng', title: { en: 'A New Era of School Payments with Educore' }, duration: '1:43' },
  communicator: { yt: 'fDWs-0I8bU0', title: { en: 'Seamless School Communication with the Educore Communication Console' }, duration: '2:18' },
  parent: { yt: 'kcSSWLqaJ3k', title: { en: 'Re-Enrollment Made Easy with EducoreParent' }, duration: '0:44' },
  teacher: { yt: 'rIlO68ynWSs', title: { en: 'Observations with the EducoreTeacher App' }, duration: '1:34' },
  health: { yt: 'L1hv5zz8iuQ', title: { en: "Educore's Health Feature" }, duration: '1:45' },
} satisfies Record<string, Video>;

export type VideoKey = keyof typeof VIDEOS;
