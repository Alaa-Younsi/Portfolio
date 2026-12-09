/**
 * GET /api/geo — the visitor's country, as Vercel's edge sees it, e.g.
 * { "country": "DZ" }. The /start cookie banner asks only visitors outside
 * Algeria. Nothing is stored or logged; the answer is never cached.
 */
export function GET(request: Request): Response {
  const header = request.headers.get("x-vercel-ip-country") ?? "";
  const country = /^[A-Z]{2}$/.test(header) ? header : null;
  return new Response(JSON.stringify({ country }), {
    headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" },
  });
}
