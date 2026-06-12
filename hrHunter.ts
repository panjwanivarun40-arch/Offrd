export type Contact = { name?: string; title?: string; company: string; email?: string; url: string; source: string; confidence: 'verified'|'possible'|'fallback'; note: string };

export async function googleSearch(q: string) {
  const key = process.env.GOOGLE_CSE_API_KEY, cx = process.env.GOOGLE_CSE_ID;
  if (!key || !cx) return [];
  const url = `https://www.googleapis.com/customsearch/v1?key=${key}&cx=${cx}&q=${encodeURIComponent(q)}&num=10`;
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) return [];
  const data = await r.json();
  return data.items || [];
}

const emailRegex = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig;
const peopleTitles = /(talent acquisition|recruiter|recruitment|people partner|hr business partner|hiring manager|people team|head of talent)/i;

export async function findHrContacts(company: string, domain?: string): Promise<Contact[]> {
  const queries = [
    `site:linkedin.com/in ${company} current "Talent Acquisition" OR recruiter`,
    `site:${domain || ''} ${company} careers contact recruitment email`,
    `${company} talent acquisition recruiter email careers`,
    `${company} people team recruitment contact`
  ].filter(q => !q.includes('site: '));
  const results = (await Promise.all(queries.map(googleSearch))).flat();
  const contacts: Contact[] = [];
  for (const item of results) {
    const text = `${item.title || ''} ${item.snippet || ''}`;
    const emails = text.match(emailRegex) || [];
    const isLinkedIn = /linkedin\.com\/in/i.test(item.link || '');
    const looksCurrent = new RegExp(company, 'i').test(text) && peopleTitles.test(text) && !/(former|ex-|previous|past)/i.test(text);
    if (emails.length && (domain ? emails.some(e => e.toLowerCase().endsWith('@'+domain.toLowerCase())) : true)) {
      contacts.push({ company, email: emails[0], url: item.link, source: 'Google/CSE', confidence: 'verified', note: 'Email found on indexed web result' });
    } else if (isLinkedIn && looksCurrent) {
      contacts.push({ company, name: item.title?.split(' - ')[0], title: item.snippet, url: item.link, source: 'LinkedIn indexed result', confidence: 'possible', note: 'Current-looking recruiter profile found; email not guessed' });
    }
  }
  if (!contacts.length) contacts.push({ company, url: domain ? `https://${domain}/careers` : `https://www.google.com/search?q=${encodeURIComponent(company+' careers')}`, source: 'Official careers fallback', confidence: 'fallback', note: 'No verified named recruiter/email found; use official careers page' });
  return contacts.slice(0, 12);
}
