export const site = Object.freeze({
  interests: [
    'Data Analysis', 'Web Development', 'Presentation and Public Speaking',
    'Content Creation and Video Editing', 'Technical Documentation and Research',
    'Systems Analysis and Design', 'Cybersecurity'
  ],
  roles: ['Data', 'Web', 'Video', 'Systems', 'Security', 'Research', 'Speaking'],
  location: 'Albay, PH',
  email: 'charlenemaetiboradille@gmail.com',
  linkedIn: null
});

const interests = document.querySelector('.hero__interests ul');
interests?.replaceChildren(...site.interests.map(text => {
  const item = document.createElement('li');
  item.textContent = text;
  return item;
}));