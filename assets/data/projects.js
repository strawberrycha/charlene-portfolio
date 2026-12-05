import { careerCompassCaseStudy } from './career-compass-case-study.js';
import { auditedProjects } from './audited-projects.js';

const careerCompass = {
  id: 'career-compass',
  name: 'Career Compass',
  category: 'Web Apps',
  description: 'Capstone decision-support system for BU Polangui, built with my co-researcher. I led the project and created the algorithm, UI, and plan. Rule-based weighted scoring ranks 85 courses. Hosted on Vercel, with no login or database.',
  techStack: ['Next.js 16', 'React 19', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'GSAP', 'jsPDF'],
  role: careerCompassCaseStudy.role,
  liveUrl: 'https://careercompassbu.vercel.app/',
  col1Image1: careerCompassCaseStudy.slides[0].desktop.preview,
  caseStudy: careerCompassCaseStudy,
};

export const projects = [careerCompass, ...auditedProjects].map((project, index) => ({
  col1Image1: './assets/brand/logo.svg',
  ...project,
  number: String(index + 1).padStart(2, '0'),
  problemSolved: project.description,
}));
