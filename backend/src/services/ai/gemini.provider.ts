import { GoogleGenerativeAI } from '@google/generative-ai';
import { logger } from '../../utils/logger';
import type { CoachingReport } from '../../types/analysis.types';

let client: GoogleGenerativeAI | null = null;

function getClient(): GoogleGenerativeAI {
  if (!client) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error('GEMINI_API_KEY not set');
    client = new GoogleGenerativeAI(key);
  }
  return client;
}

export const name = 'gemini-2.0-flash';

export async function generateCoachingReport(prompt: string): Promise<CoachingReport> {
  const model = getClient().getGenerativeModel({
    model: 'gemini-2.0-flash',
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
      maxOutputTokens: 4096,
    },
  });

  logger.debug('Calling Gemini 2.0 Flash API');
  const result = await model.generateContent(prompt);
  const text = result.response.text();

  try {
    return JSON.parse(text) as CoachingReport;
  } catch {
    // Strip any markdown code fences if present
    const cleaned = text.replace(/^```json\s*/i, '').replace(/\s*```$/, '').trim();
    return JSON.parse(cleaned) as CoachingReport;
  }
}
