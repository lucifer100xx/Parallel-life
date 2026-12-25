import { prisma } from "@/lib/db";
import { logger } from "@/lib/logger";

export interface AiNarrativeRequest {
  feature: "future_letter" | "recap_quote" | "narrative_summary" | "story_spark";
  locale: "en" | "bn";
  characterName: string;
  universeName: string;
  archetype: string;
  origin: string;
  currentAge: number;
  currentLocation: string;
  highlights: string[];
  actor: { userId: string | null; guestSessionId: string | null };
  hasExplicitConsent: boolean;
}

export interface AiNarrativeResponse {
  text: string;
  usedAi: boolean;
  provider: string;
  model: string;
}

function buildCuratedFallback(req: AiNarrativeRequest): string {
  const topHighlight = req.highlights[0] || (req.locale === "bn" ? "জীবনের একটি সাহসী মোড়" : "a courageous turning point");
  const secondHighlight = req.highlights[1] || (req.locale === "bn" ? "অপ্রত্যাশিত এক নতুন শুরু" : "an unexpected new beginning");

  if (req.feature === "recap_quote") {
    return req.locale === "bn"
      ? `“${req.origin} থেকে শুরু হওয়া এই কাল্পনিক যাত্রায় প্রতিটি সিদ্ধান্তই আমাকে নতুন এক আমির কাছাকাছি নিয়ে গেছে।”`
      : `“Every quiet crossroads since ${req.origin} carried another version of who I might have become.”`;
  }

  if (req.feature === "future_letter") {
    if (req.locale === "bn") {
      return `প্রিয় ${req.characterName},\n\n"${req.universeName}" নামের এই কাল্পনিক সমান্তরাল জীবনের ${req.currentAge} বছর বয়স থেকে তোমাকে লিখছি, এখন আছি ${req.currentLocation}-এ। পেছনে তাকালে মনে হয়, ${topHighlight} এবং ${secondHighlight}—এই ছোট্ট মোড়গুলোই পুরো গল্পটার রং বদলে দিয়েছে।\n\nমনে রেখো, কোনো জীবনই নিখুঁত নয়; প্রতিটি পথেই আলাদা সৌন্দর্য আর আলাদা ত্যাগ আছে। এই চিঠিটা কোনো ভবিষ্যদ্বাণী নয়—শুধু মনে করিয়ে দেওয়া যে আজকের ছোট একটি চেষ্টাও আগামীকালের নতুন গল্প লিখতে পারে।\n\nইতি,\nতোমার সমান্তরাল জীবনের আমি (${req.archetype})`;
    }
    return `Dear ${req.characterName},\n\nI am writing to you from age ${req.currentAge} in the fictional parallel universe "${req.universeName}", looking out across ${req.currentLocation}. Looking back, moments like ${topHighlight} and ${secondHighlight} quietly reshaped everything that followed.\n\nNo timeline is flawless—every road trades one kind of comfort for another kind of wonder. This letter is not a prediction of what must be, only a reminder that even today, a single thoughtful step can open a chapter you have never imagined.\n\nWarmly,\nYour Parallel Self (${req.archetype})`;
  }

  if (req.locale === "bn") {
    return `${req.characterName}-এর "${req.universeName}" মহাবিশ্ব শুরু হয়েছিল ${req.origin}-এ। ${req.currentAge} বছর বয়সে পৌঁছে ${topHighlight} এবং ${secondHighlight}-এর মধ্য দিয়ে গড়ে উঠেছে এক অনন্য কাল্পনিক জীবনযাত্রা।`;
  }
  return `Beginning in ${req.origin}, ${req.characterName}'s "${req.universeName}" timeline unfolded through ${topHighlight} and ${secondHighlight}, arriving at age ${req.currentAge} in ${req.currentLocation} as a reflective fictional story.`;
}

