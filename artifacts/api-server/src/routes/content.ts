import { Router, type Request, type Response, type NextFunction } from "express";
import { getAuth } from "@clerk/express";
import OpenAI from "openai";
import { db, contentGenerationsTable } from "@workspace/db";
import { desc, count, gte, eq, sql, and } from "drizzle-orm";
import {
  GenerateContentBody,
  GetContentHistoryQueryParams,
  GetContentHistoryItemParams,
  DeleteContentHistoryItemParams,
} from "@workspace/api-zod";

const router = Router();

// ─── Auth middleware ────────────────────────────────────────────────────────

interface AuthRequest extends Request {
  userId: string;
}

function requireAuth(req: Request, res: Response, next: NextFunction) {
  const auth = getAuth(req);
  const userId = auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  (req as AuthRequest).userId = userId;
  next();
}

// ─── Gemini AI generation ───────────────────────────────────────────────────

async function generateWithAI(
  topic: string,
  platforms: string[],
  tone?: string | null,
): Promise<Record<string, string | null>> {
  const apiKey = process.env.OPENAI_API_KEY;

  if (apiKey) {
    try {
      const client = new OpenAI({ apiKey });

      const platformInstructions: string[] = [];
      if (platforms.includes("youtube")) {
        platformInstructions.push(
          `"videoHook": A powerful 1-2 sentence attention-grabbing hook to open a YouTube video about this topic`,
          `"youtubeScript": A complete YouTube video script. Use section headers like [HOOK - 0:00-0:15], [INTRO - 0:15-0:45], [MAIN CONTENT - 0:45-4:00] with 3 detailed key points each, and [CTA - 4:00-4:30]. Make it conversational, detailed, and feel like a real creator's script.`,
        );
      }
      if (platforms.includes("instagram")) {
        platformInstructions.push(
          `"instagramCaption": An engaging Instagram caption. Use line breaks for readability, 2-3 relevant emojis placed naturally, a strong opening line, genuine value in the middle, and end with an engaging question to drive comments.`,
        );
      }
      if (platforms.includes("linkedin")) {
        platformInstructions.push(
          `"linkedinPost": A professional LinkedIn post. Start with a bold insight or personal story hook, use short punchy paragraphs, include 3 numbered key takeaways, end with a thought-provoking question. Tone: confident, approachable, thought-leadership.`,
        );
      }
      if (platforms.includes("x")) {
        platformInstructions.push(
          `"xPost": A punchy viral-worthy X/Twitter post. MUST be under 280 characters. Make it a bold statement, surprising insight, or hot take that sparks replies.`,
        );
      }
      platformInstructions.push(
        `"hashtags": Exactly 12 highly relevant hashtags as a single space-separated string, each starting with #. Mix broad reach and niche tags.`,
      );

      const systemPrompt = `You are a world-class social media content strategist who creates platform-native content that genuinely resonates. You write with personality, specificity, and platform-awareness. You never use filler phrases like "In today's fast-paced world" or "In conclusion".`;

      const userPrompt = `Create high-quality content for this topic: "${topic}"
Tone/Style: ${tone || "Professional yet conversational, engaging, and authentic"}

Return a JSON object with ONLY these fields:
${platformInstructions.map((p) => `- ${p}`).join("\n")}

Rules:
- Each piece must feel genuinely native to its platform
- Make content specific to the exact topic — no generic platitudes
- X post MUST be under 280 characters — count carefully

Return ONLY valid JSON. No markdown fences, no explanation.`;

      const response = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
        max_tokens: 4096,
      });

      const raw = response.choices[0]?.message?.content ?? "{}";
      const parsed = JSON.parse(raw);
      return {
        videoHook: parsed.videoHook ?? null,
        youtubeScript: parsed.youtubeScript ?? null,
        instagramCaption: parsed.instagramCaption ?? null,
        linkedinPost: parsed.linkedinPost ?? null,
        xPost: parsed.xPost ?? null,
        hashtags: parsed.hashtags ?? null,
      };
    } catch (err) {
      console.error("OpenAI generation error, falling back to demo:", err);
    }
  }

  // ── Demo fallback ────────────────────────────────────────────────────────
  return generateDemoContent(topic, platforms);
}

