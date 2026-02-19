import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const ANTHROPIC_API_KEY = Deno.env.get("ANTHROPIC_API_KEY");

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization",
      },
    });
  }

  try {
    const { artist1, artist2, songs1, songs2 } = await req.json();

    if (!artist1 || !artist2 || !songs1?.length || !songs2?.length) {
      return new Response(
        JSON.stringify({ error: "Missing artist or song data" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const songList1 = songs1
      .map((s: { name: string; albumName: string }) => `- ${s.name} (${s.albumName})`)
      .join("\n");
    const songList2 = songs2
      .map((s: { name: string; albumName: string }) => `- ${s.name} (${s.albumName})`)
      .join("\n");

    const prompt = `You are a music battle matchmaker. Given two artists and their song catalogs, pick the 20 best song pairings for a head-to-head battle. Each pairing should be interesting — match songs by theme, energy, era, or sonic contrast.

Artist 1: ${artist1.name}
Songs:
${songList1}

Artist 2: ${artist2.name}
Songs:
${songList2}

Return a JSON array of exactly 20 matchups. Each matchup has:
- "song1_name": exact song name from Artist 1's list
- "song2_name": exact song name from Artist 2's list
- "reasoning": brief 1-sentence explanation of why this is a good matchup

Do not repeat any song. Return ONLY valid JSON, no other text.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 4096,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Anthropic API error: ${err}`);
    }

    const result = await response.json();
    const text = result.content[0].text;

    // Parse the JSON from Claude's response
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (!jsonMatch) {
      throw new Error("Failed to parse matchups from Claude response");
    }

    const rawMatchups = JSON.parse(jsonMatch[0]);

    // Map song names back to full song objects
    const matchups = rawMatchups.map(
      (m: { song1_name: string; song2_name: string; reasoning: string }) => {
        const s1 = songs1.find(
          (s: { name: string }) =>
            s.name.toLowerCase() === m.song1_name.toLowerCase()
        );
        const s2 = songs2.find(
          (s: { name: string }) =>
            s.name.toLowerCase() === m.song2_name.toLowerCase()
        );
        return {
          song1: s1 || { name: m.song1_name, artistName: artist1.name },
          song2: s2 || { name: m.song2_name, artistName: artist2.name },
          reasoning: m.reasoning,
        };
      }
    );

    return new Response(JSON.stringify({ matchups }), {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: (err as Error).message }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
  }
});