export async function generateOptionalAiNarrative(
  req: AiNarrativeRequest
): Promise<AiNarrativeResponse> {
  const provider = (process.env.AI_PROVIDER || "none").toLowerCase();
  const apiKey = process.env.AI_API_KEY || "";
  const model = process.env.AI_MODEL || "curated-rule-engine";
  const dailyLimit = Number(process.env.AI_DAILY_USER_LIMIT || 10);
  const timeoutMs = Number(process.env.AI_TIMEOUT_MS || 15000);

  // Check feature flag
  const aiFlag = await prisma.featureFlag.findUnique({ where: { key: "ai_story_assistant" } }).catch(() => null);
  const flagEnabled = aiFlag ? aiFlag.enabled : true;

  if (!flagEnabled || provider === "none" || !apiKey || !req.hasExplicitConsent) {
    return {
      text: buildCuratedFallback(req),
      usedAi: false,
      provider: "curated-engine",
      model: "deterministic-v1",
    };
  }

  // Enforce daily quota per actor
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const usedToday = await prisma.aiUsage.count({
    where: {
      ...(req.actor.userId ? { userId: req.actor.userId } : { guestSessionId: req.actor.guestSessionId }),
      createdAt: { gte: startOfDay },
      status: "SUCCESS",
    },
  });

  if (usedToday >= dailyLimit) {
    return {
      text: buildCuratedFallback(req),
      usedAi: false,
      provider: "curated-engine",
      model: "quota-fallback",
    };
  }

  const startedAt = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const prompt = [
      `Write a brief, warm, emotionally resonant fictional ${req.feature.replace("_", " ")} in ${req.locale === "bn" ? "natural Bengali (Bangla)" : "clear English"}.`,
      `Explicitly keep it fictional and respectful of Bangladeshi culture. Never claim real-world prediction or worth judgment.`,
      `Character: ${req.characterName}, Universe: ${req.universeName}, Archetype: ${req.archetype}, Origin: ${req.origin}, Age: ${req.currentAge}, Location: ${req.currentLocation}.`,
      `Key fictional highlights: ${req.highlights.slice(0, 4).join("; ")}.`,
    ].join("\n");

    let outputText = "";
    let promptTokens = 0;
    let completionTokens = 0;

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
          max_tokens: 350,
          temperature: 0.7,
        }),
        signal: controller.signal,
      });
      if (!res.ok) throw new Error(`AI provider HTTP ${res.status}`);
      const json = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number };
      };
      outputText = json.choices?.[0]?.message?.content?.trim() || "";
      promptTokens = json.usage?.prompt_tokens || 0;
      completionTokens = json.usage?.completion_tokens || 0;
    } else if (provider === "gemini") {
      const geminiModel = process.env.AI_MODEL || "gemini-2.0-flash";
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
          signal: controller.signal,
        }
      );
      if (!res.ok) throw new Error(`Gemini HTTP ${res.status}`);
      const json = (await res.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
      };
      outputText = json.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";
      promptTokens = json.usageMetadata?.promptTokenCount || 0;
      completionTokens = json.usageMetadata?.candidatesTokenCount || 0;
    }

    if (!outputText) throw new Error("Empty AI output");

    const latencyMs = Date.now() - startedAt;
    const estimatedCostUsd = Number(((promptTokens * 0.00015 + completionTokens * 0.0006) / 1000).toFixed(6));

    await prisma.aiUsage.create({
      data: {
        userId: req.actor.userId,
        guestSessionId: req.actor.guestSessionId,
        provider,
        model,
        feature: req.feature,
        promptTokens,
        completionTokens,
        estimatedCostUsd,
        latencyMs,
        status: "SUCCESS",
      },
    });

    return { text: outputText, usedAi: true, provider, model };
  } catch (err) {
    logger.warn("AI provider call fell back to curated engine", {
      provider,
      feature: req.feature,
      error: err instanceof Error ? err.message : "unknown",
    });
    await prisma.aiUsage
      .create({
        data: {
          userId: req.actor.userId,
          guestSessionId: req.actor.guestSessionId,
          provider,
          model,
          feature: req.feature,
          latencyMs: Date.now() - startedAt,
          status: "FALLBACK",
        },
      })
      .catch(() => {});

    return {
      text: buildCuratedFallback(req),
      usedAi: false,
      provider: "curated-engine",
      model: "error-fallback",
    };
  } finally {
    clearTimeout(timer);
  }
}
