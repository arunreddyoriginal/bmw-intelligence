/**
 * BMW BI Dashboard — /api/query
 * Proxies POST to the n8n webhook on PikaPods.
 */

const N8N_QUERY_URL = process.env.N8N_QUERY_URL;

export async function POST(request) {
  if (!N8N_QUERY_URL) {
    return Response.json(
      { error: true, message: 'N8N_QUERY_URL is not set. Add it in Vercel environment variables.' },
      { status: 503 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: true, message: 'Invalid JSON' }, { status: 400 });
  }

  const { query, history } = body;
  if (!query?.trim()) {
    return Response.json({ error: true, message: 'query field is required' }, { status: 400 });
  }

  let res;
  try {
    res = await fetch(N8N_QUERY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: query.trim(), history: history || [] }),
      signal: AbortSignal.timeout(60_000),
    });
  } catch (err) {
    return Response.json(
      { error: true, message: 'n8n (PikaPods) is unreachable. Check that your workflow is active.' },
      { status: 503 }
    );
  }

  let data;
  try {
    data = await res.json();
  } catch {
    return Response.json(
      { error: true, message: 'n8n returned a non-JSON response. Check the workflow execution log.' },
      { status: 502 }
    );
  }

  if (!res.ok) {
    return Response.json(
      { error: true, message: data?.message || `n8n error ${res.status}` },
      { status: res.status }
    );
  }

  return Response.json(data);
}

export async function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
