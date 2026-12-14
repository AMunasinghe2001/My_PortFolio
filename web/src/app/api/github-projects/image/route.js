const USERNAME = (process.env.GITHUB_USERNAME || process.env.NEXT_PUBLIC_GITHUB_USERNAME || "AMunasinghe2001").trim();
const FEATURED_REPOSITORIES = new Set([
  "customs_yard_management_system",
  "desktop-learn_control_panel",
  "librarymanagementsystem_sl_customs",
]);

const ghHeaders = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-public-image", "X-GitHub-Api-Version": "2022-11-28" };

function guessContentType(path) {
  const ext = (path.split(".").pop() || "").toLowerCase();
  return ({ svg: "image/svg+xml", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", ico: "image/x-icon", bmp: "image/bmp" })[ext] || "application/octet-stream";
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const rawRepo = searchParams.get("repo") || "";
  const rawPath = searchParams.get("path") || "";
  const [owner, name] = rawRepo.includes("/") ? rawRepo.split("/") : [USERNAME, rawRepo];
  if (!rawPath || owner.toLowerCase() !== USERNAME.toLowerCase() || !FEATURED_REPOSITORIES.has((name || "").toLowerCase())) {
    return Response.json({ message: "Asset is not published in the portfolio" }, { status: 404 });
  }

  const cleanPath = rawPath.replace(/^\.?\/+/, "");
  const ref = (searchParams.get("ref") || "").trim();
  try {
    const repoRes = await fetch(`https://api.github.com/repos/${USERNAME}/${name}`, { headers: ghHeaders, cache: "no-store" });
    if (!repoRes.ok || (await repoRes.json()).private) {
      return Response.json({ message: "Public repository not found" }, { status: 404 });
    }
    const url = `https://api.github.com/repos/${USERNAME}/${name}/contents/${encodeURI(cleanPath)}${ref ? `?ref=${encodeURIComponent(ref)}` : ""}`;
    const metaRes = await fetch(url, { headers: ghHeaders, cache: "no-store" });
    if (!metaRes.ok) return Response.json({ message: "Public asset not found" }, { status: 404 });
    const meta = await metaRes.json();
    if (meta.download_url) {
      const imageRes = await fetch(meta.download_url, { cache: "no-store" });
      if (!imageRes.ok) return Response.json({ message: "Asset download failed" }, { status: 404 });
      return new Response(await imageRes.arrayBuffer(), {
        headers: { "Content-Type": imageRes.headers.get("content-type") || guessContentType(cleanPath), "Cache-Control": "public, max-age=3600" },
      });
    }
    if (meta.content && meta.encoding === "base64") {
      return new Response(Buffer.from(meta.content, "base64"), {
        headers: { "Content-Type": guessContentType(cleanPath), "Cache-Control": "public, max-age=3600" },
      });
    }
    return Response.json({ message: "Asset not found" }, { status: 404 });
  } catch (error) {
    return Response.json({ message: "Failed to retrieve public asset", error: error.message }, { status: 500 });
  }
}
