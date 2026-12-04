import { careerCompassCaseStudy } from './career-compass-case-study.js';

const web = 'Web Apps';
const system = 'Systems & Console';
const mobile = 'Mobile & Personal';
const placeholder = './assets/brand/logo.svg';

export const projects = [
  ['career-compass', 'Career Compass', web, 'Capstone decision-support system for BU Polangui, built with my co-researcher. I led the project and created the algorithm, UI, and plan. Rule-based weighted scoring ranks 85 courses. Hosted on Vercel, with no login or database.', ['Next.js 16', 'React 19', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'GSAP', 'jsPDF'], 'Project Leader', 'https://careercompassbu.vercel.app/'],
  ['tidyberrie', 'Tidyberrie', mobile, 'Personal Android productivity app for tasks, schedules, budgets, daily routines, reminders, calendar views, and progress tracking.', ['TypeScript']],
  ['cli-e-wallet', 'CLI E-Wallet', system, 'Console e-wallet with account management, cash transactions, transfers, history, OTP, and MPIN security.', ['C#']],
  ['syntrack', 'SynTrack', web, 'Frontend prototype for BU Polangui College Student Council payments, merchandise orders, user accounts, and financial activities.', ['HTML', 'CSS', 'JavaScript', 'Bootstrap 5', 'Bootstrap Icons', 'Chart.js']],
  ['lexoraed', 'LexoraED', web, 'Adaptive microlearning LMS for English education in rural public schools in Balogo, Oas, Albay.', ['C#', 'HTML', 'CSS', 'JavaScript']],
  ['inventory', 'Inventory Management System', system, 'OOP console app for products, categories, suppliers, stock, reports, and transaction logs, with low-stock monitoring, inventory valuation, input validation, and a color-coded console.', ['C#']],
  ['blossompos', 'BlossomPOS', web, 'Web-based point-of-sale system for sales transactions and store operations.', ['JavaScript', 'CSS', 'HTML']],
  ['fastpos', 'FastPOS', web, 'Web-based point-of-sale system for sales transactions and store operations.', ['JavaScript', 'CSS', 'HTML']],
  ['pawfectmatch', 'PawfectMatch', web, 'Full-stack web pet matchmaking system.', []],
  ['portfolio', 'StrawberryCha Portfolio', web, 'Personal portfolio built in plain HTML, CSS, and JavaScript with a WCAG 2.2 AA target.', ['HTML', 'CSS', 'JavaScript'], undefined, 'https://strawberrycha.vercel.app/'],
].map(([id, name, category, description, techStack, role, liveUrl], index) => ({
  id, name, category, description, techStack, role, liveUrl,
  number: String(index + 1).padStart(2, '0'),
  problemSolved: description,
  col1Image1: placeholder,
  ...(id === 'career-compass' && {
    caseStudy: careerCompassCaseStudy,
    col1Image1: careerCompassCaseStudy.slides[0].desktop.preview,
  }),
}));
