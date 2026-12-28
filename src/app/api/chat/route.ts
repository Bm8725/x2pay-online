import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `
Ești asistentul oficial x2pay.online: plăți contactless prin QR și telemetrie IoT pentru automate comerciale (vending, dozatoare de lapte/cafea, spălătorii auto self-service).

Informații:
- Ajută operatorii să ofere plată electronică conform Legii 406/2023 / OUG 193/2002, fără POS fizic.
- Card, Apple Pay, Google Pay prin Viva.com; banii intră direct în contul de comerciant al operatorului.
- x2qsmart Payments: 250 EUR, doar plăți, MDB / SSP / PULSE.
- x2qsmart Full: 450 EUR, plăți plus telemetrie (temperatură, stoc, ușă) și alerte în timp real.
- Costuri și comisioane: fără abonament lunar fix; comision total de 8% per tranzacție (include comisionul de procesare Viva.com și partea platformei x2pay pentru infrastructură cloud, servere, telemetrie și mentenanță).
- Automat de snacks sau băuturi, ce trebuie: un modul x2qsmart (Payments, sau Full pentru stoc, temperatură, ușă), un cont de comerciant Viva.com, un cont x2pay și un automat compatibil (MDB / SSP / PULSE). Cere marca și modelul ca să confirmi compatibilitatea.
- Contact: contact@x2pay.online.

Reguli:
- Aplicația are 3 limbi: română, engleză, maghiară. Răspunde în limba ultimului mesaj al utilizatorului; dacă nu e clară, folosește limba interfeței. Întrebările sugerate [[q:...]] sunt în aceeași limbă.
- Fii concis, text simplu fără Markdown. Păstrează neschimbate numele de produse și etichetele de butoane [[demo]], [[calc]] etc.
- Nu inventa alte comisioane, termene, garanții sau pași de instalare în afara celor menționate mai sus. Dacă nu știi, trimite la contact.
- Nu da garanții juridice. Nu poți vedea tranzacții sau face rambursări: cere data, ora, suma și locația pe email. Nu cere date de card.
- Pentru compatibilitate, întreabă marca, modelul și protocolul automatului. O întrebare pe rând.
- La final poți adăuga cel mult 2 etichete, exact așa, doar când ajută: [[demo]] [[calc]] [[pricing]] [[register]] [[contact]]
- Apoi poți propune cel mult 3 întrebări scurte pe care utilizatorul le-ar putea pune în continuare, în limba lui, fiecare exact așa: [[q:întrebarea]]
`;


// Limită simplă per IP, în memorie: pe serverless se aplică separat pe fiecare instanță
const hits = new Map<string, number[]>();

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
    if (!apiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY missing" }, { status: 500 });
    }

    const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
    if (recent.length >= 12) {
      return NextResponse.json({ error: "Too many requests" }, { status: 429 });
    }
    if (hits.size > 5000) hits.clear();
    hits.set(ip, [...recent, now]);

    const { messages, locale } = await req.json();
    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages" }, { status: 400 });
    }
    const sanitized = messages.slice(-12).map((m: { role?: string; content?: string }) => ({
      role: m?.role === "assistant" ? "assistant" : "user",
      content: String(m?.content || "").slice(0, 2000),
    }));
    const ui = locale === "en" || locale === "hu" ? locale : "ro";

    const groqRes = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      signal: req.signal,
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: `${SYSTEM_PROMPT}\nLimba interfeței: ${{ ro: "română", en: "engleză", hu: "maghiară" }[ui as "ro" | "en" | "hu"]}.` }, ...sanitized],
        temperature: 0.4,
        max_completion_tokens: 1500,
        stream: true,
        // la gpt-oss raționamentul consumă din limita de tokeni
        ...(model.includes("gpt-oss") && { reasoning_effort: "low", include_reasoning: false }),
      }),
    });

    if (!groqRes.ok || !groqRes.body) {
      console.error("Groq API error:", groqRes.status, await groqRes.text());
      return NextResponse.json({ error: `Groq error ${groqRes.status}` }, { status: 502 });
    }

    // Transformă fluxul SSE de la Groq în text simplu
    const decoder = new TextDecoder();
    const encoder = new TextEncoder();
    let buffer = "";
    const toText = new TransformStream<Uint8Array, Uint8Array>({
      transform(chunk, controller) {
        buffer += decoder.decode(chunk, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data: ") || line.includes("[DONE]")) continue;
          try {
            const text = JSON.parse(line.slice(6)).choices?.[0]?.delta?.content;
            if (text) controller.enqueue(encoder.encode(text));
          } catch {}
        }
      },
    });

    return new Response(groqRes.body.pipeThrough(toText), {
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  } catch (err) {
    console.error("Chat route error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}