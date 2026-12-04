import { projects } from './projects.js';

export const categories = ['Core stack', 'Frameworks & libraries', 'Tools', 'Deployment'];

// Board order. Bootstrap and Bootstrap Icons share the Bootstrap key.
const stack = [
  ['js','JavaScript (ES6+)',0,'Front-End','JS','Adds logic and interactivity to web pages.','https://tc39.es/ecma262/',['JavaScript']],
  ['ts','TypeScript',0,'Front-End','TS','Adds static types to JavaScript.','https://www.typescriptlang.org/'],
  ['html','HTML5',0,'Front-End','HTML','Provides semantic structure for web pages.','https://html.spec.whatwg.org/',['HTML']],
  ['css','CSS3',0,'Front-End','CSS','Controls layout, typography, and responsive styling.','https://www.w3.org/Style/CSS/',['CSS']],
  ['react','React (18 & 19)',1,'Front-End','R','Builds interfaces from reusable components.','https://react.dev/'],
  ['next','Next.js 15',1,'Front-End','N','React framework for routing and rendering web applications.','https://nextjs.org/docs/15',['Next.js']],
  ['tailwind','Tailwind CSS',1,'Front-End','TW','Styles interfaces with composable utility classes.','https://tailwindcss.com/'],
  ['bootstrap','Bootstrap 5 and Bootstrap Icons',1,'Front-End','B','Provides responsive components and an accompanying icon library.','https://getbootstrap.com/docs/5.3/',['Bootstrap 5','Bootstrap Icons']],
  ['node','Node.js',0,'Back-End & Databases','NODE','Runs JavaScript outside the browser.','https://nodejs.org/'],
  ['express','Express',1,'Back-End & Databases','EX','Handles HTTP routing and middleware for Node.js.','https://expressjs.com/'],
  ['php','PHP',0,'Back-End & Databases','PHP','Processes requests and renders content on the server.','https://www.php.net/'],
  ['postgres','PostgreSQL',0,'Back-End & Databases','PG','Open-source relational database with an extensible SQL engine.','https://www.postgresql.org/'],
  ['mysql','MySQL',0,'Back-End & Databases','MY','Relational database for storing and querying structured data.','https://www.mysql.com/'],
  ['oracle','Oracle DB',0,'Back-End & Databases','ORA','Relational database platform for managing structured data.','https://www.oracle.com/database/'],
  ['python','Python 3.12',0,'Languages','PY','General-purpose language for scripting and data analysis.','https://docs.python.org/3.12/'],
  ['java','Java (Swing GUI)',0,'Languages','JAVA','Uses Swing to build desktop interfaces in Java.','https://docs.oracle.com/javase/tutorial/uiswing/'],
  ['csharp','C#',0,'Languages','C#','Object-oriented language for the .NET platform.','https://learn.microsoft.com/dotnet/csharp/'],
  ['figma','Figma',2,'Design & Creative','FIG','Collaborative interface design and prototyping.','https://www.figma.com/'],
  ['canva','Canva',2,'Design & Creative','CV','Creates visual materials and presentations.','https://www.canva.com/'],
  ['capcut','CapCut',2,'Design & Creative','CC','Edits video with cuts, captions, audio, and effects.','https://www.capcut.com/'],
  ['git','Git',2,'Tools & Deployment','GIT','Tracks source changes and manages branches.','https://git-scm.com/'],
  ['github','GitHub',2,'Tools & Deployment','GH','Hosts Git repositories and supports collaboration.','https://github.com/'],
  ['vercel','Vercel',3,'Tools & Deployment','V','Builds and deploys web projects.','https://vercel.com/'],
  ['excel','Microsoft Excel',2,'Data & Analytics','XL','Analyzes data with formulas, tables, and charts.','https://www.microsoft.com/microsoft-365/excel'],
  ['word','Microsoft Word',2,'Security & Documentation','W','Writes and formats reports and other documents.','https://www.microsoft.com/microsoft-365/word'],
  ['chart','Chart.js',1,'Data & Analytics','CH','Builds interactive charts in the browser.','https://www.chartjs.org/'],
  ['gsap','GSAP',1,'Front-End','GSAP','Creates timelines and animations for web interfaces.','https://gsap.com/'],
  ['jspdf','jsPDF',1,'Data & Analytics','PDF','Generates PDF documents from JavaScript.','https://parallax.github.io/jsPDF/docs/'],
  ['lenis','Lenis.js',1,'Front-End','LN','Adds smooth scrolling to web layouts.','https://lenis.dev/'],
  ['data','Data Analytics',0,'Data & Analytics','DA','Analyzes data to identify patterns and support decisions.'],
  ['security','Cybersecurity',0,'Security & Documentation','SEC','Protects systems and data through controls like authentication.'],
];

// Associations already stated in the project descriptions or previous Tech Stack records.
const documented = {
  data: ['career-compass'],
  security: ['cli-e-wallet'],
  vercel: ['career-compass'],
};

export const technologies = stack.map(([id, name, category, label, mark, description, url, tags = [name]]) => ({
  id, name, category, label, mark, description, url,
  projects: projects.filter(project =>
    documented[id]?.includes(project.id) || project.techStack.some(tag => tags.includes(tag))
  ),
}));
