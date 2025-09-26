// client/src/components/Chatbot.jsx
import React, { useEffect, useRef, useState } from "react";
import { useAppContext } from "../context/AppContext";
// import { formatHUF } from "../lib/money";

// ———————————————————————————————————————————————————————————————
// Egyszerű "csak íjászat" témaszűrő a kliensen.
// normalize(): ékezetek eltávolítása + kisbetűsítés, hogy a találat keresés megbízható legyen.
// ALLOWED_KEYS: olyan kulcsszavak listája, amikre "íjászattal kapcsolatos" beszélgetésnek tekintjük.
// isArcheryQuestion(): true, ha a felhasználói szöveg bármelyik kulcsszót tartalmazza.
// ———————————————————————————————————————————————————————————————
const normalize = (s) =>
  (s || "").normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

const ALLOWED_KEYS = [
  // magyar kulcsszavak
  "ij", "ijasz", "ijaszat", "vesszo", "nyil", "tegez", "alkarvedo", "iranyzek",
  "stabilizator", "rest", "huzohossz", "huzosuly", "spine", "tollezes",
  "csigas", "recurve", "longbow", "vad", "ideg", "markolat", "kar",
  // angol / általános kulcsszavak
  "bow", "string", "arrow", "riser", "limb", "sight", "release", "anchor",
];

const isArcheryQuestion = (text) => {
  const t = normalize(text);
  return ALLOWED_KEYS.some((k) => t.includes(normalize(k)));
};

