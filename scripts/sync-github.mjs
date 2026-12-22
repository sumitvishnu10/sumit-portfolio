import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = path.resolve(__dirname, '../src/data/github-repos.json');
const USERNAME = 'sumitvishnu10';
const EXCLUDED_REPOS = new Set([USERNAME, 'sumit-portfolio']);

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'sumit-portfolio-sync',
      Accept: 'application/vnd.github+json',
    },
  });
  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${url}`);
  }
  return res.json();
}

async function sync() {
  const rawRepos = await fetchJson(
    `https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`
  );

  const repos = [];
  for (const r of rawRepos) {
    if (r.fork || r.size === 0 || EXCLUDED_REPOS.has(r.name)) continue;

    let languages = [];
    try {
      const langMap = await fetchJson(r.languages_url);
      languages = Object.keys(langMap);
    } catch {
      if (r.language) languages = [r.language];
    }

    repos.push({
      name: r.name,
      description: r.description || null,
      language: r.language || languages[0] || null,
      languages,
      stars: r.stargazers_count,
      url: r.html_url,
      homepage: r.homepage || null,
      updated: r.updated_at,
    });
  }

  const payload = {
    lastSynced: new Date().toISOString().slice(0, 10),
    username: USERNAME,
    repos,
  };

  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(payload, null, 2) + '\n', 'utf8');
  console.log(`Synced ${repos.length} repositories to ${OUTPUT_PATH}`);
}

sync().catch((err) => {
  console.error('GitHub sync failed:', err.message);
  process.exit(1);
});
