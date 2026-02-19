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
    const { aiArtist, aiSongs, userPick, history, roundNumber } =
      await req.json();

    if (!aiArtist || !aiSongs?.length || !userPick) {
      return new Response(
        JSON.stringify({ error: "Missing required data" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const availableSongs = aiSongs
      .map((s: { name: string; albumName: string }) => `- ${s.name} (${s.albumName})`)
      .join("\n");

    const historyText =
      history?.length > 0
        ? history
            .map(
              (r: {
                roundNumber: number;
                song1: { name: string };
                song2: { name: string };
                winner: number | null;
              }) =>
                `Round ${r.roundNumber}: ${r.song1?.name || "?"} vs ${r.song2?.name || "?"} → ${r.winner ? `Winner: ${r.winner}` : "pending"}`
            )
            .join("\n")
        : "No previous rounds.";

    const prompt = `You are the AI opponent in a music battle, controlling ${aiArtist.name}'s song picks. The user just played "${userPick.name}" by ${userPick.artistName}.

Round ${roundNumber} of 20.

Battle history:
${historyText}

Available songs for ${aiArtist.name}:
${availableSongs}

Pick the best strategic counter-song. Consider:
- Matching or contrasting the energy/theme of the user's pick
- Playing your strongest songs at key moments
- Saving bangers for later rounds if it's early

Return JSON with:
- "song_name": exact name from the available list
- "commentary": 1-2 sentence hype commentary about this matchup

Return ONLY valid JSON, no other text.`;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY!,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 1024,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Anthropic API error: ${err}`);
    }

    const result = await response.json();
    const text = result.content[0].text;

    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Failed to parse pick from Claude response");
    }

    const pick = JSON.parse(jsonMatch[0]);

    const song = aiSongs.find(
      (s: { name: string }) =>
        s.name.toLowerCase() === pick.song_name.toLowerCase()
    );

    return new Response(
      JSON.stringify({
        song: song || { name: pick.song_name, artistName: aiArtist.name },
        commentary: pick.commentary,
      }),
      {
        headers: {
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*",
        },
      }
    );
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
