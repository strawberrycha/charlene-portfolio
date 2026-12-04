const media = './assets/images/projects/career-compass/';

export const careerCompassCaseStudy = {
  eyebrow: '01 · CAPSTONE · 2026',
  subtitle: 'Course recommendation decision support system',
  slides: [
    {
      label: 'Overview',
      src: media + 'desktop.webp',
      preview: media + 'desktop-preview.webp',
      width: 2880,
      height: 1800,
      alt: 'Career Compass desktop homepage with the Begin Exploring button and illustrated compass.',
      mobile: {
        src: media + 'mobile.webp',
        preview: media + 'mobile-preview.webp',
        width: 780,
        height: 1688,
        alt: 'Career Compass phone homepage with its stacked introduction and Begin Exploring button.',
      },
    },
    {
      label: 'Workflow',
      src: media + 'workflow.svg',
      smallScreenSrc: media + 'workflow-phone.svg',
      width: 900,
      height: 560,
      alt: 'Students answer the assessment, the app validates their responses and ranks 85 courses, then it shows the results and offers an optional PDF report.',
    },
    {
      label: 'System view',
      src: media + 'system.svg',
      smallScreenSrc: media + 'system-phone.svg',
      width: 900,
      height: 560,
      alt: 'Vercel hosts the Next.js and React interface. Browser-side scoring uses static course data, localStorage saves progress, and jsPDF exports the report.',
    },
  ],
  challenge: 'Choosing a college course can be difficult when students have many options and no clear way to compare them against their interests, skills, and academic strengths.',
  solution: 'Career Compass validates assessment answers and applies weighted rules to rank 85 courses. Students can browse their top matches, explore the full ranking, and download a PDF report.',
  evaluation: '30 teachers and guidance designates from 3 schools evaluated the system using ISO/IEC 25010. Students did not participate in the evaluation.',
  results: [
    { label: 'Overall weighted mean', value: '4.77' },
    { label: 'Reliability', value: '4.83' },
    { label: 'Functional Suitability', value: '4.77' },
    { label: 'Interaction Capability', value: '4.73' },
  ],
  role: 'Project leader. Created the scoring algorithm and UI and planned the project.',
  context: 'November 2026 capstone at Bicol University Polangui with co-researcher Juno Alligah B. Romano. Hosted on Vercel.',
};
