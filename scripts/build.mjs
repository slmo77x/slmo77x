import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { activity, hero, logos, mobileHero, projectCard, science, signature, themes, timeline, xml } from './visuals.mjs';
import { logoPngs } from './logo-png.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
const check = args.includes('--check');
const activityOnly = args.includes('--activity-only');
const preview = args.includes('--preview');
const read = (path) => readFileSync(join(root, path), 'utf8');
const profile = JSON.parse(read('config/profile.json'));
const snapshot = JSON.parse(read('config/public-activity.json'));
const start = Number(profile.foundationVersion.slice(2));
const expectedVersion = `V.${start + profile.currentDevelopmentIteration}`;
if (profile.foundationVersion !== 'V.770' || profile.plannedDevelopmentIterations !== 7 ||
    !Number.isInteger(profile.currentDevelopmentIteration) || profile.currentDevelopmentIteration < 0 ||
    profile.currentDevelopmentIteration > profile.plannedDevelopmentIterations ||
    profile.currentVersion !== expectedVersion || profile.developmentStatus !== 'Active') {
  throw new Error('The version, active status, and iteration must describe the same 77X build.');
}

const mismatches = [];
function output(path, content) {
  const target = join(root, path);
  if (check) {
    const bytes = Buffer.isBuffer(content) ? content : Buffer.from(content);
    // Git configurations may materialize text files with CRLF on Windows.
    const actual = readFileSync(target);
    const matches = Buffer.isBuffer(content) ? bytes.equals(actual) : actual.toString('utf8').replaceAll('\r\n', '\n') === content;
    if (!matches) mismatches.push(path);
    return;
  }
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content);
}

const pictures = {};
function picture(path, alt, mobilePath) {
  const sources = [];
  if (mobilePath) {
    for (const mode of Object.keys(themes)) {
      sources.push(`  <source media="(max-width: 540px) and (prefers-color-scheme: ${mode})" srcset="${mobilePath}-${mode}.svg">`);
    }
  }
  for (const mode of Object.keys(themes)) {
    sources.push(`  <source media="(prefers-color-scheme: ${mode})" srcset="${path}-${mode}.svg">`);
  }
  return ['<picture>', ...sources, `  <img src="${path}-light.svg" alt="${xml(alt)}" width="720">`, '</picture>'].join('\n');
}

function pair(key, path, alt, render, mobile) {
  if (key) pictures[key] = picture(path, alt, mobile?.path);
  for (const [mode, palette] of Object.entries(themes)) {
    output(`${path}-${mode}.svg`, render(palette));
    if (mobile) output(`${mobile.path}-${mode}.svg`, mobile.render(palette));
  }
}

const publicActivity = picture('assets/statistics/public-projects', 'GitHub public project snapshot. The same data appears below.');
const pushed = snapshot.repositories.map(({ name, url, pushedAt }) => `[${name}](${url}) · ${pushedAt}`);
const repositoryWord = snapshot.projectCount === 1 ? 'repository' : 'repositories';
const activityText = [
  publicActivity,
  `**${snapshot.projectCount} public project ${repositoryWord}.** The profile repository is excluded.`,
  pushed.length ? `Most recent public pushes (UTC) · ${pushed.join(' · ')}` : '',
].filter(Boolean).join('\n\n');

