// One Unsplash photo for a search, with what the credit line needs. The key stays on the server.
// No key, no match or an Unsplash error = null, and the card keeps the placeholder art.
const UTM = "?utm_source=for_the_curious&utm_medium=referral"; // Unsplash asks for these on credit links

// The search is in the path (/api/photo/octopus), not ?q=: Netlify's CDN cache ignores the query string.
export async function GET(_req: Request, { params }: { params: Promise<{ q: string }> }) {
  let q = (await params).q;
  try { q = decodeURIComponent(q); } catch {} // in case it arrives still encoded
  q = q.trim().slice(0, 100);
  const key = process.env.UNSPLASH_ACCESS_KEY;
  if (!q || !key) return Response.json(null);
  const res = await fetch(`https://api.unsplash.com/search/photos?per_page=1&content_filter=high&query=${encodeURIComponent(q)}`, {
    headers: { Authorization: `Client-ID ${key}`, "Accept-Version": "v1" },
  }).catch(() => null);
  if (!res?.ok) return Response.json(null, { status: 502 }); // e.g. over the 50 requests/hour of demo mode
  const p = (await res.json()).results?.[0];
  // ponytail: same search = same photo for a week from the CDN, to stay under the hourly limit.
  const headers = { "Cache-Control": "public, max-age=86400, s-maxage=604800" };
  if (!p) return Response.json(null, { headers });
  return Response.json({
    url: p.urls.regular, // hotlinked from Unsplash, as their guidelines require
    name: p.user.name,
    profile: p.user.links.html + UTM,
    unsplash: "https://unsplash.com/" + UTM,
  }, { headers });
}
