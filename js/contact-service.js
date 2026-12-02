import { profile } from './data/profile.js';

export const contactService = {
  async send(payload, signal) {
    const { email, formEndpoint } = profile.contact;
    const { name, email: sender, organization, topic, timeline, message } = payload;
    const body = ['From: ' + name + ' <' + sender + '>', organization && 'Organization: ' + organization,
      'Timeline: ' + timeline, '', message].filter(line => line !== false && line !== undefined).join('\n');
    if (!formEndpoint) {
      const href = 'mailto:' + email + '?subject=' + encodeURIComponent(topic) + '&body=' + encodeURIComponent(body);
      return { href, body };
    }
    const response = await fetch(formEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.any([signal, AbortSignal.timeout(10000)])
    });
    if (!response.ok) throw new Error('Contact endpoint rejected the request');
    return { body };
  }
};