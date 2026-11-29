import { encode as base64Encode } from "https://deno.land/std@0.168.0/encoding/base64.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

// Natural ElevenLabs voices per accent.
const VOICES: Record<string, string> = {
  "en-GB": "JBFqnCBsd6RMkjVDRZzb", // George (British)
  "en-US": "EXAVITQu4vr4xnSDxMaL", // Sarah (American)
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  try {
    const { text, accent } = await req.json();
    if (typeof text !== "string" || !text.trim()) return json({ error: "Missing text" }, 400);
    if (text.length > 4000) return json({ error: "Text too long" }, 400);
    const apiKey = Deno.env.get("ELEVENLABS_API_KEY");
    if (!apiKey) return json({ error: "Voice service is not connected" }, 500);
    const voiceId = VOICES[accent] ?? VOICES["en-GB"];

    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.55, similarity_boost: 0.75, style: 0.3, use_speaker_boost: true, speed: 1.0 },
      }),
    });
    if (!res.ok) {
      const details = await res.text();
      console.error(`ElevenLabs failed [${res.status}]: ${details}`);
      return json({ error: "Voice generation failed", status: res.status, details }, res.status);
    }
    const audio = base64Encode(await res.arrayBuffer());
    return json({ audioContent: audio });
  } catch (e) {
    console.error("listening-tts error", e);
    return json({ error: e instanceof Error ? e.message : "Unknown error" }, 500);
  }
});
