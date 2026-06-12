import { NextRequest, NextResponse } from 'next/server';
import { searchAllJobs } from '@/lib/jobSources';
export async function POST(req: NextRequest) {
  const { role, location, page = 1, perPage = 25 } = await req.json();
  if (!role || !location) return NextResponse.json({ error: 'Role and location required' }, { status: 400 });
  const jobs = await searchAllJobs(role, location);
  const start = (Number(page) - 1) * Number(perPage);
  return NextResponse.json({
    today: new Date().toISOString().slice(0,10),
    total: jobs.length,
    page: Number(page),
    perPage: Number(perPage),
    totalPages: Math.max(1, Math.ceil(jobs.length / Number(perPage))),
    jobs: jobs.slice(start, start + Number(perPage)),
    liveSourceButtons: [
      { label: 'LinkedIn current search', url: `https://www.linkedin.com/jobs/search/?keywords=${encodeURIComponent(role)}&location=${encodeURIComponent(location)}&f_TPR=r604800` },
      { label: 'Indeed date sorted', url: `https://uk.indeed.com/jobs?q=${encodeURIComponent(role)}&l=${encodeURIComponent(location)}&sort=date` },
      { label: 'TotalJobs newest', url: `https://www.totaljobs.com/jobs/${encodeURIComponent(role).replaceAll('%20','-')}/in-${encodeURIComponent(location).replaceAll('%20','-')}?sort=2` },
      { label: 'Reed newest', url: `https://www.reed.co.uk/jobs/${encodeURIComponent(role)}-jobs-in-${encodeURIComponent(location)}?sortby=DisplayDate` }
    ]
  });
}
