import { certificationCatalog } from '../../assets/data/certification-catalog.js';
import { projects } from '../../assets/data/projects.js';
import { about } from './about.js';

const college = about.education.entries[0];
const selectedProjects = ['career-compass', 'tidyberrie', 'pawfectmatch'];
const resumeCertificateOrder = ['digital-safety', 'digital-awareness', 'excel-dashboard', 'oracle-plsql',
  'generative-ai', 'ai-end-users', 'java-enterprise-training', 'freelancing-basics', 'spark-your-va-journey'];
const certificates = resumeCertificateOrder.flatMap(id => certificationCatalog.filter(item => item.id === 'cert-' + id));

export const resume = {
  name: 'Charlene Mae Tibor Adille',
  role: 'BSIT Student · Data Analytics and Web Development',
  school: college.school,
  github: '@strawberrycha',
  githubUrl: 'https://github.com/strawberrycha',
  pdfUrl: './assets/docs/Charlene-Mae-Adille-Resume.pdf',
  sections: [
    ['Professional Summary', [
      'Fourth-year BS Information Technology student focused on data analytics and web development. Led the Career Compass capstone and created its scoring algorithm and user interface.'
    ]],
    ['Education & Honors', [
      'BS Information Technology · Bicol University Polangui · 2023–2027, expected July 2027 · President’s Lister',
      'Accountancy, Business, and Management · Ligao National High School · Graduated with honors, batch 2022–2023'
    ]],
    ['Selected Projects', selectedProjects.map(id => {
      const project = projects.find(item => item.id === id);
      return project.name + ' · ' + project.description;
    })],
    ['Skills', ['Data analysis', 'Excel dashboards', 'Web development', 'Technical documentation', 'Quality assurance']],
    ['Certifications', certificates.map(item => item.issuer ? item.title + ' · ' + item.issuer : item.title)],
    ['Leadership', [
      'Senior Counselor, Public Relations Auxiliary · College Student Council',
      'Public Information Officer and PR Committee Head · Techsystems Association',
      'QA Tester and Documentation Officer · Techsystems Programming Committee'
    ]]
  ]
};