function generateDemoContent(
  topic: string,
  platforms: string[],
): Record<string, string | null> {
  const topicTag = topic.replace(/\s+/g, "").replace(/[^a-zA-Z0-9]/g, "");

  const sections: Record<string, string | null> = {
    videoHook: null,
    youtubeScript: null,
    instagramCaption: null,
    linkedinPost: null,
    xPost: null,
    hashtags: null,
  };

  if (platforms.includes("youtube")) {
    sections.videoHook = `You've been approaching ${topic} the wrong way — and this changes everything.`;
    sections.youtubeScript = `[HOOK - 0:00-0:15]
You've been approaching ${topic} the wrong way — and this changes everything.

[INTRO - 0:15-0:45]
Hey everyone, welcome back! Today we're breaking down ${topic} in a way that actually makes sense. If you've ever felt stuck on this, stay until the end — there's a key insight that most creators miss.

[MAIN CONTENT - 0:45-4:00]
Point 1: The Foundation
Most people skip the basics and wonder why they don't see results with ${topic}. Here's what actually works...

Point 2: The Strategy
Once you have the foundation down, here's how to level up. This is where ${topic} gets interesting.

Point 3: Making It Work for You
Personalization is everything. Here's how to adapt ${topic} to your specific situation and audience.

[CTA - 4:00-4:30]
If this helped, smash that like button and subscribe for more content like this. Drop a comment — I want to hear your take on ${topic}. See you next time!`;
  }

  if (platforms.includes("instagram")) {
    sections.instagramCaption = `Let's talk about ${topic} ✨

The thing nobody tells you? It doesn't have to be complicated.

Here's what actually works:
→ Start with the fundamentals
→ Build a system that fits your life
→ Stay consistent (this is 80% of it)

I've been testing this approach and the results speak for themselves.

Save this post — you'll want to come back to it 📌

Which part resonates most with you? Drop it in the comments!`;
  }

  if (platforms.includes("linkedin")) {
    sections.linkedinPost = `I used to overthink ${topic}. Then I changed my approach.

Here's what I've learned that actually matters:

The biggest mistake people make is focusing on complexity when simplicity wins every time.

3 things I wish I knew earlier:

1. You don't need to have everything figured out before you start
2. Small, consistent actions compound into massive results  
3. Your unique perspective on ${topic} is your biggest competitive advantage

The people who succeed aren't necessarily the most experienced. They're the ones who show up consistently and iterate.

What's your experience with ${topic}? I'd love a different perspective in the comments.`;
  }

  if (platforms.includes("x")) {
    sections.xPost = `Hot take: most people make ${topic} way harder than it needs to be.

The secret? Stop trying to be perfect. Start trying to be consistent.

Simple. Not easy. Worth it.`;
  }

  if (platforms.length > 0) {
    sections.hashtags = `#${topicTag} #ContentCreator #CreatorEconomy #SocialMediaTips #GrowthMindset #PersonalBrand #DigitalMarketing #ContentStrategy #OnlineCreator #CreatorTips #BuildInPublic #CreatorLife`;
  }

  return sections;
}

// ─── Routes ─────────────────────────────────────────────────────────────────

// POST /api/content/generate
router.post("/content/generate", requireAuth, async (req, res) => {
  const parsed = GenerateContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { topic, platforms, tone } = parsed.data;
  const userId = (req as AuthRequest).userId;

  const sections = await generateWithAI(topic, platforms, tone);

  const [record] = await db
    .insert(contentGenerationsTable)
    .values({ userId, topic, platforms, tone: tone ?? null, sections })
    .returning();

  res.json({
    id: record.id,
    topic: record.topic,
    platforms: record.platforms,
    tone: record.tone,
    sections: record.sections,
    createdAt: record.createdAt.toISOString(),
  });
});

