import { NextResponse } from "next/server";

export const runtime = "nodejs";

function localBrief(text: string): string {
  const trimmed = text.replace(/\s+/g, " ").trim();
  const snippet =
    trimmed.length > 600 ? `${trimmed.slice(0, 600).trim()}…` : trimmed;
  return [
    "EXECUTIVE SUMMARY (offline / demo mode)",
    "",
    "• Context: " + (snippet || "(no text provided)"),
    "",
    "• Why it matters for Renesas: cross-check against CSRD / supply-chain due diligence / investor climate expectations.",
    "",
    "• Suggested next steps:",
    "  1) Tag issue owner (Sustainability + Legal or Procurement as appropriate).",
    "  2) Add hard dates for data collection from HR, Procurement, and operations.",
    "  3) Align narrative with latest peer CR / 10-K language where relevant.",
    "",
    "Set OPENAI_API_KEY for full AI summarization.",
  ].join("\n");
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const text =
    typeof body === "object" && body !== null && "text" in body
      ? String((body as { text: unknown }).text ?? "")
      : "";

  if (!text.trim()) {
    return NextResponse.json({ error: "Missing text" }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ brief: localBrief(text) });
  }

  try {
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        temperature: 0.3,
        messages: [
          {
            role: "system",
            content:
              "You help Renesas Electronics sustainability leadership. Given raw input (news, regulation, or notes), produce a concise executive brief: 5-8 bullet points max. Use clear headings: Summary, Renesas relevance, Risks, Recommended early actions (name functions: HR, Procurement, Legal, IR where relevant). Be decision-oriented, not academic.",
          },
          {
            role: "user",
            content: text.slice(0, 120_000),
          },
        ],
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error("OpenAI error:", res.status, errText);
      return NextResponse.json(
        { brief: localBrief(text), error: "OpenAI request failed; showing offline brief." },
        { status: 200 }
      );
    }

    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const brief = data.choices?.[0]?.message?.content?.trim();
    if (!brief) {
      return NextResponse.json({ brief: localBrief(text) });
    }
    return NextResponse.json({ brief });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ brief: localBrief(text) });
  }
}
