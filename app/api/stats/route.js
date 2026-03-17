/**
 * BMW BI Dashboard — /api/stats
 * Calls the DB microserver directly for KPI aggregates.
 * (Faster than routing through n8n for a simple GET.)
 */

const DB_SERVER_URL = process.env.DB_SERVER_URL;
const DB_API_TOKEN  = process.env.DB_API_TOKEN || '';

const FALLBACK = {
  avg_price: '£22,733',
  total: '10,781',
  avg_mpg: '56.4',
  avg_mileage: '25,497',
  _source: 'fallback',
};

export async function GET() {
  if (!DB_SERVER_URL) {
    return Response.json(FALLBACK);
  }

  try {
    const res = await fetch(`${DB_SERVER_URL}/stats`, {
      headers: DB_API_TOKEN ? { Authorization: `Bearer ${DB_API_TOKEN}` } : {},
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) return Response.json(FALLBACK);

    const data = await res.json();
    return Response.json(data);
  } catch {
    return Response.json(FALLBACK);
  }
}
