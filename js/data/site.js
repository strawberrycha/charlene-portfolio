export const site = Object.freeze({
  interests: [
    'Data Analysis', 'Web Development', 'Presentation and Public Speaking',
    'Content Creation and Video Editing', 'Technical Documentation and Research',
    'Systems Analysis and Design', 'Cybersecurity'
  ],
  roles: ['Data Analytics', 'Web Development', 'Content Creation', 'Video Editing', 'Cybersecurity'],
  email: 'charlenemaetiboradille@gmail.com',
  phone: { display: '+63 967 207 0201', tel: '+639672070201' },
  linkedIn: null,
  instagram: "https://www.instagram.com/itstrawberry_cha/"
});

const interests = typeof document === 'undefined' ? null : document.querySelector('.hero__interests ul');
interests?.replaceChildren(...site.interests.map(text => {
  const item = document.createElement('li');
  item.textContent = text;
  return item;
}));