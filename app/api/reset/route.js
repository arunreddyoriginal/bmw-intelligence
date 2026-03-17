const DB_SERVER_URL = process.env.DB_SERVER_URL;

export async function POST() {
  if (!DB_SERVER_URL) {
    return Response.json({ error: true, message: 'DB_SERVER_URL not configured' }, { status: 503 });
  }

  try {
    const res = await fetch(`${DB_SERVER_URL}/reset-to-bmw`, {
      method: 'POST',
      signal: AbortSignal.timeout(30_000),
    });
    const data = await res.json();
    return Response.json(data);
  } catch (err) {
    return Response.json({ error: true, message: err.message }, { status: 503 });
  }
}