import OpenAI from 'openai';
export const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
export async function eliteCareer(prompt: string) {
  const r = await openai.chat.completions.create({
    model: 'gpt-4.1-mini',
    temperature: 0.35,
    messages: [
      { role: 'system', content: 'You are OFFRD, an elite career coach, recruiter, hiring manager and CV strategist. Write like a sharp human professional. Never use generic AI phrases. Never invent facts. Use only the CV facts given. Be specific, confident, concise and employable.' },
      { role: 'user', content: prompt }
    ]
  });
  return r.choices[0]?.message?.content || '';
}
