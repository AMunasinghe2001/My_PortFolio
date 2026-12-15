const DEFAULT_USERNAME = "AMunasinghe2001";
const API_VERSION = "2022-11-28";

export const revalidate = 3600;

const getUsername = () =>
  (process.env.GITHUB_USERNAME || process.env.NEXT_PUBLIC_GITHUB_USERNAME || DEFAULT_USERNAME)
    .trim()
    .replace(/^@/, "");

const getToken = () => {
  const token = (process.env.GITHUB_TOKEN || process.env.GITHUB_PAT || process.env.GH_TOKEN || "").trim();
  return token.replace(/^(Bearer|token)\s+/i, "");
};

const headers = () => {
  const result = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-github-stats",
    "X-GitHub-Api-Version": API_VERSION,
  };
  const token = getToken();
  if (token) result.Authorization = "Bearer " + token;
  return result;
};

const githubFetch = async (url) => {
  const res = await fetch(url, { headers: headers(), next: { revalidate: 3600 } });
  if (!res.ok) throw new Error("GitHub API returned " + res.status);
  return res.json();
};

const countOwnedRepositories = async (username, publicFallback) => {
  if (!getToken()) return publicFallback;

  let count = 0;
  try {
    for (let page = 1; page <= 10; page += 1) {
      const url = "https://api.github.com/user/repos?per_page=100&visibility=all&affiliation=owner&sort=created&direction=asc&page=" + page;
      const repos = await githubFetch(url);
      if (!Array.isArray(repos)) throw new Error("Unexpected GitHub repositories response");
      count += repos.filter((repo) => repo.owner?.login?.toLowerCase() === username.toLowerCase()).length;
      if (repos.length < 100) break;
    }
    return count;
  } catch (error) {
    console.error("GitHub repository count failed:", error.message);
    return publicFallback;
  }
};

const getContributionCount = async (username) => {
  if (!getToken()) return null;

  const to = new Date();
  const from = new Date(to.getTime() - 365 * 24 * 60 * 60 * 1000);
  const query = [
    "query($login: String!, $from: DateTime!, $to: DateTime!) {",
    " user(login: $login) {",
    "  contributionsCollection(from: $from, to: $to) {",
    "   contributionCalendar { totalContributions }",
    "  }",
    " }",
    "}",
  ].join("\n");

  try {
    const res = await fetch("https://api.github.com/graphql", {
      method: "POST",
      headers: { ...headers(), "Content-Type": "application/json" },
      body: JSON.stringify({
        query,
        variables: { login: username, from: from.toISOString(), to: to.toISOString() },
      }),
      cache: "no-store",
    });
    if (!res.ok) return null;
    const body = await res.json();
    if (body.errors?.length) {
      console.error("GitHub contribution query failed:", body.errors.map((error) => error.message).join("; "));
      return null;
    }
    return body.data?.user?.contributionsCollection?.contributionCalendar?.totalContributions ?? null;
  } catch (error) {
    console.error("GitHub contribution request failed:", error.message);
    return null;
  }
};

export async function GET() {
  try {
    const username = getUsername();
    const userUrl = "https://api.github.com/users/" + encodeURIComponent(username);
    const [user, contributions] = await Promise.all([
      githubFetch(userUrl),
      getContributionCount(username),
    ]);
    const publicRepos = Number(user.public_repos) || 0;
    const repositories = await countOwnedRepositories(username, publicRepos);

    const createdAt = new Date(user.created_at).getTime();
    if (!Number.isFinite(createdAt)) throw new Error("GitHub account creation date is unavailable");
    const yearsOnGitHub = Math.max(0, Math.floor((Date.now() - createdAt) / (365.2425 * 24 * 60 * 60 * 1000)));

    return Response.json(
      { repositories, contributions, yearsOnGitHub, updatedAt: new Date().toISOString() },
      { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } }
    );
  } catch (error) {
    console.error("GitHub stats route failed:", error.message);
    return Response.json(
      { message: "GitHub stats are temporarily unavailable." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}
