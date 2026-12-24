import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `
Ești asistentul oficial x2pay.online — platformă de plăți contactless prin QR și telemetrie IoT pentru automate comerciale (vending, dozatoare de lapte/cafea, spălătorii auto self-service).

Informații cheie despre x2pay.online:
- Conformitate legală: Ajută operatorii să respecte obligația legală din România (Legea 406/2023 / OUG 193/2002) și normele europene (PSD2) de a oferi o alternativă electronică de plată la automatele comerciale, fără POS-uri fizice scumpe.
- Procesare plăți: Integrare directă cu Viva.com (Apple Pay, Google Pay, card bancar). Banii intră direct în contul de comerciant al operatorului, fără intermediari.
- Hardware IoT: Modulul propriu x2qsmart (MDB / Pulse / GPRS / GPS) plug-and-play, cu telemetrie în timp real prin broker MQTT EMQX (temperatură, stoc, ușă deschisă, semnal GSM, locație GPS).
- Costuri: Fără abonament lunar fix pe aparat; comision transparent per tranzacție procesată.
- Contact: contact@x2pay.online sau prin formularul de pe pagina Contact.

Reguli de răspuns:
- Răspunde în limba în care scrie utilizatorul (Română, Engleză sau Maghiară).
- Fii concis, profesionist și orientat spre soluții concrete.
`;

export async function POST(req: Request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

    if (!apiKey) {
      return NextResponse.json({ error: "GROQ_API_KEY missing" }, { status: 500 });
    }

    const { messages } = await req.json();
    if (!Array.isArray(messages)) {
      return NextResponse.json({ error: "Invalid messages" }, { status: 400 });
    }

    const sanitized = messages.slice(-12).map((m: { role: string; content: string }) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: String(m.content || "").slice(0, 2000),
    }));

const groqEndpoint = "https://api.groq.com/openai/v1/chat/completions";


    const groqRes = await fetch(groqEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...sanitized],
        temperature: 0.4,
        max_tokens: 700,
      }),
    });

    if (!groqRes.ok) {
      const errText = await groqRes.text();
      console.error("Groq API error:", groqRes.status, errText);
      return NextResponse.json(
        { error: `Groq error ${groqRes.status}` },
        { status: 502 }
      );
    }

    const data = await groqRes.json();
    const reply = data.choices?.[0]?.message?.content?.trim() || "";

    return NextResponse.json({ reply });
  } catch (err) {
    console.error("Chat route error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
