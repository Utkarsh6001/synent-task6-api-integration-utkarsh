const form = document.querySelector("#lookup");
const input = document.querySelector("#handle");
const notice = document.querySelector("#notice");
const output = document.querySelector("#output");

let activeRequest = null;

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = input.value.trim();
  if (!username) {
    showNotice("error", "Please enter a GitHub username.");
    return;
  }
  lookupUser(username);
});

function showNotice(state, message) {
  notice.dataset.state = state;
  notice.textContent = message;
  notice.hidden = false;
}

function hideNotice() {
  notice.hidden = true;
  notice.textContent = "";
  delete notice.dataset.state;
}

async function lookupUser(username) {
  if (activeRequest) {
    activeRequest.abort();
  }
  activeRequest = new AbortController();
  const { signal } = activeRequest;

  output.hidden = true;
  output.replaceChildren();
  showNotice("loading", `Fetching ${username}...`);

  const base = `https://api.github.com/users/${encodeURIComponent(username)}`;
  const headers = { Accept: "application/vnd.github+json" };

  try {
    const profileRes = await fetch(base, { headers, signal });

    if (profileRes.status === 404) {
      throw new Error(`No GitHub account found for "${username}".`);
    }
    if (profileRes.status === 403) {
      throw new Error("GitHub API rate limit reached. Try again in a few minutes.");
    }
    if (!profileRes.ok) {
      throw new Error(`Request failed with status ${profileRes.status}.`);
    }

    const profile = await profileRes.json();
    const reposRes = await fetch(`${base}/repos?sort=pushed&per_page=6`, { headers, signal });
    const repos = reposRes.ok ? await reposRes.json() : [];

    renderResult(profile, repos);
    hideNotice();
    output.hidden = false;
  } catch (err) {
    if (err.name === "AbortError") return;
    if (err instanceof TypeError) {
      showNotice("error", "Network issue. Check your connection and retry.");
      return;
    }
    showNotice("error", err.message);
  }
}

function statNode(label, value) {
  const span = document.createElement("span");
  const strong = document.createElement("strong");
  strong.textContent = String(value);
  span.append(strong, ` ${label}`);
  return span;
}

function renderResult(profile, repos) {
  const card = document.createElement("article");
  card.className = "profile-card";

  const avatar = document.createElement("img");
  avatar.src = profile.avatar_url;
  avatar.alt = `${profile.login} avatar`;
  avatar.loading = "lazy";

  const info = document.createElement("div");

  const title = document.createElement("h2");
  title.textContent = profile.name || profile.login;

  const link = document.createElement("a");
  link.className = "handle-link";
  link.href = profile.html_url;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.textContent = `@${profile.login}`;

  const bio = document.createElement("p");
  bio.className = "bio";
  bio.textContent = profile.bio || "No bio provided.";

  const stats = document.createElement("div");
  stats.className = "stats";
  stats.append(
    statNode("repos", profile.public_repos),
    statNode("followers", profile.followers),
    statNode("following", profile.following)
  );

  info.append(title, link, bio, stats);
  card.append(avatar, info);

  const heading = document.createElement("h3");
  heading.className = "repo-heading";
  heading.textContent = repos.length ? "Recently pushed repositories" : "No public repositories";

  const list = document.createElement("ul");
  list.className = "repo-grid";

  for (const repo of repos) {
    const item = document.createElement("li");
    item.className = "repo-item";

    const repoLink = document.createElement("a");
    repoLink.href = repo.html_url;
    repoLink.target = "_blank";
    repoLink.rel = "noopener noreferrer";
    repoLink.textContent = repo.name;

    const meta = document.createElement("div");
    meta.className = "repo-meta";

    const lang = document.createElement("span");
    lang.textContent = repo.language || "Plain";

    const stars = document.createElement("span");
    stars.textContent = `★ ${repo.stargazers_count}`;

    meta.append(lang, stars);
    item.append(repoLink, meta);
    list.append(item);
  }

  output.append(card, heading, list);
}