export type Job = {
  id: string;
  title: string;
  company: string;
  location: string;
  salary?: string;
  postedAt?: string;
  source: string;
  applyUrl: string;
  description?: string;
  verified: boolean;
  verificationReason?: string;
};

const today = () => new Date();
const daysAgo = (date?: string) => {
  if (!date) return 9999;
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return 9999;
  return Math.floor((today().getTime() - d.getTime()) / 86400000);
};

export async function verifyJob(job: Job): Promise<Job> {
  const age = daysAgo(job.postedAt);
  if (age > 35) return { ...job, verified: false, verificationReason: `Older than 35 days (${job.postedAt || 'unknown date'})` };
  if (!job.applyUrl || !/^https?:\/\//i.test(job.applyUrl)) return { ...job, verified: false, verificationReason: 'No valid apply URL' };
  try {
    const res = await fetch(job.applyUrl, { method: 'HEAD', redirect: 'follow', cache: 'no-store' });
    if (res.status >= 400) return { ...job, verified: false, verificationReason: `Apply link returned ${res.status}` };
  } catch {
    try {
      const res = await fetch(job.applyUrl, { method: 'GET', redirect: 'follow', cache: 'no-store' });
      if (res.status >= 400) return { ...job, verified: false, verificationReason: `Apply link returned ${res.status}` };
    } catch { return { ...job, verified: false, verificationReason: 'Apply link unreachable' }; }
  }
  return { ...job, verified: true, verificationReason: 'Current date + apply link verified' };
}

export async function searchAdzuna(role: string, location: string): Promise<Job[]> {
  const id = process.env.ADZUNA_APP_ID, key = process.env.ADZUNA_APP_KEY;
  if (!id || !key) return [];
  const url = `https://api.adzuna.com/v1/api/jobs/gb/search/1?app_id=${id}&app_key=${key}&results_per_page=50&what=${encodeURIComponent(role)}&where=${encodeURIComponent(location)}&sort_by=date&content-type=application/json`;
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) return [];
  const data = await r.json();
  return (data.results || []).map((x:any): Job => ({
    id: `adzuna-${x.id}`,
    title: x.title,
    company: x.company?.display_name || 'Unknown company',
    location: x.location?.display_name || location,
    salary: x.salary_min && x.salary_max ? `£${Math.round(x.salary_min).toLocaleString()} - £${Math.round(x.salary_max).toLocaleString()}` : undefined,
    postedAt: x.created,
    source: 'Adzuna',
    applyUrl: x.redirect_url,
    description: x.description,
    verified: false
  }));
}

export async function searchReed(role: string, location: string): Promise<Job[]> {
  const key = process.env.REED_API_KEY;
  if (!key) return [];
  const auth = Buffer.from(`${key}:`).toString('base64');
  const url = `https://www.reed.co.uk/api/1.0/search?keywords=${encodeURIComponent(role)}&locationName=${encodeURIComponent(location)}&resultsToTake=50`;
  const r = await fetch(url, { headers: { Authorization: `Basic ${auth}` }, cache: 'no-store' });
  if (!r.ok) return [];
  const data = await r.json();
  return (data.results || []).map((x:any): Job => ({
    id: `reed-${x.jobId}`,
    title: x.jobTitle,
    company: x.employerName || 'Unknown company',
    location: x.locationName || location,
    salary: x.minimumSalary && x.maximumSalary ? `£${x.minimumSalary.toLocaleString()} - £${x.maximumSalary.toLocaleString()}` : x.currency || undefined,
    postedAt: x.date,
    source: 'Reed',
    applyUrl: x.jobUrl,
    description: x.jobDescription,
    verified: false
  }));
}

export async function searchArbeitnow(role: string, location: string): Promise<Job[]> {
  const r = await fetch('https://www.arbeitnow.com/api/job-board-api', { cache: 'no-store' });
  if (!r.ok) return [];
  const data = await r.json();
  const q = `${role} ${location}`.toLowerCase();
  return (data.data || []).filter((x:any) => `${x.title} ${x.company_name} ${x.location}`.toLowerCase().includes(role.toLowerCase().split(' ')[0]))
    .slice(0,50).map((x:any): Job => ({
      id: `arbeitnow-${x.slug}`,
      title: x.title,
      company: x.company_name,
      location: x.location || location,
      postedAt: x.created_at ? new Date(x.created_at * 1000).toISOString() : undefined,
      source: 'Arbeitnow',
      applyUrl: x.url,
      description: x.description,
      verified: false
    }));
}

export async function searchAllJobs(role: string, location: string): Promise<Job[]> {
  const raw = (await Promise.allSettled([
    searchAdzuna(role, location),
    searchReed(role, location),
    searchArbeitnow(role, location)
  ])).flatMap(r => r.status === 'fulfilled' ? r.value : []);
  const seen = new Set<string>();
  const deduped = raw.filter(j => {
    const key = `${j.title}|${j.company}|${j.location}`.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key); return true;
  });
  const checked = await Promise.all(deduped.slice(0,100).map(verifyJob));
  return checked.filter(j => j.verified).sort((a,b) => new Date(b.postedAt || 0).getTime() - new Date(a.postedAt || 0).getTime());
}
