const RAW_KEY = (import.meta.env.VITE_GEMINI_API_KEY as string | undefined) ?? '';
export const ENV_API_KEY = RAW_KEY.trim();

export const hasEnvKey = () => ENV_API_KEY.length > 0;

const MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'];
const endpointFor = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

export function getApiKey(userKey: string): string {
  const key = (userKey || ENV_API_KEY).trim();
  if (!key) {
    throw new Error('No Gemini API key set. Click the key icon at the top right to add one, or run the Instant Demo.');
  }
  return key;
}

/** Strips ```json fences / stray backticks and extracts the first JSON object. */
export function safeParseJson<T>(raw: string): T {
  let text = raw.trim();
  text = text.replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/i, '').trim();
  const start = text.indexOf('{');
  const startArr = text.indexOf('[');
  const from = start === -1 ? startArr : startArr === -1 ? start : Math.min(start, startArr);
  const endObj = text.lastIndexOf('}');
  const endArr = text.lastIndexOf(']');
  const to = Math.max(endObj, endArr);
  if (from !== -1 && to > from) text = text.slice(from, to + 1);
  const parsed = JSON.parse(text);
  return parsed as T;
}

interface GeminiPart {
  text?: string;
}
interface GeminiResponse {
  candidates?: { content?: { parts?: GeminiPart[] } }[];
  error?: { message?: string };
}

export async function callGemini<T>(apiKey: string, systemInstruction: string, userPrompt: string): Promise<T> {
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: systemInstruction }] },
    contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
    generationConfig: {
      responseMimeType: 'application/json',
      temperature: 0.7,
    },
  });

  let lastError: Error | null = null;
  for (const model of MODELS) {
    const res = await fetch(`${endpointFor(model)}?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body,
    });

    if (!res.ok) {
      const resBody = await res.text().catch(() => '');
      let msg = `Gemini API error (${res.status})`;
      try {
        const parsed = JSON.parse(resBody) as GeminiResponse;
        if (parsed.error?.message) msg = parsed.error.message;
      } catch {
        /* keep default */
      }
      lastError = new Error(msg);
      // 404 (unknown model) and 429/503 (overloaded) — try the next model in the chain
      if (res.status === 404 || res.status === 429 || res.status === 503) continue;
      throw lastError;
    }

    const data = (await res.json()) as GeminiResponse;
    const text = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? '').join('') ?? '';
    if (!text) throw new Error('Gemini returned an empty response. Please try again.');
    return safeParseJson<T>(text);
  }
  throw lastError ?? new Error('All Gemini models failed. Please try again.');
}
