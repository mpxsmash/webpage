// GET /api/tournament?slug=dageki-4  →  Tournament (shared/types.ts)
// Función serverless de Vercel; en local la monta vite.config.ts.
import { ALLOWED_SLUGS } from '../shared/seasons.js';
import { StartggError, fetchTournament } from './_lib/startgg.js';

function json(body: unknown, status: number, cache = false): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      // La CDN de Vercel guarda la respuesta 10 min y sirve la vieja mientras refresca.
      'Cache-Control': cache ? 'public, s-maxage=600, stale-while-revalidate=86400' : 'no-store',
    },
  });
}

export async function GET(request: Request): Promise<Response> {
  const slug = new URL(request.url).searchParams.get('slug') ?? '';
  if (!ALLOWED_SLUGS.has(slug)) return json({ error: 'slug_not_allowed' }, 400);

  const token = process.env.STARTGG_TOKEN;
  if (!token) {
    console.error('[api/tournament] falta STARTGG_TOKEN (ver .env.example)');
    return json({ error: 'no_token' }, 503);
  }

  try {
    const tournament = await fetchTournament(token, slug);
    if (!tournament) return json({ error: 'not_found' }, 404);
    return json(tournament, 200, true);
  } catch (error) {
    const status = error instanceof StartggError ? error.status : 500;
    console.error(`[api/tournament] ${slug}:`, error);
    return json({ error: 'startgg_failed' }, status);
  }
}