pair(null, 'assets/statistics/public-projects', '', (p) => activity(snapshot, p));
if (!activityOnly) {
  const version = profile.currentVersion;
  pair('hero', 'assets/banners/hero', `Suleiman Alothman, Project ${profile.identity}, current build ${version}. Machine learning and deep learning, intelligent game development, founder of KALLIPOLIS. ${profile.motto}`, (p) => hero(profile, p), {
    path: 'assets/banners/hero-mobile',
    render: (p) => mobileHero(profile, p),
  });
  pair('timeline', 'assets/versioning/timeline', `Build history from V.770 to V.777. Current build ${version}.`, (p) => timeline(profile, p));
  pair('signature', 'assets/signatures/signed-build', `Project ${profile.identity}, current build ${version}. ${profile.motto}`, (p) => signature(profile, p));
  pair('scientific', 'assets/scientific/focus', 'Mathematics supports machine learning, which includes deep learning. Models can support intelligent systems and applications.', (p) => science(p).focus);
  pair('game', 'assets/scientific/game', 'Player and agent act on the game environment. Agent experience drives learning. Player feedback can separately inform adaptation.', (p) => science(p).game);
  pair('mobile', 'assets/scientific/mobile', 'User interaction leads to local data and model-based inference for a personalized experience.', (p) => science(p).mobile);

  const kallipolisIcon = readFileSync(join(root, 'assets/projects/kallipolis/official-icon.webp')).toString('base64');
  for (const project of profile.projects) {
    const path = `assets/projects/${project.slug}`;
    const alt = `${project.name}. ${project.category}. ${project.status}. ${project.subtitle}`;
    const officialIcon = project.slug === 'kallipolis' ? kallipolisIcon : undefined;
    pair(project.slug, `${path}/card`, alt, (p) => projectCard(project, p, false, officialIcon));
    pair(null, `${path}/cover`, alt, (p) => projectCard(project, p, true, officialIcon));
  }
  const supplemental = ['network', 'reinforcement-loop', 'ml-pipeline', 'recommendation', 'iteration'];
  for (const name of supplemental) {
    pair(null, `assets/scientific/${name}`, '', (p) => science(p)[name]);
  }
  for (const [name, content] of Object.entries({ ...logos(profile), ...logoPngs() })) {
    output('assets/logos/' + name, content);
  }
  output('VERSION', version + '\n');

  if (preview) {
    for (const concept of ['planes', 'orbit', 'matrix']) {
      for (const [mode, palette] of Object.entries(themes)) output(`preview/${concept}-${mode}.svg`, hero(profile, palette, concept));
    }
    const markup = (path, title, width = 720) => `<figure><img src="${path}" width="${width}" alt="${title}"><figcaption>${title}</figcaption></figure>`;
    const concepts = ['planes', 'orbit', 'matrix'].map((mode) => markup(`./${mode}-dark.svg`, mode)).join('');
    const mobile = Object.keys(themes).map((mode) => markup(`../assets/banners/hero-mobile-${mode}.svg`, `294 px · ${mode}`, 294)).join('');
    output('preview/index.html', `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Project 77X art review</title><style>body{margin:24px;font:16px system-ui;color:#151f29;background:#eef2f5}figure{margin:0 0 24px}img{max-width:100%;height:auto;display:block}figcaption{padding-top:7px}.row{display:flex;flex-wrap:wrap;gap:24px}</style><h1>Hero concepts</h1>${concepts}<h2>Mobile comparison</h2><div class="row">${mobile}</div></html>\n`);
  }
}

const activityStart = '<!-- public-activity:start -->';
const activityEnd = '<!-- public-activity:end -->';
const activityBlock = [activityStart, activityText, activityEnd].join('\n\n');
if (activityOnly) {
  const current = read('README.md').replaceAll('\r\n', '\n');
  const startIndex = current.indexOf(activityStart);
  const endIndex = current.indexOf(activityEnd, startIndex);
  if (startIndex < 0 || endIndex < 0) throw new Error('README public activity markers are missing.');
  output('README.md', current.slice(0, startIndex) + activityBlock + current.slice(endIndex + activityEnd.length));
} else {
  const values = {
    ...pictures,
    version: profile.currentVersion,
    status: 'Under active development',
    secondaryMotto: profile.secondaryMotto,
    vision: profile.vision,
    activity: activityBlock,
    githubUrl: profile.links.github,
    kallipolisUrl: profile.links.kallipolis,
    firestormUrl: profile.links.firestorm,
    instagramUrl: profile.links.instagram,
  };
  const template = read('templates/profile.md').replaceAll('\r\n', '\n');
  const markdown = template.replace(/\{\{([a-zA-Z-]+)\}\}/g, (_, name) => {
    if (!Object.hasOwn(values, name)) throw new Error('Unknown README variable: ' + name);
    return values[name];
  });
  output('README.md', markdown.trimEnd() + '\n');
}

if (mismatches.length) {
  throw new Error('Regenerate these files: ' + mismatches.join(', '));
}
