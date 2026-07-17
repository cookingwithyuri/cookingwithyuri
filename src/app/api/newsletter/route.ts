/** §11 newsletter capture — proxies to Buttondown so the API key stays
 * server-side. Double opt-in is a Buttondown account setting, not something
 * this route controls. Requires BUTTONDOWN_API_KEY (see .env.example). */
export async function POST(request: Request) {
  const { email } = await request.json();

  if (typeof email !== "string" || !email.includes("@")) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const apiKey = process.env.BUTTONDOWN_API_KEY;
  if (!apiKey) {
    return Response.json(
      { error: "Newsletter signup isn't configured yet." },
      { status: 500 }
    );
  }

  const res = await fetch("https://api.buttondown.email/v1/subscribers", {
    method: "POST",
    headers: {
      Authorization: `Token ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email }),
  });

  if (!res.ok && res.status !== 409) {
    // 409 = already subscribed; treat as success rather than an error.
    return Response.json({ error: "Something went wrong, try again." }, { status: 502 });
  }

  return Response.json({ ok: true });
}
