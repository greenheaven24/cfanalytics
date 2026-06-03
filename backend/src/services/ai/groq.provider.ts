import Groq from 'groq-sdk';
import { logger } from '../../utils/logger';
import type { CoachingReport } from '../../types/analysis.types';

let client: Groq | null = null;

function getClient(): Groq {
  if (!client) {
    const key = process.env.GROQ_API_KEY;
    if (!key) throw new Error('GROQ_API_KEY not set');
    client = new Groq({ apiKey: key });
  }
  return client;
}

async function callGroq(model: string, prompt: string): Promise<CoachingReport> {
  logger.debug(`Calling Groq API: ${model}`);
  const completion = await getClient().chat.completions.create({
    model,
    messages: [
      {
        role: 'system',
        content: 'You are a competitive programming coach. Always respond with valid JSON only, no markdown, no extra text.',
      },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 4096,
    response_format: { type: 'json_object' },
  });

  const text = completion.choices[0]?.message?.content ?? '{}';
  return JSON.parse(text) as CoachingReport;
}

export const llamaProvider = {
  name: 'groq-llama-3.3-70b',
  generateCoachingReport: (prompt: string) =>
    callGroq('llama-3.3-70b-versatile', prompt),
};

export const llama8bProvider = {
  name: 'groq-llama-3.1-8b',
  generateCoachingReport: (prompt: string) =>
    callGroq('llama-3.1-8b-instant', prompt),
};
