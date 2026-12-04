import type { IconName } from '../../lib/icons';

export const school = {
  meta: { title: 'School · Educore', description: 'Educore School: all-in-one school management with LMS, performance analytics, online assessment, timetable management and lesson planning.' },
  hero: { crumbs: ['Services', 'School'], title: 'Educore All-In-One', accent: 'School Management System', lead: 'An Absolute Solution for School Administration. Crafted to Perfection for Every Institution\'s Needs.' },
  streamline: {
    title: 'Streamline and Enhance Your School Operations with Educore',
    desc: 'Educore brings together advanced pedagogical modules and a versatile multi-curricular system, transforming school management and faculty practice into one seamless, centralized experience. Save time, cut costs and boost efficiency across your institution.',
    badges: [{ icon: 'clock' as IconName, text: 'Save time' }, { icon: 'trend' as IconName, text: 'Boost efficiency' }],
  },
  resources: { title: 'Explore Our Comprehensive Resources', sub: 'Foster administrative excellence with pedagogical flexibility and peer interaction on a thoughtfully designed platform.' },
  rows: [
    { img: 'learning-management-system.png', title: 'Learning Management System', desc: 'Supports synchronous and asynchronous learning with courses and content in various formats.', checks: ['Access all teacher-shared resources', 'Submit assignments online', 'Foolproof online exam systems', 'Analyze student performance with ease', 'Group discussions with teachers'] },
    { img: 'performance-analytics.png', title: 'Performance Analytics', desc: 'A robust multi-user tool that tracks and assesses progress at student and class levels, with grade management and observational recording.', checks: ['Implement and use statistical data', 'Record exam results for students and classes', 'Analyze demographic figures', 'Generate daily performance reports'] },
    { img: 'online-assessment.png', title: 'Online Assessment', desc: 'Multiple-choice, matching, fill-in-the-blank, true/false, descriptive and more, with a reusable question bank.', checks: ['Manage exam dates and times', 'Ensure curriculum coverage', 'Measure standards and competencies', 'Provide hints and feedback', 'Assign retakes for selected students'] },
    { img: 'timetable-mangement.png', title: 'Timetable Management', desc: 'Create detailed schedules for courses and instructors, automated and accessible through the Educore mobile app.', checks: ['Weekly subject planners for each class', 'Assign lessons to specific periods', 'Match instructors to each course', 'A clear weekday class routine'] },
    { img: 'lesson-planing.png', title: 'Lesson Planning', desc: 'Curriculum coordinators and teachers manage detailed lesson plans; principals monitor progress across every grade section.', checks: ['Set objectives and digital resources', 'Teaching resources and strategies', 'Learning differentiation', 'Evaluate lesson success', 'Highlight key questions and vocabulary'] },
  ],
};
export type SchoolCopy = typeof school;
