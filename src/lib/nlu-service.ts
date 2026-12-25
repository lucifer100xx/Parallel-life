import { z } from "zod";
import { parseBanglishInput, type ParsedIntroContext } from "@/domain/nlu/banglish";
import { logger } from "@/lib/logger";

const LlmNluSchema = z.object({
  settlementType: z.enum(["VILLAGE", "TOWN", "CITY"]).optional(),
  division: z.string().optional(),
  district: z.string().optional(),
  childhoodDream: z.string().optional(),
  alternateDecision: z.string().optional(),
  inferredInterests: z.array(z.string()).default([]),
  inferredTags: z.array(z.string()).default([]),
  normalizedMeaningEn: z.string(),
  normalizedMeaningBn: z.string(),
  needsClarification: z.boolean().default(false),
  clarificationQuestionEn: z.string().optional(),
  clarificationQuestionBn: z.string().optional(),
  clarificationQuestionBanglish: z.string().optional(),
});

/**
 * Hybrid Language Understanding Service:
 * 1. Runs fast deterministic Banglish/Bengali/English NLU first.
 * 2. If confidence is low or ambiguous AND an external AI provider is configured,
 *    uses structured LLM disambiguation with strict Zod schema & graceful fallback.
 */
export async function understandNaturalUserInput(
  field: "upbringing" | "dream" | "current" | "alternate_decision" | "custom_choice" | "full",
  rawText: string
): Promise<ParsedIntroContext & { usedAi: boolean }> {
  const local = parseBanglishInput(field, rawText);

  const provider = (process.env.AI_PROVIDER || "none").toLowerCase();
  const apiKey = process.env.AI_API_KEY || "";

  // Cost optimization: only call optional LLM if deterministic confidence < 0.85 and provider configured
  if (local.confidence >= 0.85 || provider === "none" || !apiKey) {
    return { ...local, usedAi: false };
  }

  const timeoutMs = Number(process.env.AI_TIMEOUT_MS || 12000);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const prompt = [
      `You are a Bangladeshi Banglish, Bengali, and English language understanding parser.`,
      `Field being answered: "${field}". User input: ${JSON.stringify(rawText)}.`,
      `Return ONLY valid JSON with keys: settlementType ("VILLAGE"|"TOWN"|"CITY"|undefined), division, district, childhoodDream, alternateDecision, inferredInterests (string[]), inferredTags (string[]), normalizedMeaningEn, normalizedMeaningBn, needsClarification (boolean), clarificationQuestionEn, clarificationQuestionBn, clarificationQuestionBanglish.`,
      `Understand colloquial Banglish like "Choto belay grame boro hoici" -> VILLAGE, "Amar iccha chilo pilot hoite" -> pilot, "Age theke coding sikha uchit chilo" -> programming earlier.`,
    ].join("\n");

    let rawJsonText = "";
    if (provider === "openai" || provider === "custom") {
      const baseUrl = process.env.AI_BASE_URL || "https://api.openai.com/v1";
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          response_format: { type: "json_object" },
          max_tokens: 260,
          temperature: 0.2,
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      rawJsonText = data.choices?.[0]?.message?.content || "";
    } else if (provider === "gemini") {
      const model = process.env.AI_MODEL || "gemini-2.0-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json" },
          }),
          signal: controller.signal,
        }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      };
      rawJsonText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    }

    if (rawJsonText) {
      const parsed = LlmNluSchema.safeParse(JSON.parse(rawJsonText));
      if (parsed.success) {
        return {
          ...local,
          ...parsed.data,
          inferredInterests: Array.from(
            new Set([...local.inferredInterests, ...parsed.data.inferredInterests])
          ),
          inferredTags: Array.from(
            new Set([...local.inferredTags, ...parsed.data.inferredTags])
          ),
          confidence: parsed.data.needsClarification ? 0.5 : 0.9,
          usedAi: true,
        };
      }
    }
  } catch (err) {
    logger.warn("Optional LLM NLU fallback to deterministic Banglish engine", {
      error: err instanceof Error ? err.message : "unknown",
    });
  } finally {
    clearTimeout(timer);
  }

  return { ...local, usedAi: false };
}
