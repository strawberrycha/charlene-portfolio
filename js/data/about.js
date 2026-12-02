import { credentials } from './credentials.js';

export const about = {
  photo: {
    alt: 'Charlene smiling in a pink off-shoulder top with a red lanyard, gesturing with an open hand.',
    captions: [
      ['Started in ABM', ', graduated with honors, then inspired by IT.'],
      ['QA tester and documentation officer', ' on our programming team in a school organization.'],
      ['Comfortable with basic laptop and device troubleshooting', ' and OS installation.'],
      ['Side hustle:', ' editing videos for income.'],
      ['Pageant stage experience since 2018', ', where my public speaking bloomed.'],
      ['PR officer and peer counselor:', ' I like working with people.']
    ]
  },
  id: {
    name: 'CHARLENE MAE T. ADILLE',
    program: 'BSIT · BICOL UNIVERSITY POLANGUI',
    year: 'CLASS OF 2027',
    alt: 'Charlene in her Bicol University uniform',
  },
  education: {
    range: '2011 — 2027',
    entries: [
      {
        level: 'College', school: 'Bicol University Polangui', years: '2023 – 2027',
        title: 'BS in Information Technology (4th Year)',
        details: [
          'Graduating July 2027, aiming for a career in data analytics.',
          'Senior Counselor (PR Auxiliary), College Student Council.',
          'Techsystems Association: PIO and PR Committee Head, QA Tester and Documentation Officer.'
        ]
      },
      {
        level: 'Senior High School', school: 'Ligao National High School', years: '2021 – 2023',
        title: 'ABM Strand (Grades 11–12)',
        details: [
          'Graduated with honors, batch 2022–2023.',
          '1st place, Business Enterprise Simulation (Non-Food), and Best Innovation in ABM Strand.',
          'Class Monitor in Grade 12; Finance Officer, LNHS DOT Organization.'
        ]
      },
      {
        level: 'Junior High School', school: 'Balogo National High School · Daraga National High School', years: '2017 – 2021',
        title: 'Junior High School (Grades 7–10)',
        details: [
          'Daraga National High School, Grade 7 (2017–2018).',
          'Balogo National High School, Grades 8–10 (2018–2021).',
          'Class President in Grades 7 and 9.'
        ]
      },
      {
        level: 'Elementary', school: "Em's Barrio Elementary School, Legazpi City", years: '2011 – 2017',
        title: 'Elementary', details: ['Completed elementary in 2017.']
      }
    ]
  },
  heading: '02 / About Me & Career Highlights',
  highlights: [
    { value: '4th Yr', title: 'BSIT Student', subtitle: 'Bicol University Polangui, graduating July 2027' },
    { value: 10, title: 'Projects & Contributions', subtitle: 'Web, mobile, console and full-stack builds' },
    { value: credentials.length, title: 'Certifications', subtitle: 'Data, Java, digital literacy and freelancing courses.' },
    { value: 3, title: 'Live Deployments', subtitle: 'Career Compass, Chaevia and this portfolio' }
  ]
};