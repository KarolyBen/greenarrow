// server/controllers/aiController.js
import Product from "../models/Product.js";

// ————————————————————————————————————————————————
// Egyszerű chat (Gemini proxy)
// - Vár: { message, file? } a body-ban
// - Válasz: { success, reply | message }
// Megjegyzés: Node 18+ alatt a fetch globális; ha nem, import('node-fetch') kell.
// ————————————————————————————————————————————————
export const chatGemini = async (req, res) => {
  try {
    const { message, file } = req.body || {};

    // Üres üzenet – gyors visszatérés
    if (!message?.trim()) {
      return res.json({ success: true, reply: "Írj egy üzenetet 🙂" });
    }

    // Gemini "contents" formátum (szöveg + opcionális inline kép/fájl)
    const contents = [
      {
        role: "user",
        parts: [
          { text: message },
          ...(file?.data
            ? [{ inline_data: { data: file.data, mime_type: file.mime_type } }]
            : []),
        ],
      },
    ];

    // ENV kulcs ellenőrzése – jobb hibaüzenet
    if (!process.env.GEMINI_API_KEY) {
      return res
        .status(500)
        .json({ success: false, message: "Hiányzó GEMINI_API_KEY" });
    }

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent" +
      `?key=${process.env.GEMINI_API_KEY}`;

    // (OPCIONÁLIS) timeout védelem AbortController-rel
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 15_000);

    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents,
        // pl. alacsonyabb kreativitás:
        // generationConfig: { temperature: 0.3 }
      }),
    });
    clearTimeout(t);

    const data = await resp.json();
    if (!resp.ok) {
      const msg = data?.error?.message || "AI hiba";
      return res.status(502).json({ success: false, message: msg });
    }

    // A legtöbb esetben a text részeket kell összefűzni
    const text =
      (data?.candidates?.[0]?.content?.parts
        ?.map((p) => p?.text)
        .filter(Boolean)
        .join("\n")
        .trim()) || "…";

    return res.json({ success: true, reply: text });
  } catch (e) {
    // abort eset: DOMException 'The operation was aborted.'
    return res.status(500).json({ success: false, message: e.message });
  }
};

// ————————————————————————————————————————————————
// Termékajánló (LLM + fallback)
// - Vár: { message?, filters? } a body-ban (pl. {category})
// - In-stock termékekből választ, LLM csak az ID-t és magyar indoklást ad
// - JSON kivonatolás védelemmel, fallback: legolcsóbb elérhető
// ————————————————————————————————————————————————
export const recommendProduct = async (req, res) => {
  try {
    const { message, filters } = req.body || {};

    // 1) Adatbázis lekérés – csak inStock, opcionálisan kategória
    const query = { inStock: true };
    if (filters?.category) query.category = filters.category;

    // Kisebb payload az LLM-nek: limit + projection
    const products = await Product.find(query)
      .limit(30)
      .select("_id name offerPrice price category image")
      .lean();

    if (!products.length) {
      return res.json({
        success: true,
        recommended: null,
        reason: "Nincs elérhető termék.",
      });
    }

    // 2) Szűk, determinisztikus prompt – csak JSON választ kérünk
    const prompt = `You are a product recommender for an archery shop.
Pick EXACTLY ONE product that best matches the user's needs.
Return ONLY JSON: {"productId": string|null, "reason": string }.
- "reason" MUST be Hungarian, concise, 1 sentence.
- If unsure, pick best value for money.

USER_MESSAGE:
${message || "Ajánlj nekem egy íjász terméket!"}

PRODUCTS:
${JSON.stringify(
  products.map((p) => ({
    id: String(p._id),
    name: p.name,
    price: p.offerPrice ?? p.price,
    category: p.category,
  }))
)}
`;

    if (!process.env.GEMINI_API_KEY) {
      return res
        .status(500)
        .json({ success: false, message: "Hiányzó GEMINI_API_KEY" });
    }

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent" +
      `?key=${process.env.GEMINI_API_KEY}`;

    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 20_000);

    const resp = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        // generationConfig: { temperature: 0.2 }
      }),
    });
    clearTimeout(t);

    const data = await resp.json();

    // 3) JSON kivonatolás – megengedő parser
    let text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    let pick = null;
    const jsonMatch = text.match(/\{[\s\S]*\}/); // az első {..} blokk
    if (jsonMatch) {
      try {
        pick = JSON.parse(jsonMatch[0]);
      } catch {
        // no-op: megyünk fallback-re
      }
    }

    // 4) Érvényesített választás + fallback (legolcsóbb in-stock)
    let chosen = null;
    let reason =
      typeof pick?.reason === "string" && pick.reason.trim()
        ? pick.reason.trim()
        : "Ár-érték alapján ezt a terméket ajánlom.";

    if (pick?.productId) {
      chosen = products.find((p) => String(p._id) === String(pick.productId));
    }

    if (!chosen) {
      // Legolcsóbb (offerPrice > price preferencia) – egyszerű heurisztika
      chosen = products
        .slice()
        .sort(
          (a, b) =>
            (a.offerPrice ?? a.price ?? Infinity) -
            (b.offerPrice ?? b.price ?? Infinity)
        )[0];
    }

    // Kép: legyen értelmes fallback (string vagy tömb első eleme)
    const img =
      Array.isArray(chosen?.image)
        ? (chosen.image.find(Boolean) || null)
        : (chosen?.image || null);

    return res.json({
      success: true,
      recommended: {
        _id: chosen._id,
        name: chosen.name,
        price: chosen.offerPrice ?? chosen.price,
        category: chosen.category,
        image: img,
      },
      reason,
    });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
};
