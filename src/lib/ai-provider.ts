export type AiProvider = "openai" | "gemini" | "mock";

export interface AiMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export function getActiveProvider(): AiProvider {
  if (process.env.OPENAI_API_KEY) return "openai";
  if (process.env.GEMINI_API_KEY) return "gemini";
  return "mock";
}

export async function callAi(
  systemPrompt: string,
  userPrompt: string,
  options?: { json?: boolean; messages?: AiMessage[] }
): Promise<{ text: string | null; provider: AiProvider }> {
  const provider = getActiveProvider();

  if (provider === "openai") {
    const text = await callOpenAI(systemPrompt, userPrompt, options?.messages);
    return { text, provider };
  }

  if (provider === "gemini") {
    const text = await callGemini(systemPrompt, userPrompt, options?.messages);
    return { text, provider };
  }

  return { text: null, provider: "mock" };
}

async function callOpenAI(
  systemPrompt: string,
  userPrompt: string,
  extraMessages?: AiMessage[]
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const messages: AiMessage[] = [
      { role: "system", content: systemPrompt },
      ...(extraMessages ?? []),
      { role: "user", content: userPrompt },
    ];

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages,
        temperature: 0.7,
      }),
    });

    if (!res.ok) return null;
    const data = await res.json();
    return data.choices?.[0]?.message?.content ?? null;
  } catch {
    return null;
  }
}

async function callGemini(
  systemPrompt: string,
  userPrompt: string,
  extraMessages?: AiMessage[]
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const history = (extraMessages ?? [])
      .filter((m) => m.role !== "system")
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [
            ...history,
            { role: "user", parts: [{ text: userPrompt }] },
          ],
          generationConfig: { temperature: 0.7 },
        }),
      }
    );

    if (!res.ok) return null;
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
  } catch {
    return null;
  }
}
