import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const headers = { 'Cache-Control': 'private, no-store' };
const values: Record<string, number> = Object.fromEntries('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map((letter, index) => [letter, index % 9 + 1]));
const requests = new Map<string, { count: number; expires: number }>();
let active = 0;
const configured = () => Boolean(process.env.GROQ_API_KEY?.trim());
const reply = (error: string, status: number) => NextResponse.json({ error }, { status, headers });

async function readPayload(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('Enter your name and birth date to continue.');
  const decoder = new TextDecoder();
  let content = '', size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 4096) { await reader.cancel(); throw new Error('The request is too large.'); }
    content += decoder.decode(value, { stream: true });
  }
  content += decoder.decode();
  return JSON.parse(content) as unknown;
}

function reduce(value: number, preserveMaster = true) {
  while (value > 9 && !(preserveMaster && [11, 22, 33].includes(value))) value = String(value).split('').reduce((total, digit) => total + Number(digit), 0);
  return value;
}

function calculateMetadata(name: string, date: string) {
  const letters = name.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toUpperCase().match(/[A-Z]/g) ?? [];
  const nameParts = name.split(/\s+/).map(part => {
    const partLetters = part.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toUpperCase().match(/[A-Z]/g) ?? [];
    const total = partLetters.reduce((sum, letter) => sum + values[letter], 0);
    return { name: part, letters: partLetters.map(letter => `${letter}=${values[letter]}`), total, number: reduce(total) };
  });
  const letterSum = letters.reduce((total, letter) => total + values[letter], 0);
  const vowels = letters.filter(letter => 'AEIOU'.includes(letter)).reduce((total, letter) => total + values[letter], 0);
  const consonants = letters.filter(letter => !'AEIOU'.includes(letter)).reduce((total, letter) => total + values[letter], 0);
  const birthDigits = date.replaceAll('-', '').split('').reduce((total, digit) => total + Number(digit), 0);
  const birthDay = Number(date.slice(-2));
  return {
    system: 'Pythagorean A=1 through I=9, repeating for the English alphabet; vowels and consonants are summed separately. Master totals 11, 22, and 33 are retained.',
    letters: letters.map(letter => `${letter}=${values[letter]}`), nameParts,
    nameTotal: letterSum, nameNumber: reduce(letterSum), innerMotivationNumber: reduce(vowels), outwardExpressionNumber: reduce(consonants),
    birthDateDigitSum: birthDigits, lifePathNumber: reduce(birthDigits), birthDayNumber: reduce(birthDay),
  };
}

export async function GET() {
  return NextResponse.json({ available: configured() }, { headers });
}

export async function POST(request: Request) {
  if (!configured()) return reply('Life-purpose readings are not available right now.', 503);
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return reply('Please use this reading on the birth-chart page.', 403);
  if (!request.headers.get('content-type')?.startsWith('application/json')) return reply('Expected a JSON request.', 415);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  const identity = createHash('sha256').update(ip).digest('hex');
  const now = Date.now();
  for (const [key, entry] of requests) if (entry.expires <= now) requests.delete(key);
  const entry = requests.get(identity) ?? { count: 0, expires: now + 60 * 60 * 1000 };
  if (entry.count >= 3 || active >= 2 || requests.size >= 5000) return reply('Please wait before requesting another life-purpose reading.', 429);

  let value: unknown;
  try { value = await readPayload(request); } catch (error) { return reply(error instanceof Error && error.message === 'The request is too large.' ? error.message : 'Enter your name and birth date to continue.', error instanceof Error && error.message === 'The request is too large.' ? 413 : 400); }
  if (!value || typeof value !== 'object' || Array.isArray(value)) return reply('Enter your name and birth date to continue.', 400);
  const payload = value as { name?: unknown; date?: unknown; consent?: unknown };
  const name = typeof payload.name === 'string' ? payload.name.trim().replace(/\s+/g, ' ') : '';
  const date = typeof payload.date === 'string' ? payload.date : '';
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (payload.consent !== true) return reply('Choose the optional data-sharing permission before requesting this reading.', 400);
  if (name.length < 2 || name.length > 100 || !/[A-Za-z\p{L}]/u.test(name) || !match) return reply('Enter a name and valid birth date.', 400);
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (year < 1900 || parsed.getUTCFullYear() !== year || parsed.getUTCMonth() !== month - 1 || parsed.getUTCDate() !== day || parsed > new Date()) return reply('Enter a valid birth date between 1900 and today.', 400);
  if (active >= 2) return reply('The reading service is busy. Please try again shortly.', 429);
  entry.count += 1; requests.set(identity, entry); active += 1;

  const metadata = calculateMetadata(name, date);
  if (!metadata.letters.length) { active -= 1; return reply('Use a name written with the English alphabet so its letter values can be calculated.', 400); }
  const prompt = `Based on my name and date of birth, what is my metadata (from letter values). Explain as in-depth as possible what I was put here to do in this lifetime. Go as deep as you can. Do not search the web.\n\nName: ${name}\nDate of birth: ${date}\nCalculated letter and date metadata: ${JSON.stringify(metadata)}`;
  const system = `You are a thoughtful numerology and life-purpose interpreter. Respond to the person's request with a deep, nuanced reading grounded in the supplied Pythagorean letter values and birth-date numbers. Explain how each number was derived and how the name, inner motivation, outward expression, birth day, and life-path numbers interact. Do not search the web, use tools, or invent additional calculations. Treat numerology as a symbolic reflective practice, not an objective fact, guaranteed destiny, or proof of what a person was born to do. Offer a generous, specific interpretation that preserves the person's agency, includes strengths, tensions, growth edges, and concrete questions or practices. Do not make medical, financial, or other professional claims. Address the person directly in warm, clear prose. Use short headings and paragraphs.`;

  try {
    const model = process.env.GROQ_CHAT_MODEL?.trim() || 'openai/gpt-oss-120b';
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(50000)]),
      body: JSON.stringify({ model, max_completion_tokens: 2400, ...(model.startsWith('openai/gpt-oss-') ? { reasoning_effort: 'medium' } : {}), messages: [{ role: 'system', content: system }, { role: 'user', content: prompt }] }),
    });
    if (!response.ok) return reply(response.status === 429 ? 'The reading service has reached its current limit. Please try again later.' : 'The life-purpose reading could not be generated right now. Please try again shortly.', 502);
    const result = await response.json();
    const answer = result.choices?.[0]?.message?.content;
    if (typeof answer !== 'string' || !answer.trim()) return reply('The reading service returned an empty answer. Please try again.', 502);
    return NextResponse.json({ answer: answer.trim(), metadata }, { headers });
  } catch (error) {
    const message = error instanceof Error && error.name === 'TimeoutError' ? 'The reading took too long. Please try again.' : 'The life-purpose reading could not be generated right now. Please try again shortly.';
    return reply(message, 502);
  } finally { active -= 1; }
}
