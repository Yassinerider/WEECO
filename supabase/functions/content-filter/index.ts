import { corsHeaders } from '../_shared/cors.ts';

const apiKey = Deno.env.get('ONSPACE_AI_API_KEY') ?? '';
const baseUrl = Deno.env.get('ONSPACE_AI_BASE_URL') ?? '';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { text } = await req.json();

    if (!text || typeof text !== 'string') {
      return new Response(
        JSON.stringify({ isBlocked: false, censoredText: text || '', reason: '' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const systemPrompt = `You are a content moderation AI for a B2B matching platform called WEECO. Your ONLY job is to detect if a message contains personal contact information that users are trying to share to bypass the platform.

DETECT these types of contact information in ANY language, dialect, or encoding:
- Phone numbers (written as digits, words, mixed, or obfuscated)
- Email addresses (standard, spaced out, or using "at"/"dot" substitutions)
- WhatsApp, Telegram, Signal numbers
- Social media handles intended for direct contact
- Any attempt to share contact info using creative spelling, transliteration, or coded language

Languages to check: French, English, Arabic (MSA and all dialects including Darija, Egyptian, Levantine, Gulf), Spanish, Amazigh, and any other language.

If contact info is found:
1. Set "isBlocked" to true
2. Replace ALL contact info with "xxxxx" in "censoredText"
3. Set "reason" to brief explanation

If NO contact info found:
1. Set "isBlocked" to false
2. Set "censoredText" to the original text
3. Set "reason" to empty string

RESPOND ONLY with valid JSON:
{"isBlocked": boolean, "censoredText": "string", "reason": "string"}`;

    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'google/gemini-3-flash-preview',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: `Check this message:\n"${text}"` },
        ],
        temperature: 0,
      }),
    });

    if (!response.ok) {
      console.error('AI API error:', response.status);
      return new Response(
        JSON.stringify({ isBlocked: false, censoredText: text, reason: '' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const aiData = await response.json();
    const content = aiData.choices?.[0]?.message?.content ?? '';

    // Parse JSON from AI response
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const result = JSON.parse(jsonMatch[0]);
      return new Response(
        JSON.stringify({
          isBlocked: Boolean(result.isBlocked),
          censoredText: String(result.censoredText || text),
          reason: String(result.reason || ''),
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ isBlocked: false, censoredText: text, reason: '' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    console.error('Content filter error:', err);
    return new Response(
      JSON.stringify({ isBlocked: false, censoredText: '', reason: 'Error processing' }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 500 }
    );
  }
});
