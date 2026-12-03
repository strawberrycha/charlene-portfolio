export const galleryFilters = ['All', 'Photos', 'Pageants', 'Video Work'];

export const gallery = [
  { title: 'Charlene in pink', category: 'Photos', image: './assets/images/cha-pink-original.jpg', description: 'A portrait in a pink outfit outdoors.' },
  { title: 'Charlene at an event', category: 'Photos', image: './assets/images/cha-2.png', description: 'A photo of Charlene holding her event notes.' },
  { title: 'BU Polangui recognition', category: 'Photos', image: './assets/images/cha-uniform-original.jpg', description: 'Charlene in her university uniform at the recognition event.' },
  { title: 'Pageant photos · Placeholder', category: 'Pageants', description: 'Photos from pageant stages since 2018 will be added here.' },
  { title: 'Event photography · Placeholder', category: 'Photos', description: 'Event photography samples will be added here.' },
  { title: 'Movie edits · Placeholder', category: 'Video Work', description: 'Movie edit samples will be added here.' },
  { title: 'Event video edits · Placeholder', category: 'Video Work', description: 'Event video samples will be added here.' },
].map((item, index) => ({ ...item, id: index + 1, image: item.image ?? './assets/brand/logo.svg' }));
