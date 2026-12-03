export const categories = [
  "Core Stack",
  "Frameworks & Libraries",
  "Tools & Deployment",
  "Exploring & Creative"
];

export const projects = {
  "Career Compass": {
    "summary": "Capstone decision-support system (BU Polangui, with my co-researcher); I was project leader, created the algorithm and UI.",
    "role": "Project Leader",
    "url": "https://careercompassbu.vercel.app/"
  },
  "Tidyberrie": {
    "summary": "Personal Android productivity app for tasks, schedules, budgets and routines."
  },
  "CLI E-Wallet": {
    "summary": "Console e-wallet with account management, transfers, history, OTP and MPIN security."
  },
  "SynTrack": {
    "summary": "Frontend prototype for BU Polangui College Student Council payments, merchandise orders and financial activities."
  },
  "LexoraED": {
    "summary": "Adaptive microlearning LMS for English education in rural public schools in Balogo, Oas, Albay."
  },
  "Inventory Management System": {
    "summary": "OOP console app for products, suppliers, stock levels, reports and logs."
  },
  "BlossomPOS": {
    "summary": "Web-based point-of-sale system."
  },
  "FastPOS": {
    "summary": "Web-based point-of-sale system."
  },
  "This portfolio": {
    "summary": "Plain HTML, CSS and JS."
  }
};

export const technologies = [
  {"id":"html","category":0,"name":"HTML","label":"Core Stack · Structure & Markup","description":"Page structure and semantic markup for my web projects and this portfolio.","projects":["SynTrack","LexoraED","BlossomPOS","FastPOS","This portfolio"]},
  {"id":"css","category":0,"name":"CSS","label":"Core Stack · Layout & Theming","description":"Responsive layouts, light/dark theming and visual styling.","projects":["SynTrack","LexoraED","BlossomPOS","FastPOS","This portfolio"]},
  {"id":"js","category":0,"name":"JavaScript","label":"Core Stack · Interactivity","description":"Interface logic and interactivity across my web apps and this portfolio.","projects":["BlossomPOS","FastPOS","SynTrack","LexoraED","This portfolio"]},
  {"id":"ts","category":0,"name":"TypeScript","label":"Core Stack · Type-Safe Mobile","description":"Built my personal Android productivity app for tasks, schedules, budgets and routines.","projects":["Tidyberrie"]},
  {"id":"csharp","category":0,"name":"C#","label":"Core Stack · Console & OOP","description":"Object-oriented console systems for accounts, transactions, inventory and learning content.","projects":["CLI E-Wallet","Inventory Management System","LexoraED"]},
  {"id":"next","category":1,"name":"Next.js","label":"Frameworks · Web App Framework","description":"Framework behind our capstone decision-support system that ranks 85 college courses.","projects":["Career Compass"]},
  {"id":"tailwind","category":1,"name":"Tailwind CSS","label":"Frameworks · Utility-First UI","description":"Styled the Career Compass interface.","projects":["Career Compass"]},
  {"id":"bootstrap","category":1,"name":"Bootstrap 5 & Icons","label":"Frameworks · Responsive UI","description":"Responsive layout and icons for the BU Polangui student council payments and orders prototype.","projects":["SynTrack"]},
  {"id":"gsap","category":1,"name":"GSAP & Lenis.js","label":"Frameworks · Motion & Smooth Scroll","description":"Animations and smooth scrolling in Career Compass.","projects":["Career Compass"]},
  {"id":"chart","category":1,"name":"Chart.js & jsPDF","label":"Frameworks · Charts & PDF","description":"Chart.js for financial activity charts in SynTrack; jsPDF for generating PDF output in Career Compass.","projects":["SynTrack","Career Compass"]},
  {"id":"git","category":2,"name":"Git · GitHub · Vercel","label":"Tools · Version Control & Hosting","description":"Version control on GitHub (github.com/strawberrycha) and deployment on Vercel.","projects":["Career Compass","This portfolio"]},
  {"id":"data","category":3,"name":"Data Analytics","label":"Exploring · Career Focus","description":"My chosen career path as a 4th-year BSIT student; Career Compass uses rule-based weighted scoring to rank courses from student data.","projects":["Career Compass"]},
  {"id":"security","category":3,"name":"Cybersecurity","label":"Exploring · Foundations","description":"Foundational knowledge; applied OTP and MPIN security in a console e-wallet.","projects":["CLI E-Wallet"]},
  {"id":"video","category":3,"name":"Video Editing","label":"Creative · Side Work","description":"I edit videos for income, such as movies and events, and sometimes cover events with photos.","projects":[]}
];