// GET /api/content/history
router.get("/content/history", requireAuth, async (req, res) => {
  const parsed = GetContentHistoryQueryParams.safeParse(req.query);
  const page =
    parsed.success && parsed.data.page ? Number(parsed.data.page) : 1;
  const limit =
    parsed.success && parsed.data.limit ? Number(parsed.data.limit) : 20;
  const offset = (page - 1) * limit;
  const userId = (req as AuthRequest).userId;

  const [items, totalResult] = await Promise.all([
    db
      .select()
      .from(contentGenerationsTable)
      .where(eq(contentGenerationsTable.userId, userId))
      .orderBy(desc(contentGenerationsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db
      .select({ count: count() })
      .from(contentGenerationsTable)
      .where(eq(contentGenerationsTable.userId, userId)),
  ]);

  res.json({
    items: items.map((r) => ({
      id: r.id,
      topic: r.topic,
      platforms: r.platforms,
      tone: r.tone,
      sections: r.sections,
      createdAt: r.createdAt.toISOString(),
    })),
    total: totalResult[0].count,
    page,
    limit,
  });
});

// GET /api/content/history/:id
router.get("/content/history/:id", requireAuth, async (req, res) => {
  const parsed = GetContentHistoryItemParams.safeParse({
    id: Number(req.params.id),
  });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const userId = (req as AuthRequest).userId;

  const [record] = await db
    .select()
    .from(contentGenerationsTable)
    .where(
      and(
        sql`${contentGenerationsTable.id} = ${parsed.data.id}`,
        eq(contentGenerationsTable.userId, userId),
      ),
    )
    .limit(1);

  if (!record) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json({
    id: record.id,
    topic: record.topic,
    platforms: record.platforms,
    tone: record.tone,
    sections: record.sections,
    createdAt: record.createdAt.toISOString(),
  });
});

// DELETE /api/content/history/:id
router.delete("/content/history/:id", requireAuth, async (req, res) => {
  const parsed = DeleteContentHistoryItemParams.safeParse({
    id: Number(req.params.id),
  });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const userId = (req as AuthRequest).userId;

  const result = await db
    .delete(contentGenerationsTable)
    .where(
      and(
        sql`${contentGenerationsTable.id} = ${parsed.data.id}`,
        eq(contentGenerationsTable.userId, userId),
      ),
    )
    .returning({ id: contentGenerationsTable.id });

  if (result.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json({ success: true });
});

// GET /api/content/stats
router.get("/content/stats", requireAuth, async (req, res) => {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  const userId = (req as AuthRequest).userId;

  const [allItems, weekItems] = await Promise.all([
    db
      .select()
      .from(contentGenerationsTable)
      .where(eq(contentGenerationsTable.userId, userId))
      .orderBy(desc(contentGenerationsTable.createdAt)),
    db
      .select({ count: count() })
      .from(contentGenerationsTable)
      .where(
        and(
          eq(contentGenerationsTable.userId, userId),
          gte(contentGenerationsTable.createdAt, oneWeekAgo),
        ),
      ),
  ]);

  const platformCounts: Record<string, number> = {};
  for (const item of allItems) {
    const platforms = item.platforms as string[];
    for (const p of platforms) {
      platformCounts[p] = (platformCounts[p] || 0) + 1;
    }
  }

  const platformBreakdown = Object.entries(platformCounts).map(
    ([platform, count]) => ({ platform, count }),
  );

  res.json({
    totalGenerations: allItems.length,
    generationsThisWeek: weekItems[0].count,
    platformBreakdown,
    recentTopics: allItems.slice(0, 5).map((r) => r.topic),
  });
});

export default router;
