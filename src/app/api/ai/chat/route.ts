import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const chatRequestSchema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant', 'system']),
        content: z.string().min(1).max(4000),
      })
    )
    .min(1)
    .max(40),
  wardrobeContext: z
    .object({
      userName: z.string().optional(),
      totalItems: z.number().nonnegative().optional(),
      categories: z.record(z.string(), z.array(z.string())).optional(),
      styleProfile: z
        .object({
          preferredStyles: z.array(z.string()).optional(),
          preferredColors: z.array(z.string()).optional(),
          styleGoal: z.string().optional(),
          styleScore: z.number().optional(),
        })
        .optional(),
    })
    .optional(),
});

function pickItem(list: string[] | undefined, keywords: string[], fallback: string): string {
  if (!list || list.length === 0) return fallback;
  const found = list.find((name) =>
    keywords.some((kw) => name.toLowerCase().includes(kw))
  );
  return found || list[0];
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.json();
    const parsed = chatRequestSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid chat request payload', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { messages, wardrobeContext } = parsed.data;
    const userMessage = messages[messages.length - 1].content;
    const lower = userMessage.toLowerCase();

    const geminiKey = process.env.GEMINI_API_KEY || process.env.AI_PROVIDER_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (geminiKey && geminiKey.trim() !== '') {
      try {
        const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
        const prompt = `You are VASTYLE, an elite personal AI fashion stylist for modern, minimal, and smart-casual styling.
You have access to the user's digitized wardrobe:
${JSON.stringify(wardrobeContext || {}, null, 2)}

User question: "${userMessage}"

Provide tailored, sophisticated, actionable fashion advice referencing specific items they actually own wherever possible. Do not invent items not in their wardrobe.
Keep the tone editorial, confident, concise, and helpful. Use clean bullet points where appropriate.`;

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': geminiKey,
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
            }),
          }
        );

        if (geminiRes.ok) {
          const data = await geminiRes.json();
          const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;
          if (reply) {
            return NextResponse.json({ reply });
          }
        }
      } catch (err) {
        console.warn('Gemini call failed, falling back to local stylist engine', err);
      }
    }

    if (openaiKey && openaiKey.trim() !== '') {
      try {
        const openAiRes = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: 'gpt-4o-mini',
            messages: [
              {
                role: 'system',
                content: `You are VASTYLE, an elite personal AI stylist. Tailor all advice strictly to the user's digitized wardrobe: ${JSON.stringify(wardrobeContext || {})}`,
              },
              ...messages,
            ],
          }),
        });

        if (openAiRes.ok) {
          const data = await openAiRes.json();
          const reply = data.choices?.[0]?.message?.content;
          if (reply) {
            return NextResponse.json({ reply });
          }
        }
      } catch (err) {
        console.warn('OpenAI call failed, falling back to local stylist engine', err);
      }
    }

    // Dynamic Local Stylist Engine grounded in the user's actual inventory
    const cats = wardrobeContext?.categories || {};
    const tops = cats.tops || [];
    const bottoms = cats.bottoms || [];
    const shoes = cats.shoes || [];
    const outerwear = cats.outerwear || [];
    const accessories = cats.accessories || [];

    const clientName = wardrobeContext?.userName || 'there';
    const totalItems = wardrobeContext?.totalItems ?? (tops.length + bottoms.length + shoes.length + outerwear.length + accessories.length);
    const styleScore = wardrobeContext?.styleProfile?.styleScore;
    const preferredStyles = wardrobeContext?.styleProfile?.preferredStyles?.join(', ') || 'Smart Casual & Minimal';

    let reply = '';

    if (totalItems === 0) {
      reply = `Your wardrobe is currently empty! Add a few tops, bottoms, and shoes using **Add Clothes**, and I will build tailored outfits strictly from the pieces you own.`;
    } else if (lower.includes('date') || lower.includes('dinner')) {
      const top = pickItem(tops, ['oxford', 'shirt', 'polo'], 'your cleanest crisp shirt');
      const bottom = pickItem(bottoms, ['navy trousers', 'trouser', 'dark blue', 'black'], 'your darkest tailored bottom');
      const layer = pickItem(outerwear, ['olive overshirt', 'bomber', 'overshirt', 'jacket'], 'your structured outer layer');
      const shoe = pickItem(shoes, ['loafer', 'brown', 'sneaker'], 'your sharpest pair of shoes');
      const acc = pickItem(accessories, ['watch', 'bracelet', 'chain'], 'a minimal watch');

      reply = `For an evening dinner date, aim for effortless polish using what you own:

✨ **Recommended Outfit from Your Wardrobe:**
• **Top:** ${top} (leave the top buttons relaxed and roll cuffs once if it's a button-down).
• **Bottom:** ${bottom}.
${outerwear.length > 0 ? `• **Layer (if chilly):** ${layer}.\n` : ''}• **Footwear:** ${shoe}.
${accessories.length > 0 ? `• **Finishing Detail:** ${acc}.\n` : ''}
💡 **Stylist Secret:** Stick to 2–3 harmonious tones and let footwear texture elevate the silhouette.`;
    } else if (lower.includes('office') || lower.includes('work') || lower.includes('meeting')) {
      const top = pickItem(tops, ['light blue', 'oxford', 'white', 'shirt'], 'a crisp button-down');
      const bottom = pickItem(bottoms, ['grey trousers', 'beige chinos', 'navy trousers', 'trouser'], 'tailored trousers');
      const layer = pickItem(outerwear, ['bomber', 'overshirt', 'denim jacket'], 'a clean jacket');
      const shoe = pickItem(shoes, ['formal', 'loafer', 'white sneakers'], 'structured footwear');
      const acc = pickItem(accessories, ['belt', 'watch'], 'a matching belt & watch');

      reply = `Here is a sharp Smart-Casual office look built from your ${totalItems}-piece closet:

👔 **The Modern Workday Formula:**
• **Base:** ${top}.
• **Trousers:** ${bottom}.
${outerwear.length > 0 ? `• **Layer:** ${layer}.\n` : ''}• **Footwear:** ${shoe}.
${accessories.length > 0 ? `• **Accessory:** ${acc}.\n` : ''}
💡 **Proportion Tip:** Keep trouser breaks minimal over your footwear so the vertical line stays sharp and modern.`;
    } else if (lower.includes('overshirt')) {
      const layer = pickItem(outerwear, ['overshirt'], pickItem(tops, ['overshirt'], 'your overshirt'));
      const tee1 = pickItem(tops, ['white regular', 'white', 't-shirt'], 'a clean white tee');
      const tee2 = pickItem(tops, ['beige', 'grey', 'black'], 'a neutral crewneck');
      const b1 = pickItem(bottoms, ['black straight', 'black', 'jeans'], 'dark jeans');
      const b2 = pickItem(bottoms, ['beige chinos', 'dark blue', 'cargo'], 'earthy chinos or denim');
      const s1 = pickItem(shoes, ['white sneakers', 'sneaker'], 'clean sneakers');
      const s2 = pickItem(shoes, ['loafer', 'brown'], 'brown loafers');

      reply = `Your **${layer}** is a standout layering anchor. Here are 3 sharp ways to wear it:

1. **Weekend Minimal:**
   • ${tee1} + ${b1} + ${s1}. Wear it open as a relaxed third layer.

2. **Warm Earth-Tone Contrast:**
   • ${tee2} + ${b2} + ${s2}. Tonal warmth looks intentional without loud prints.

3. **Sharp Casual Friday:**
   • Button the middle two buttons over a fitted top with your cleanest trousers.`;
    } else if (lower.includes('chino') && lower.includes('shoe')) {
      const chino = pickItem(bottoms, ['beige chino', 'chino'], 'your chinos');
      const shoeMatches = shoes.slice(0, 3);

      reply = `**${chino}** pairs remarkably well across formality levels. From your closet:

👞 **Best Footwear Pairings:**
${shoeMatches.map((s, i) => `${i + 1}. **${s}**`).join('\n')}

⚠️ **Style Rule:** Avoid glossy black formal dress shoes with light beige chinos—the contrast reads too stark. Stick to white minimalist sneakers or brown leather.`;
    } else if (lower.includes('streetwear') || lower.includes('casual') || lower.includes('weekend')) {
      const top = pickItem(tops, ['oversized', 'black', 't-shirt'], 'a relaxed tee');
      const bottom = pickItem(bottoms, ['cargo', 'straight', 'jeans'], 'relaxed bottoms');
      const layer = pickItem(outerwear, ['hoodie', 'denim jacket', 'overshirt'], 'an open layer');
      const shoe = pickItem(shoes, ['black sneakers', 'white sneakers', 'sneaker'], 'low-top sneakers');
      const acc = pickItem(accessories, ['sunglasses', 'chain', 'bracelet'], 'a subtle accessory');

      reply = `Here is a balanced weekend streetwear silhouette using your actual pieces:

• **Top:** ${top}
• **Bottom:** ${bottom}
${outerwear.length > 0 ? `• **Optional Layer:** ${layer}\n` : ''}• **Footwear:** ${shoe}
${accessories.length > 0 ? `• **Accent:** ${acc}\n` : ''}
💡 **Rule of Halves:** Balance boxy tops with straight or relaxed bottoms to keep proportions clean.`;
    } else if (lower.includes('weather') || lower.includes('rain') || lower.includes('cold') || lower.includes('winter')) {
      const base = pickItem(tops, ['white', 'grey', 't-shirt'], 'a breathable base tee');
      const outer = pickItem(outerwear, ['bomber', 'denim jacket', 'hoodie', 'overshirt'], 'your warmest jacket');
      const bottom = pickItem(bottoms, ['dark blue', 'jeans', 'trousers'], 'heavyweight denim or trousers');
      const shoe = pickItem(shoes, ['brown casual', 'loafer', 'black'], 'sturdier leather footwear');

      reply = `For cooler or unpredictable weather, rely on structured layering:

🧥 **3-Layer Formula:**
• **Base:** ${base}
• **Outer Shield:** ${outer}
• **Bottom:** ${bottom}
• **Footwear:** ${shoe}`;
    } else if (lower.includes('travel') || lower.includes('pack') || lower.includes('trip')) {
      const packTops = tops.slice(0, 3).join(', ') || '3 neutral tops';
      const packBottoms = bottoms.slice(0, 2).join(', ') || '2 versatile bottoms';
      const packLayer = outerwear[0] || '1 packable outer layer';
      const packShoes = shoes.slice(0, 2).join(' + ') || '2 pairs of shoes';
      const combos = Math.max(1, Math.min(tops.length, 3)) * Math.max(1, Math.min(bottoms.length, 2)) * Math.max(1, Math.min(shoes.length, 2));

      reply = `Here is a **5-Day Carry-On Capsule** built from your closet:

🧳 **Packing List:**
• **Tops (3):** ${packTops}
• **Bottoms (2):** ${packBottoms}
${outerwear.length > 0 ? `• **Layer (1):** ${packLayer} (wear in transit to save luggage space)\n` : ''}• **Footwear (2):** ${packShoes}

✨ **Outcome:** These pieces yield **${combos} distinct outfit combinations**! Try the full **Capsule & Travel** planner for a day-by-day checklist.`;
    } else {
      const sampleTop = tops[0] || 'your favorite shirt';
      const sampleBottom = bottoms[0] || 'tailored bottoms';
      const sampleShoe = shoes[0] || 'clean sneakers';

      reply = `Based on your closet (**${clientName}**, ${totalItems} items, ${preferredStyles}${styleScore ? `, Style Score **${styleScore}/100**` : ''}):

🎯 **Quick Pairing Formula:**
Try **${sampleTop}** + **${sampleBottom}** + **${sampleShoe}** for a clean, effortless baseline.

✨ **3 Golden Principles:**
1. **The 3-Color Rule:** Keep each outfit to 3 or fewer core colors.
2. **Texture Contrast:** Mix smooth poplin/cotton with twill, denim, or leather.
3. **Footwear First:** Anchor formality with the shoe, then balance your top and bottom within ±2 formality points.

Ask me about any occasion (Dinner, Office, Travel, Weekend) or a specific piece in your wardrobe!`;
    }

    return NextResponse.json({ reply });
  } catch (error: unknown) {
    console.error('AI chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process AI stylist consultation' },
      { status: 500 }
    );
  }
}
