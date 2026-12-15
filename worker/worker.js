// Holds the shared Gemini key and allows each user one successful read.
const PROMPTS = {
  timetable: 'This is a school timetable. Reply with only a JSON array, one object per lesson, with keys subject, day (full English name), start and end (24-hour HH:MM), room, teacher, week ("A", "B" or "Every week"), period (the period number as a string: use the number printed on the timetable, otherwise count lesson slots in order from 1, not counting registration, break or lunch). If a lesson slot on a school day is blank, include it with subject "Free period" and empty room and teacher. Do not add free periods for break, lunch, registration or weekends. Use "" for anything you cannot read. Do not guess.',
  calendar: `This is a school or university term dates calendar. Use its key or legend to work out what each colour and circle means. Every holiday, bank holiday, inset or training day is a day with no lessons, including days that are coloured as school days but circled as inset days. Check every month for circles. Reply with only a JSON object: {"from": "YYYY-MM-DD", "to": "YYYY-MM-DD", "holidays": [{"from": "YYYY-MM-DD", "to": "YYYY-MM-DD"}]}. "from" is the first day with lessons and "to" is the last. "holidays" lists every range of weekdays with no lessons between them, merging ranges separated only by a weekend. Do not guess dates you cannot see.`
};
const USES_PER_USER = 1;
const MAX_IMAGE = 4_000_000; // characters of base64

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const allowed = env.ALLOWED_ORIGINS.split(",").includes(origin);
    const headers = { "Access-Control-Allow-Origin": allowed ? origin : "null", "Access-Control-Allow-Headers": "content-type", "Vary": "Origin" };
    const reply = (status, body) => Response.json(body, { status, headers });
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
    if (!allowed || request.method !== "POST") return reply(403, { error: "Not allowed." });

    if (Number(request.headers.get("content-length")) > MAX_IMAGE + 1000) return reply(413, { error: "That picture is too big." });
    let body;
    try { body = await request.json(); } catch { return reply(400, { error: "Bad request." }); }
    const { user, kind, image } = body || {};
    if (!/^[0-9a-f-]{36}$/.test(user) || !Object.hasOwn(PROMPTS, kind) || typeof image !== "string" || !image || image.length > MAX_IMAGE)
      return reply(400, { error: "Bad request." });

    const limiter = env.LIMITER.get(env.LIMITER.idFromName("all"));
    const count = async action => (await limiter.fetch("https://limiter/", {
      method: "POST", body: JSON.stringify({ action, user, limit: Number(env.DAILY_LIMIT) })
    })).json();

    const claim = await count("claim");
    if (!claim.ok) return reply(429, { error: claim.error });

    try {
      const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent", {
        method: "POST",
        headers: { "content-type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify({ contents: [{ parts: [
          { inline_data: { mime_type: "image/jpeg", data: image } },
          { text: PROMPTS[kind] }
        ]}]})
      });
      if (!res.ok) throw new Error();
      const data = await res.json();
      const text = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
      if (!text) throw new Error();
      return reply(200, { text });
    } catch {
      await count("refund"); // a failed read doesn't use up the free go
      return reply(502, { error: "The photo reader failed. Please try again." });
    }
  }
};

// One object counts everything, so two requests can't both take the last use
export class Limiter {
  constructor(state) { this.storage = state.storage; }
  async fetch(request) {
    const { action, user, limit } = await request.json();
    return this.storage.transaction(async tx => {
      const day = "day:" + new Date().toISOString().slice(0, 10);
      const used = (await tx.get("user:" + user)) || 0;
      const today = (await tx.get(day)) || 0;
      if (action === "refund") {
        await tx.put("user:" + user, Math.max(0, used - 1));
        return Response.json({ ok: true }); // the daily total still counts it
      }
      if (used >= USES_PER_USER) return Response.json({ ok: false, error: "You've used your free read. Add your own key in Settings." });
      if (today >= limit) return Response.json({ ok: false, error: "Today's free reads have run out. Try again tomorrow." });
      await tx.put("user:" + user, used + 1);
      await tx.put(day, today + 1);
      return Response.json({ ok: true });
    });
  }
}
