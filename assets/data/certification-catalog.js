import { certifications } from './certifications.js';
export const ENABLE_OTHER_CREDENTIALS = false;
export const certificationCategories = ENABLE_OTHER_CREDENTIALS
  ? ["Certifications", "Achievements & Honors", "Leadership", "Pageants"]
  : ["Certifications"];

const catalog = [
  ...certifications.map((certificate, index) => ({ ...certificate, number: index + 1 })),
  {
    "id": "1",
    "image": "./assets/brand/logo.svg",
    "title": "Senior Counselor, Public Relations Auxiliary Counselor, College Student Council (first-ever in 2023–2024; continued through 2026–2027)",
    "issueDate": "Bicol University Polangui",
    "highlight": true,
    "category": "Leadership"
  },
  {
    "id": "2",
    "image": "./assets/brand/logo.svg",
    "title": "Public Information Officer, Techsystems Association",
    "issueDate": "2024–2027",
    "highlight": true,
    "category": "Leadership"
  },
  {
    "id": "3",
    "image": "./assets/brand/logo.svg",
    "title": "QA Tester and Documentation Officer, Techsystems Programming Committee",
    "issueDate": "2026–2027",
    "highlight": true,
    "category": "Leadership"
  },
  {
    "id": "4",
    "image": "./assets/brand/logo.svg",
    "title": "Youth President, Our Lady of the Holy Rosary Parish Commission on Youth",
    "issueDate": "Grade 11 · AY 2021–2022",
    "highlight": true,
    "category": "Leadership"
  },
  {
    "id": "5",
    "image": "./assets/brand/logo.svg",
    "title": "Youth Leader and Choir Leader, Barangay Pastoral Council, Busay, Ligao City",
    "issueDate": "Grades 10–11 · AY 2020–2022",
    "highlight": true,
    "category": "Leadership"
  },
  {
    "id": "6",
    "image": "./assets/brand/logo.svg",
    "title": "CEO of Eccentric Covers and research leader, ABM Business Enterprise subject",
    "issueDate": "Senior High School · AY 2021–2023",
    "highlight": true,
    "category": "Achievements & Honors"
  },
  {
    "id": "7",
    "image": "./assets/brand/logo.svg",
    "title": "Graduated with honors, Accountancy, Business, and Management",
    "issueDate": "AY 2022–2023",
    "highlight": true,
    "category": "Achievements & Honors"
  },
  {
    "id": "8",
    "image": "./assets/brand/logo.svg",
    "title": "1st Place, Business Enterprise Simulation (Non-Food Category)",
    "issueDate": "2022–2023",
    "highlight": true,
    "category": "Achievements & Honors"
  },
  {
    "id": "9",
    "image": "./assets/brand/logo.svg",
    "title": "Best Innovation in ABM Strand",
    "issueDate": "2022–2023",
    "highlight": true,
    "category": "Achievements & Honors"
  },
  {
    "id": "10",
    "image": "./assets/brand/logo.svg",
    "title": "Ms. Bicol University Polangui, 1st Runner Up",
    "issueDate": "2nd year · AY 2024–2025",
    "highlight": true,
    "category": "Pageants"
  },
  {
    "id": "11",
    "image": "./assets/brand/logo.svg",
    "title": "Ms. Bicol University Polangui, 2nd Runner Up",
    "issueDate": "3rd year · AY 2025–2026",
    "highlight": true,
    "category": "Pageants"
  },
  {
    "id": "12",
    "image": "./assets/brand/logo.svg",
    "title": "Miss West Coast Albay 2025, 4th Runner Up",
    "issueDate": "",
    "highlight": true,
    "category": "Pageants"
  },
  {
    "id": "13",
    "image": "./assets/brand/logo.svg",
    "title": "Miss Puto Oas Festival 2024, 1st Runner Up",
    "issueDate": "",
    "highlight": true,
    "category": "Pageants"
  },
  {
    "id": "14",
    "image": "./assets/brand/logo.svg",
    "title": "President's Lister",
    "issuer": "Bicol University Polangui",
    "highlight": true,
    "category": "Achievements & Honors"
  },
  {
    "id": "22",
    "image": "./assets/brand/logo.svg",
    "title": "Ambassadress, National Service Training Program",
    "issueDate": "2023–2024",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "23",
    "image": "./assets/brand/logo.svg",
    "title": "Vice Chairman, Public Relations Committee, Representatives Assembly",
    "issueDate": "2023–2024",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "24",
    "image": "./assets/brand/logo.svg",
    "title": "Basic Life Support training",
    "issueDate": "2023–2024",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "25",
    "image": "./assets/brand/logo.svg",
    "title": "3rd year BSIT representative, Peer Counseling Organization",
    "issueDate": "2024–2026",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "26",
    "image": "./assets/brand/logo.svg",
    "title": "Public Relations Committee Head, Techsystems Association",
    "issueDate": "2024–2027",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "27",
    "image": "./assets/brand/logo.svg",
    "title": "Finance Officer, AKAP Youth, Busay, Ligao Chapter",
    "issueDate": "Grade 9 · AY 2019–2020",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "28",
    "image": "./assets/brand/logo.svg",
    "title": "Secretary, AKAP Youth, Busay, Ligao Chapter",
    "issueDate": "Grade 10 · AY 2020–2021",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "29",
    "image": "./assets/brand/logo.svg",
    "title": "Youth Choir member, Our Lady of the Holy Rosary Parish Commission on Youth",
    "issueDate": "Grades 8–12 · AY 2018–2023",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "30",
    "image": "./assets/brand/logo.svg",
    "title": "Class President, Daraga National High School",
    "issueDate": "Grade 7 · AY 2017–2018",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "31",
    "image": "./assets/brand/logo.svg",
    "title": "Class President, Balogo National High School",
    "issueDate": "Grade 9 · AY 2019–2020",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "32",
    "image": "./assets/brand/logo.svg",
    "title": "Class Monitor, Ligao National High School",
    "issueDate": "Grade 12 · AY 2022–2023",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "33",
    "image": "./assets/brand/logo.svg",
    "title": "Finance Officer, LNHS DOT Organization",
    "issueDate": "2022–2023",
    "highlight": false,
    "category": "Leadership"
  },
  {
    "id": "34",
    "image": "./assets/brand/logo.svg",
    "title": "2nd Place, Best Innovation in Academics",
    "issueDate": "2022–2023",
    "highlight": false,
    "category": "Achievements & Honors"
  },
  {
    "id": "35",
    "image": "./assets/brand/logo.svg",
    "title": "Face of the League 2025",
    "issueDate": "",
    "highlight": false,
    "category": "Pageants"
  },
  {
    "id": "36",
    "image": "./assets/brand/logo.svg",
    "title": "Mutya ng Pioduran 2025, Oas representative",
    "issueDate": "",
    "highlight": false,
    "category": "Pageants"
  },
  {
    "id": "37",
    "image": "./assets/brand/logo.svg",
    "title": "Mutya ng Tagpo 2025, Busay, Ligao representative",
    "issueDate": "",
    "highlight": false,
    "category": "Pageants"
  },
  {
    "id": "38",
    "image": "./assets/brand/logo.svg",
    "title": "Mx. BU Encanta, Bicol University Polangui representative",
    "issueDate": "",
    "highlight": false,
    "category": "Pageants"
  },
  {
    "id": "39",
    "image": "./assets/brand/logo.svg",
    "title": "Mr. and Ms. NSTP, Bicol University Polangui representative",
    "issueDate": "",
    "highlight": false,
    "category": "Pageants"
  },
  {
    "id": "40",
    "image": "./assets/brand/logo.svg",
    "title": "Miss Busay Basketball League 2022, 1st Runner Up",
    "issueDate": "",
    "highlight": false,
    "category": "Pageants"
  },
  {
    "id": "41",
    "image": "./assets/brand/logo.svg",
    "title": "Ms. BPI 2020",
    "issueDate": "",
    "highlight": false,
    "category": "Pageants"
  },
  {
    "id": "42",
    "image": "./assets/brand/logo.svg",
    "title": "Ms. Rampa Balogo 2019",
    "issueDate": "",
    "highlight": false,
    "category": "Pageants"
  },
  {
    "id": "43",
    "image": "./assets/brand/logo.svg",
    "title": "Miss Teen Balogo 2018, Top 5 finalist",
    "issueDate": "",
    "highlight": false,
    "category": "Pageants"
  },
  {
    "id": "44",
    "image": "./assets/brand/logo.svg",
    "title": "Ms. Youth Fluential, Balogo National High School representative",
    "issueDate": "",
    "highlight": false,
    "category": "Pageants"
  },
  {
    "id": "45",
    "image": "./assets/brand/logo.svg",
    "title": "Ms. BNHS Camp",
    "issueDate": "Grade 8 · AY 2018–2019",
    "highlight": false,
    "category": "Pageants"
  }
];

export const certificationCatalog = ENABLE_OTHER_CREDENTIALS ? catalog : catalog.filter(item => item.category === "Certifications");
