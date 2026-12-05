import { technologies } from '../../assets/data/tech-stack.js';
import { certificationCatalog } from '../../assets/data/certification-catalog.js';

export const about = {
  intro: [
    "Senior IT Student ",
    "exploring the IT Field.",
    "I'm a fourth-year BSIT student with a growing interest in data analytics. I have an experience in full-stack web development and exploring application development during my free time. I also have foundational knowledge of cybersecurity. Coming from an ABM background, where I graduated with honors, I developed an appreciation for both business and technology. Beyond technical skills, I've held leadership roles in various student organizations, strengthening my communication, teamwork, and organizational skills. I enjoy working with people, learning new technologies, and taking on new challenges."
  ],
  blocks: [
    [
      "Highlights",
      "A snapshot of my studies, projects and training."
    ],
    [
      "A little more about me",
      "The experiences behind what I do."
    ],
    [
      "How I work",
      "The habits I bring to my work."
    ],
    [
      "Education",
      "The schools and programs that shaped my path."
    ]
  ],
  traits: [
    [
      "Organized",
      "I like everything organized. It gives me peace of mind."
    ],
    [
      "Full effort",
      "Whatever I handle, I give it my best."
    ],
    [
      "Hardworking",
      "I keep going until the work is done properly."
    ],
    [
      "Good with people",
      "Years of leading and working in groups taught me this."
    ]
  ],
  gaming: "Off duty: one of my hobbies is playing online games. I love Valorant, and I've also played Mobile Legends, CODM, Roblox, Minecraft and other games.",
  motto: 'Keep it in order, give it my all.',
  photo: {
    alt: 'Charlene smiling in a pink off-shoulder top with a red lanyard, gesturing with an open hand.',
    captions: [
      ["Started in ABM"," and graduated with honors. IT inspired me, so that's the course I took."],
      ["Side hustle: tech support."," Basic laptop and device troubleshooting and OS installation for extra income."],
      ["QA tester and documentation officer"," on our programming team in an ITIS school organization."],
      ["Side hustle: video and photo."," I edit videos for income, like movies and events, and sometimes I cover events with photos too."],
      ["On the pageant stage since 2018."," It's where my public speaking bloomed, and it earned me some income too."],
      ["Leader in many organizations."," PR officer and peer counselor, because I like working with people."]
    ]
  },
  id: {
    name: 'CHARLENE MAE T. ADILLE',
    program: 'BICOL UNIVERSITY POLANGUI',
    year: '4TH YEAR BSIT',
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
          'Techsystems Association: PIO, PR Committee Head, QA Tester and Documentation Officer, Programming Committee',
          "President's Lister"
        ]
      },
      {
        level: 'Senior High School', school: 'Ligao National High School', years: '2021 – 2023',
        title: 'ABM Strand (Grades 11 to 12)',
        details: [
          'Graduated with honors, batch 2022–2023.',
          '1st place, Business Enterprise Simulation (Non-Food), and Best Innovation in ABM Strand.',
          'Class Monitor in Grade 12; Finance Officer, LNHS DOT Organization.'
        ]
      },
      {
        level: 'Junior High School', school: 'Balogo National High School · Daraga National High School', years: '2017 – 2021',
        title: 'Junior High School (Grades 7 to 10)',
        details: [
          'Daraga National High School, Grade 7 (2017–2018).',
          'Balogo National High School, Grades 8 to 10 (2018–2021).',
          'Class President in Grades 7 and 9.'
        ]
      },
      {
        level: 'Elementary', school: "Em's Barrio Elementary School, Legazpi City", years: '2011 – 2017',
        title: 'Elementary', details: ["Graduated at Em's Barrio Elementary School, batch 2017.", 'Girl Scout participant.', 'Very active student who loved to play.']
      }
    ]
  },
  heading: '01 / About Me & Career Highlights',
  highlights: [
    { value: '4th Yr', title: 'BSIT Student', subtitle: 'Bicol University Polangui, graduating July 2027.' },
    { value: technologies.length, title: 'Technologies', subtitle: 'Languages and tools I work with.' },
    { value: 10, title: 'Projects & Contributions', subtitle: 'Including Career Compass, our capstone.' },
    { value: certificationCatalog.filter(item => item.category === "Certifications").length, title: 'Certifications', subtitle: 'Data, Java, digital literacy and freelancing courses.' }
  ]
};
