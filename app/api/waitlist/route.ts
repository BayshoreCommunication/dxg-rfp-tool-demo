import { NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  let body: { email?: unknown; source?: unknown; company?: unknown };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  // Honeypot field for simple automated submissions.
  if (typeof body.company === "string" && body.company.length > 0) {
    return NextResponse.json({ ok: true });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const source = typeof body.source === "string" ? body.source.slice(0, 80) : "unknown";

  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const webhookUrl = process.env.WAITLIST_WEBHOOK_URL?.trim();
  const webhookSecret = process.env.WAITLIST_WEBHOOK_SECRET?.trim();

  if (!webhookUrl) {
    if (process.env.NODE_ENV !== "production") {
      return NextResponse.json({ ok: true, mode: "demo" });
    }
    return NextResponse.json(
      { error: "The waitlist service is not configured." },
      { status: 503 },
    );
  }

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(webhookSecret ? { Authorization: `Bearer ${webhookSecret}` } : {}),
      },
      body: JSON.stringify({ email, source, submittedAt: new Date().toISOString() }),
      cache: "no-store",
    });

    if (!response.ok) throw new Error("Webhook rejected submission");
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "The waitlist service is temporarily unavailable." },
      { status: 502 },
    );
  }
}
