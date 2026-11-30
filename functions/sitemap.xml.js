export async function onRequest(context) {
  const SUPABASE_URL = "https://brpyyaclataxkdgkbskt.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_GO-sp2LSA4bjKWcX2f8WAQ_p9GVA6Sc";
  const SITE_URL = "https://multimoviedownloader.pages.dev";

  let urlsXml = `
  <url>
    <loc>${SITE_URL}/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>`;

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/movies?select=id,slug,created_at&order=created_at.desc`,
      {
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );

    if (res.ok) {
      const movies = await res.json();
      for (const m of movies) {
        const slugOrId = encodeURIComponent(m.slug || m.id);
        const lastMod = m.created_at
          ? new Date(m.created_at).toISOString().split("T")[0]
          : new Date().toISOString().split("T")[0];

        urlsXml += `
  <url>
    <loc>${SITE_URL}/?m=${slugOrId}</loc>
    <lastmod>${lastMod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`;
      }
    }
  } catch (e) {
    // Fallback to homepage URL only if fetch fails
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urlsXml}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
