# OFFRD Production Starter

This is the real architecture version: frontend + server API routes + live job-source integrations + strict verification + no guessed HR emails.

## Run locally
```bash
npm install
cp .env.example .env.local
npm run dev
```

## Deploy
Use Vercel. Add the same environment variables in Project Settings.

## What is included
- CV-first flow.
- Server-side live job search through Adzuna, Reed, Jooble and Arbeitnow.
- Strict current-vacancy filtering.
- Pagination: 25 jobs per page.
- No fake placeholder jobs.
- HR Hunter that only returns verified contacts found from live search snippets/pages, otherwise official careers/contact links.
- OpenAI-powered CV profile extraction, tailoring, email writing and elevator pitches.

## Important reality
LinkedIn/Indeed full crawling is restricted. This starter uses legal API/search routes and official careers pages. For complete coverage, add paid providers such as SerpAPI, Proxycurl, People Data Labs, Apify actors, or official job board partnerships.
