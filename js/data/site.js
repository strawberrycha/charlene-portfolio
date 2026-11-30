export const site = Object.freeze({
  specialties: [
    'Data Analysis', 'Web Development', 'Presentation and Public Speaking',
    'Content Creation and Video Editing', 'Technical Documentation and Research',
    'Systems Analysis and Design', 'Cybersecurity (Aspiring)'
  ],
  roles: ['Student', 'Analyst', 'Developer', 'Creator', 'Speaker', 'Researcher', 'Cyber Enthusiast'],
  location: 'Albay, PH',
  email: 'your.email@example.com',
  linkedIn: null
});

const specialties = document.querySelector('.hero__specialties ul');
specialties?.replaceChildren(...site.specialties.map(text => {
  const item = document.createElement('li');
  item.textContent = text;
  return item;
}));