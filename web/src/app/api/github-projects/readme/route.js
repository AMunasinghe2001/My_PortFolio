export const dynamic = "force-dynamic";
export const revalidate = 0;

const USERNAME = (process.env.GITHUB_USERNAME || process.env.NEXT_PUBLIC_GITHUB_USERNAME || "AMunasinghe2001").trim();
const FEATURED_REPOSITORIES = new Set([
  "customs_yard_management_system",
  "desktop-learn_control_panel",
  "librarymanagementsystem_sl_customs",
]);

export async function GET(request) {
  const rawRepo = new URL(request.url).searchParams.get("repo") || "";
  const [owner, name] = rawRepo.includes("/") ? rawRepo.split("/") : [USERNAME, rawRepo];
  if (owner.toLowerCase() !== USERNAME.toLowerCase() || !FEATURED_REPOSITORIES.has((name || "").toLowerCase())) {
    return Response.json({ message: "Repository is not published in the portfolio", content: null }, { status: 404 });
  }

  const headers = { Accept: "application/vnd.github+json", "User-Agent": "portfolio-public-readme", "X-GitHub-Api-Version": "2022-11-28" };
  try {
    const repoResponse = await fetch(`https://api.github.com/repos/${USERNAME}/${name}`, { headers, cache: "no-store" });
    if (!repoResponse.ok) {
      return Response.json({ message: "Public repository not found", content: null }, { status: 404 });
    }
    const repo = await repoResponse.json();
    if (repo.private) {
      return Response.json({ message: "Private repository documentation is not published", content: null }, { status: 404 });
    }

    const readmeResponse = await fetch(`https://api.github.com/repos/${USERNAME}/${name}/readme`, {
      headers: { ...headers, Accept: "application/vnd.github.raw+json" },
      cache: "no-store",
    });
    if (!readmeResponse.ok) {
      return Response.json({ message: "README not found", content: null }, { status: 404 });
    }
    return Response.json({ content: await readmeResponse.text() });
  } catch (error) {
    return Response.json({ message: "Failed to fetch public README", error: error.message }, { status: 500 });
  }
}