const Chatbot = ({ currentCategory }) => {
  // axios a backend /api/ai/chat hívásaihoz
  const { axios /*, navigate */ } = useAppContext();

  // UI állapotok
  const [open, setOpen] = useState(false);     // lebegő panel nyitva/zárva
  const [input, setInput] = useState("");      // szerkesztett üzenet
  const [thinking, setThinking] = useState(false); // "gondolkodom" (API hívás folyamatban)

  // chat-üzenetek listája (egyszerű {role, content} formátumban)
  const [messages, setMessages] = useState([
    {
      role: "bot",
      content:
        "Szia! Bátran tedd fel az íjászattal kapcsolatos kérdéseid. Ajánlást a Minden termék oldalon is kérhetsz. 🙂",
    },
  ]);

  // Görgetéshez kell, hogy új üzenetnél automatikusan alulra ugorjon
  const listRef = useRef(null);

  // autoscroll: minden üzenet- vagy open-változáskor a lista legaljára görgetünk
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  // Helper a bot szöveges üzeneteinek hozzáadásához
  const pushBotText = (text) => setMessages((m) => [...m, { role: "bot", content: text }]);

  // const pushBotRecommend = (prod, reason) =>
  //   setMessages((m) => [...m, { role: "bot", type: "recommend", product: prod, reason }]);

  // const askRecommend = async (message = "") => {
  //   try {
  //     setThinking(true);
  //     const body = {
  //       message: message || `Ajánlj terméket a(z) "${currentCategory}" kategóriából!`,
  //       filters: currentCategory ? { category: currentCategory } : {},
  //     };
  //     const { data } = await axios.post("/api/ai/recommend", body);
  //     if (data.success && data.recommended) {
  //       pushBotRecommend(data.recommended, data.reason);
  //     } else {
  //       pushBotText(data.message || "Most nem tudok ajánlani, próbáld újra.");
  //     }
  //   } catch (e) {
  //     pushBotText(e.message);
  //   } finally {
  //     setThinking(false);
  //   }
  // };

  // Üzenet küldése (enter vagy gomb)
  const send = async (e) => {
    e?.preventDefault?.();
    const text = input.trim();
    if (!text || thinking) return;

    // Felhasználói üzenet a listába
    setMessages((m) => [...m, { role: "user", content: text }]);
    setInput("");

    // ———————————————————————————————————————————————————————————————
    // AJÁNLÓ ÁG (jelenleg kikapcsolva)
    // Ha vissza akarod tenni:
    // if (currentCategory && /ajánl|ajanl/i.test(text)) {
    //   await askRecommend(text);
    //   return;
    // }
    // ———————————————————————————————————————————————————————————————

    // Egyszerű tartalomszűrés: csak íjászattal kapcsolatos üzenetek menjenek a /api/ai/chat felé.
    if (!isArcheryQuestion(text)) {
      pushBotText(
        "Sajnos csak íjászattal kapcsolatos kérdésekre tudok válaszolni. " +
          "Példák: „Milyen spine kell 45#-hoz 30'' hosszon?”, „Mit ajánlasz kezdő íjászoknak?”, „Melyik tegez illik vadászathoz?”"
      );
      return;
    }

    // Backend hívás a chat-re (válasz generálás)
    setThinking(true);
    try {
      const { data } = await axios.post("/api/ai/chat", { message: text });
      if (data?.success) {
        pushBotText(data.reply || "…");
      } else {
        pushBotText(data?.message || "Hopp, valami hiba történt.");
      }
    } catch (err) {
      pushBotText(err.message);
    } finally {
      setThinking(false);
    }
  };

  return (
    <>
      {/* Lebegő nyitó/bezáró gomb (jobb alsó sarok) */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-6 right-6 z-40 rounded-full px-5 py-3 font-medium shadow-lg transition
                   bg-primary text-white hover:bg-primary-dull focus:outline-none focus:ring-2 focus:ring-primary/50"
        aria-label={open ? "Chat bezárása" : "Chat megnyitása"}
      >
        {open ? "Bezár" : "Chat"}
      </button>

      {/* Panel (csak ha open = true) */}
      {open && (
        <div
          className="fixed bottom-24 right-6 z-40 w-[22rem] max-w-[calc(100vw-2rem)]
                     rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden flex flex-col
                     max-h-[70vh]"
        >
          {/* Fejléc (jelenleg az ajánló gomb ki van véve) */}
          <div className="flex items-center justify-between gap-2 px-4 py-3 bg-primary text-white">
            <h3 className="font-semibold">GreenArrow – Chat</h3>

            {/*
            {!!currentCategory && (
              <button
                onClick={() => askRecommend()}
                className="rounded-lg bg-white/10 px-3 py-1 text-sm hover:bg-white/15"
                title={`Ajánló a(z) "${currentCategory}" kategóriából`}
              >
                Ajánló: {currentCategory}
              </button>
            )}
            */}
          </div>

          {/* Üzenetek listája – görgethető tartalom */}
          <div ref={listRef} className="flex-1 overflow-y-auto px-3 py-3 space-y-2 bg-white">
            {messages.map((m, i) => {
              // ——————————————————————————————————————————————
              // KIKAPCSOLT AJÁNLÓ KÁRTYA MINTA (UI):
              // if (m.role === "bot" && m.type === "recommend") {
              //   const p = m.product || {};
              //   const price = p.offerPrice ?? p.price ?? 0;
              //   const cat = encodeURIComponent((p.category || "").toLowerCase());
              //   return (
              //     <div key={i} className="mr-auto max-w-full rounded-2xl bg-gray-100 p-3 text-sm text-gray-900">
              //       <div className="font-medium">{p.name || "Termék"}</div>
              //       <div className="text-gray-600 text-xs mt-0.5">
              //         {formatHUF(price)} • {p.category || "-"}
              //       </div>
              //       {m.reason && <div className="text-gray-500 text-xs mt-1">{m.reason}</div>}
              //       <div className="mt-2">
              //         <button
              //           onClick={() => navigate(`/products/${cat}/${p._id}`)}
              //           className="rounded-lg border border-primary text-primary px-3 py-1.5 text-xs hover:bg-primary/10"
              //         >
              //           Megnézem
              //         </button>
              //       </div>
              //     </div>
              //   );
              // }
              // ——————————————————————————————————————————————

              const isUser = m.role === "user";
              return (
                <div
                  key={i}
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                    isUser ? "ml-auto bg-primary text-white" : "mr-auto bg-gray-100 text-gray-900"
                  }`}
                >
                  {m.content}
                </div>
              );
            })}

            {/* "Gondolkodom…" jelzés a backend hívás idejére */}
            {thinking && (
              <div className="mr-auto flex items-center gap-2 rounded-2xl bg-gray-100 px-3 py-2 text-sm text-gray-700">
                <span className="inline-block h-3 w-3 animate-ping rounded-full bg-gray-500"></span>
                Gondolkodom…
              </div>
            )}
          </div>

          {/* Input-sáv: Enter = küldés (Shift+Enter = sortörés) */}
          <form onSubmit={send} className="border-t border-gray-200 bg-white">
            <div className="flex items-end gap-2 p-2">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(e);
                  }
                }}
                rows={1}
                // placeholder={currentCategory ? `Kérj ajánlást a(z) "${currentCategory}" kategóriára…` : "Írj ide…"}
                placeholder="Írj ide…"
                className="min-h-[2.75rem] max-h-28 flex-1 resize-none rounded-xl border border-gray-300 px-3 py-2
                           outline-none focus:border-primary focus:ring-1 focus:ring-primary/40"
              />
              <button
                type="submit"
                disabled={!input.trim() || thinking}
                className="rounded-xl px-4 py-2 font-medium transition
                           bg-primary text-white hover:bg-primary-dull disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Küld
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;
