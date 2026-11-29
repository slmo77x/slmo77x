import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const config = JSON.parse(readFileSync(new URL('../config/profile.json', import.meta.url), 'utf8'));
const snapshotPath = new URL('../config/public-activity.json', import.meta.url);
const previous = readFileSync(snapshotPath, 'utf8');
const owned = [];

for (let page = 1; ; page++) {
  const endpoint = new URL(`https://api.github.com/users/${encodeURIComponent(config.username)}/repos`);
  endpoint.search = new URLSearchParams({ type: 'owner', per_page: '100', page: String(page) });
  const response = await fetch(endpoint, {
    headers: { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error(`GitHub public API returned ${response.status}. The last snapshot is retained.`);
  const repos = await response.json();
  if (!Array.isArray(repos)) throw new Error('Expected a list of public repositories.');
  owned.push(...repos.filter((repo) => repo.private === false && repo.visibility === 'public' &&
    repo.owner?.login?.toLowerCase() === config.username.toLowerCase() &&
    repo.name.toLowerCase() !== config.username.toLowerCase()));
  if (repos.length < 100) break;
}

const sorted = owned.filter((repo) => repo.pushed_at).sort((left, right) =>
  right.pushed_at.localeCompare(left.pushed_at) || left.name.localeCompare(right.name));
const snapshot = {
  projectCount: owned.length,
  repositories: sorted.slice(0, 3).map((repo) => ({
    name: repo.name,
    url: `https://github.com/${config.username}/${encodeURIComponent(repo.name)}`,
    pushedAt: new Date(repo.pushed_at).toISOString().slice(0, 10),
  })),
};

const next = JSON.stringify(snapshot, null, 2) + '\n';
if (next !== previous.replaceAll('\r\n', '\n')) writeFileSync(snapshotPath, next);
try {
  execFileSync(process.execPath, [fileURLToPath(new URL('./build.mjs', import.meta.url)), '--activity-only'], { stdio: 'inherit' });
} catch (error) {
  writeFileSync(snapshotPath, previous);
  throw error;
}
console.log(`Verified ${snapshot.projectCount} public project repositories through the GitHub REST API.`);
