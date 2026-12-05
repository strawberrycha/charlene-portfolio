const media = './assets/images/projects/career-compass/';

function screenshot(label, stem, desktopAlt, mobileAlt) {
  const desktop = media + (stem ? stem + '-desktop' : 'desktop');
  const mobile = media + (stem ? stem + '-mobile' : 'mobile');
  return {
    label,
    type: /** @type {const} */ ('screenshot'),
    desktop: { src: desktop + '.webp', preview: desktop + '-preview.webp', previewWidth: 960, width: 2880, height: 1800, alt: desktopAlt },
    mobile: { src: mobile + '.webp', preview: mobile + '-preview.webp', previewWidth: 390, width: 780, height: 1688, alt: mobileAlt },
  };
}

export const careerCompassCaseStudy = {
  eyebrow: 'CAPSTONE · 2026',
  title: 'Career Compass',
  subtitle: 'Course recommendation decision support system',
  slides: [
    screenshot('Overview', '',
      'Career Compass homepage with an illustrated compass and the Begin Exploring button.',
      'Career Compass homepage on a phone, with the introductory text and Begin Exploring button stacked.'),
    screenshot("The Forest · Skills assessment", "assessment",
      'The first Forest skills statement asks about learning digital tools and solving problems with logic or code, with a 1–5 confidence scale.',
      'The first Forest skills statement on a phone, with a numbered confidence scale beneath the question.'),
    screenshot('Your Career Map · Ranked results', 'results',
      'Your Career Map shows course filters and ranks BS Information Technology first for the sample answers.',
      'Your Career Map on a phone shows course filters and the first ranked match for the sample answers.'),
    screenshot('Course details · BS Information Technology', 'course',
      'The BS Information Technology detail page shows an overview and navigation for study topics, schools, careers, and guidance.',
      'The BS Information Technology detail page on a phone shows the program title and course information tabs.'),
    screenshot('Journey Map · Mobile view', 'map',
      'The Journey Map presents routes to the Mountains, Forest, and Valley assessment sections.',
      'The Journey Map on a phone centers the Forest checkpoint, with journey progress and navigation controls above it.'),
  ],
  challenge: 'Choosing a college course can be difficult when students have many options and no clear way to compare them against their interests, skills, and academic strengths.',
  solution: 'Career Compass applies weighted rules to rank 85 courses. Students can browse their top matches, explore the full ranking, and download a PDF report.',
  howItWorks: [
    'Answer questions about your interests, skills, and academic background.',
    'Career Compass validates your answers and applies weighted scoring rules.',
    'Review your top five matches and explore the full ranking of 85 courses.',
    'Open a course for more detail or download your Explorer Report as a PDF.',
  ],
  role: "Project Leader · Scoring Algorithm Developer · Front-End Developer & UI Designer · Project Planner",
  context: 'BSIT Project · Capstone · Built during my BSIT studies (1st–4th year) · November 2026 at Bicol University Polangui with co-researcher Juno Alligah B. Romano.',
  architecture: 'Next.js on Vercel, with browser-side scoring, localStorage for progress, and no database.',
};
