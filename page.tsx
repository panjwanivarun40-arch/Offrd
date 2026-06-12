'use client';
import { useState } from 'react';

type Job = any; type Contact = any;
export default function Home(){
 const [cv,setCv]=useState(''); const [role,setRole]=useState('Marketing'); const [loc,setLoc]=useState('Sheffield');
 const [jobs,setJobs]=useState<Job[]>([]); const [jobMeta,setJobMeta]=useState<any>(null); const [loading,setLoading]=useState('');
 const [company,setCompany]=useState('Monzo'); const [domain,setDomain]=useState('monzo.com'); const [contacts,setContacts]=useState<Contact[]>([]);
 const [out,setOut]=useState('');
 async function post(url:string, body:any){ const r=await fetch(url,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)}); return r.json(); }
 async function searchJobs(page=1){ setLoading('Searching verified current vacancies...'); const d=await post('/api/jobs/search',{role,location:loc,page,perPage:25}); setJobs(d.jobs||[]); setJobMeta(d); setLoading(''); }
 async function searchHr(){ setLoading('Searching verified contacts...'); const d=await post('/api/hr/search',{company,domain}); setContacts(d.contacts||[]); setLoading(''); }
 async function makePitch(){ setLoading('Writing human pitch...'); const d=await post('/api/ai/pitch',{cv,targetRole:role}); setOut(d.output); setLoading(''); }
 async function makeEmail(){ setLoading('Writing professional email...'); const d=await post('/api/ai/email',{cv,company,role,contactType:'Careers team'}); setOut(d.output); setLoading(''); }
 async function tailor(job:any){ setLoading('Tailoring CV...'); const d=await post('/api/ai/tailor',{cv,job}); setOut(d.output); setLoading(''); }
 return <main className="wrap">
  <div className="logo">OFFRD™</div>
  <p className="muted">Production starter: real backend routes, API-based job search, verification, no fake placeholders.</p>
  <section className="card"><h2>1. Save your CV first</h2><textarea rows={8} value={cv} onChange={e=>setCv(e.target.value)} placeholder="Paste your full CV text here"/></section>
  <section className="card"><h2>2. Verified Current Job Finder</h2><input value={role} onChange={e=>setRole(e.target.value)} placeholder="Role"/><input value={loc} onChange={e=>setLoc(e.target.value)} placeholder="Location"/><button onClick={()=>searchJobs(1)}>Search current vacancies</button>{jobMeta&&<p><b>{jobMeta.total}</b> verified current jobs • page {jobMeta.page}/{jobMeta.totalPages}</p>}<div className="row">{jobMeta?.liveSourceButtons?.map((b:any)=><a className="pill" key={b.label} href={b.url} target="_blank">{b.label}</a>)}</div><div className="grid">{jobs.map(j=><div className="job" key={j.id}><h3>{j.title}</h3><p>{j.company} • {j.location}</p><p className="muted">{j.source} • Posted {j.postedAt?.slice(0,10)} • {j.verificationReason}</p>{j.salary&&<p>{j.salary}</p>}<a href={j.applyUrl} target="_blank">Open apply page</a><br/><button onClick={()=>tailor(j)}>Tailor my CV for this</button></div>)}</div>{jobMeta&&jobs.length===0&&<p className="danger">No verified current cards from connected APIs. Use live source buttons or add more API keys/providers.</p>}</section>
  <section className="card"><h2>3. HR Hunter — verified only</h2><input value={company} onChange={e=>setCompany(e.target.value)} placeholder="Company"/><input value={domain} onChange={e=>setDomain(e.target.value)} placeholder="Domain e.g. monzo.com"/><button onClick={searchHr}>Find contacts</button><div className="grid">{contacts.map((c,i)=><div className="contact" key={i}><h3>{c.name||c.email||'Official careers page'}</h3><p>{c.title||c.note}</p><p>{c.confidence} • {c.source}</p><a href={c.url} target="_blank">Open source</a></div>)}</div><button onClick={makeEmail}>Write best professional email</button></section>
  <section className="card"><h2>4. Career Arsenal</h2><button onClick={makePitch}>Create best elevator pitch</button>{loading&&<p>{loading}</p>}{out&&<div className="paper">{out}</div>}</section>
 </main>
}
