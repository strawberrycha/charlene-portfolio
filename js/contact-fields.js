export const contactTopics = ['Internship / OJT', 'Project collaboration', 'Just saying hi', 'Other'];

export function contactSubject(project, topic) {
  return project ? 'Inquiry about ' + project : topic ? 'Portfolio inquiry · ' + topic : 'Portfolio inquiry';
}

export function validateContact(input) {
  const clean = key => typeof input?.[key] === 'string' ? input[key].trim() : '';
  const data = Object.fromEntries(['name', 'email', 'topic', 'message', 'website', 'project'].map(key => [key, clean(key)]));
  const errors = {};
  if (!data.name || data.name.length > 80 || /[\r\n]/.test(data.name)) errors.name = 'Enter your name, up to 80 characters.';
  if (data.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Enter a valid email address.';
  if (!data.message || data.message.length > 1000) errors.message = 'Enter a message, up to 1,000 characters.';
  if (data.topic && !contactTopics.includes(data.topic)) errors.topic = 'Choose one of the listed topics.';
  if (data.project.length > 120 || /[\r\n]/.test(data.project)) errors.project = 'Open the project again and retry your inquiry.';
  return { data, errors };
}
