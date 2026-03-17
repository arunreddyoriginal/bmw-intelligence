/**
 * BMW BI Dashboard — /api/upload
 * Receives the CSV from the browser and forwards it to the DB microserver.
 * No Python, no local filesystem — fully Vercel-compatible.
 */

const DB_SERVER_URL = process.env.DB_SERVER_URL;
const DB_API_TOKEN  = process.env.DB_API_TOKEN || '';

export async function POST(request) {
  if (!DB_SERVER_URL) {
    return Response.json(
      { error: true, message: 'DB_SERVER_URL is not configured. Set it in Vercel environment variables.' },
      { status: 503 }
    );
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return Response.json({ error: true, message: 'Expected multipart/form-data' }, { status: 400 });
  }

  const file = formData.get('file');
  if (!file) {
    return Response.json({ error: true, message: 'No file field in form data' }, { status: 400 });
  }

  if (!file.name?.toLowerCase().endsWith('.csv')) {
    return Response.json({ error: true, message: 'Only CSV files are supported' }, { status: 400 });
  }

  // Forward to DB server
  const fwd = new FormData();
  fwd.append('file', file);

  let res;
  try {
    res = await fetch(`${DB_SERVER_URL}/upload-csv`, {
      method: 'POST',
      headers: DB_API_TOKEN ? { Authorization: `Bearer ${DB_API_TOKEN}` } : {},
      body: fwd,
      signal: AbortSignal.timeout(60_000),
    });
  } catch (err) {
    return Response.json(
      { error: true, message: `DB server unreachable: ${err.message}` },
      { status: 503 }
    );
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    return Response.json(
      { error: true, message: data.detail || data.message || `DB server error ${res.status}` },
      { status: res.status }
    );
  }

  return Response.json(data);
}
