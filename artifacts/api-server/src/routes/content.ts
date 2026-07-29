import { Router } from "express";
import { db, contentGenerationsTable } from "@workspace/db";
import { desc, count, gte, sql } from "drizzle-orm";
import {
  GenerateContentBody,
  GetContentHistoryQueryParams,
  GetContentHistoryItemParams,
  DeleteContentHistoryItemParams,
} from "@workspace/api-zod";

const router = Router();

// Demo content templates
const DEMO_HOOKS = [
  "You've been doing this wrong your entire life... until now.",
  "What if I told you there's a simpler way to {topic}?",
  "The {topic} secret that experts don't want you to know.",
  "I tried {topic} for 30 days and here's what happened.",
  "Stop scrolling — this {topic} tip will change everything.",
];

const DEMO_SCRIPTS: string[] = [
  `[HOOK - 0:00-0:15]
{hook}

[INTRO - 0:15-0:45]
Hey everyone, welcome back to the channel! Today we're diving deep into {topic}. If you've ever struggled with this, you're in the right place. Make sure to stick around until the end because I'm sharing something special.

[MAIN CONTENT - 0:45-4:00]
Let's break this down into three key points:

Point 1: The foundation of {topic}
Understanding the basics is crucial. Most people skip this step, and that's exactly why they don't see results.

Point 2: The advanced strategy
Once you've mastered the basics, here's how you level up. This is where things get interesting.

Point 3: Making it work for you
Personalization is everything. Here's how to adapt this to your specific situation.

[CTA - 4:00-4:30]
If this helped you, smash that like button and subscribe for more content like this. Drop a comment below — I'd love to hear your take on {topic}. See you in the next one!`,
];

const DEMO_INSTAGRAM = [
  `✨ Let's talk about {topic} ✨

The thing nobody tells you? It doesn't have to be complicated.

Here's what actually works:
→ Start with the fundamentals
→ Build your own system
→ Stay consistent (seriously, this is 80% of it)

I've been testing this for months and the results speak for themselves.

Save this post — you'll want to come back to it. 📌

Which part resonates most with you? Drop a 🔥 in the comments!`,
];

const DEMO_LINKEDIN = [
  `I used to overthink {topic}. Then I changed my approach.

Here's what I learned after years of experience:

The biggest mistake people make is focusing on complexity when simplicity wins every time.

3 things I wish I knew earlier:

1. You don't need to have everything figured out before you start
2. Small, consistent actions compound into massive results
3. Your unique perspective is your biggest competitive advantage

The people who succeed at {topic} aren't necessarily the smartest or most experienced. They're the ones who show up consistently and iterate.

What's your experience with this? I'd love to hear a different perspective in the comments.

#ProfessionalGrowth #Leadership #Productivity`,
];

const DEMO_X = [
  `Hot take: most people make {topic} way harder than it needs to be.

The secret? Stop trying to be perfect and start trying to be consistent.

Thread incoming on exactly how to do this 🧵`,
  `The {topic} framework that changed everything for me:

1. Define the outcome
2. Reverse-engineer the steps
3. Execute daily
4. Iterate weekly

Simple. Not easy. Worth it.`,
];

const DEMO_HASHTAGS = [
  `#{topicTag} #ContentCreator #CreatorEconomy #SocialMediaTips #GrowthMindset #PersonalBrand #DigitalMarketing #ContentStrategy #OnlineCreator #CreatorTips`,
];

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function fillTemplate(template: string, topic: string): string {
  const topicTag = topic.replace(/\s+/g, "").replace(/[^a-zA-Z0-9]/g, "");
  return template
    .replace(/\{topic\}/g, topic)
    .replace(/\{hook\}/g, pickRandom(DEMO_HOOKS).replace(/\{topic\}/g, topic))
    .replace(/\{topicTag\}/g, topicTag);
}

// POST /api/content/generate
router.post("/content/generate", async (req, res) => {
  const parsed = GenerateContentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request body" });
    return;
  }

  const { topic, platforms, tone } = parsed.data;

  const sections: Record<string, string | null> = {
    videoHook: null,
    youtubeScript: null,
    instagramCaption: null,
    linkedinPost: null,
    xPost: null,
    hashtags: null,
  };

  // Generate demo content for each platform
  if (platforms.includes("youtube")) {
    sections.videoHook = fillTemplate(pickRandom(DEMO_HOOKS), topic);
    sections.youtubeScript = fillTemplate(pickRandom(DEMO_SCRIPTS), topic);
  }
  if (platforms.includes("instagram")) {
    sections.instagramCaption = fillTemplate(pickRandom(DEMO_INSTAGRAM), topic);
  }
  if (platforms.includes("linkedin")) {
    sections.linkedinPost = fillTemplate(pickRandom(DEMO_LINKEDIN), topic);
  }
  if (platforms.includes("x")) {
    sections.xPost = fillTemplate(pickRandom(DEMO_X), topic);
  }

  // Always generate hashtags if any platform selected
  if (platforms.length > 0) {
    sections.hashtags = fillTemplate(pickRandom(DEMO_HASHTAGS), topic);
  }

  const [record] = await db
    .insert(contentGenerationsTable)
    .values({
      topic,
      platforms,
      tone: tone ?? null,
      sections,
    })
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
router.get("/content/history", async (req, res) => {
  const parsed = GetContentHistoryQueryParams.safeParse(req.query);
  const page = parsed.success && parsed.data.page ? Number(parsed.data.page) : 1;
  const limit = parsed.success && parsed.data.limit ? Number(parsed.data.limit) : 20;
  const offset = (page - 1) * limit;

  const [items, totalResult] = await Promise.all([
    db
      .select()
      .from(contentGenerationsTable)
      .orderBy(desc(contentGenerationsTable.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ count: count() }).from(contentGenerationsTable),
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
router.get("/content/history/:id", async (req, res) => {
  const parsed = GetContentHistoryItemParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [record] = await db
    .select()
    .from(contentGenerationsTable)
    .where(sql`${contentGenerationsTable.id} = ${parsed.data.id}`)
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
router.delete("/content/history/:id", async (req, res) => {
  const parsed = DeleteContentHistoryItemParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const result = await db
    .delete(contentGenerationsTable)
    .where(sql`${contentGenerationsTable.id} = ${parsed.data.id}`)
    .returning({ id: contentGenerationsTable.id });

  if (result.length === 0) {
    res.status(404).json({ error: "Not found" });
    return;
  }

  res.json({ success: true });
});

// GET /api/content/stats
router.get("/content/stats", async (req, res) => {
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const [allItems, weekItems] = await Promise.all([
    db.select().from(contentGenerationsTable).orderBy(desc(contentGenerationsTable.createdAt)),
    db
      .select({ count: count() })
      .from(contentGenerationsTable)
      .where(gte(contentGenerationsTable.createdAt, oneWeekAgo)),
  ]);

  // Calculate platform breakdown
  const platformCounts: Record<string, number> = {};
  for (const item of allItems) {
    const platforms = item.platforms as string[];
    for (const p of platforms) {
      platformCounts[p] = (platformCounts[p] || 0) + 1;
    }
  }

  const platformBreakdown = Object.entries(platformCounts).map(
    ([platform, count]) => ({ platform, count })
  );

  const recentTopics = allItems.slice(0, 5).map((r) => r.topic);

  res.json({
    totalGenerations: allItems.length,
    generationsThisWeek: weekItems[0].count,
    platformBreakdown,
    recentTopics,
  });
});

export default router;
