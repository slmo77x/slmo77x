export const themes = {
  dark: { base: '#080A0D', surface: '#0D1117', panel: '#161B22', ink: '#F0F6FC', body: '#C9D1D9', accent: '#8BAABF', muted: '#A0AFBE', steel: '#657786', rule: '#2C3D4B', gold: '#D2B578' },
  light: { base: '#F5F7FA', surface: '#FCFDFE', panel: '#E7EEF4', ink: '#151F29', body: '#273A49', accent: '#365E78', muted: '#4B6477', steel: '#6E8597', rule: '#CAD7E1', gold: '#755314' },
};

export const markPaths = [
  '6,16 38,16 19,50 7,50 22,25 6,25',
  '43,16 75,16 56,50 44,50 59,25 43,25',
  '80,16 92,16 100,27 108,16 120,16 106,33 120,50 108,50 100,39 91,50 79,50 94,33',
];

export const xml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;',
}[character]));

export function svg(width, height, title, description, content) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title desc">
<title id="title">${xml(title)}</title>
<desc id="desc">${xml(description)}</desc>
${content}
</svg>
`;
}

const label = (x, y, value, fill, size, options = {}) => {
  const { weight = 500, anchor = 'start', tracking = 0, mono = false } = options;
  const family = mono ? 'ui-monospace,Consolas,monospace' : 'system-ui,Segoe UI,Arial,sans-serif';
  return `<text x="${x}" y="${y}" fill="${fill}" font-family="${family}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" letter-spacing="${tracking}">${xml(value)}</text>`;
};
const rect = (x, y, w, h, fill, stroke = 'none', rx = 10) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}"/>`;
const line = (d, stroke, width = 1, extra = '') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot = (x, y, r, fill, stroke = 'none') =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;

function mark(x, y, scale, ink, accent = ink) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${markPaths.map((points, index) =>
    `<polygon points="${points}" fill="${index === 2 ? accent : ink}"/>`).join('')}</g>`;
}

function frame(height, p) {
  return rect(0.5, 0.5, 719, height - 1, p.surface, p.rule, 16);
}

function architecture(p, mode) {
  const plane = (x, y) => `M${x} ${y}l75 38-75 38-75-38Z`;
  const shared = `<defs><linearGradient id="field" x2="1" y2="1"><stop stop-color="${p.panel}"/><stop offset="1" stop-color="${p.base}"/></linearGradient><pattern id="grid" width="19" height="19" patternUnits="userSpaceOnUse"><path d="M19 0H0v19" fill="none" stroke="${p.rule}" stroke-width="0.65"/></pattern></defs>
  ${rect(515, 65, 177, 227, 'url(#field)', p.rule, 10)}
  ${rect(516, 66, 175, 225, 'url(#grid)', 'none', 9)}
  ${line('M603 75v207M524 179h158', p.rule, 1, 'stroke-dasharray="3 5"')}`;
  const forms = {
    planes: [
      line('M529 125v95m74-57v95m75-133v95M603 87v95', p.steel, 1, 'stroke-dasharray="4 5"'),
      ...[220, 175, 129].map((y, i) => `<path d="${plane(603, y)}" fill="${p.panel}" fill-opacity=".78" stroke="${i === 2 ? p.accent : p.steel}" stroke-width="${i === 2 ? 1.7 : 1}"/>`),
      line('M566 148l73-37m-73 0 73 37M529 129h45l29 15 31-15h44', p.accent),
      ...[[529,129],[603,91],[678,129],[603,167],[603,144],[603,213],[603,258],[529,220],[678,220]].map(([x,y], i) => dot(x, y, i === 4 ? 4 : 2.7, i === 4 ? p.ink : p.accent)),
    ].join(''),
    orbit: [78, 57, 35].map((r) => dot(603, 179, r, 'none', p.steel)).join('') +
      line('M530 205l44-57 35 59 49-62M548 206l109-61', p.accent, 2) +
      [[530,205],[574,148],[609,207],[658,145]].map(([x,y]) => dot(x,y,4,p.ink)).join(''),
    matrix: Array.from({ length: 5 }, (_, col) => Array.from({ length: 5 }, (_, row) =>
      rect(539 + col * 27, 112 + row * 27, 18, 18, col === row ? p.accent : p.panel, p.steel, 2)).join('')).join(''),
  };
  return shared + forms[mode];
}

const versionLabel = (profile) => 'CURRENT VERSION: ' + profile.currentVersion;

export function heroAlt(profile) {
  const { focus, horizons, role, theme, motto } = profile.hero;
  return [`${profile.name} · Project ${profile.identity}`, `Current version ${profile.currentVersion}`, focus, horizons, role, theme, motto].join('. ');
}

export function hero(profile, p, mode = 'planes') {
  const name = profile.name.toUpperCase().split(' ');
  const { focus, horizons, role, theme, motto } = profile.hero;
  return svg(720, 360, `${profile.name} · Project ${profile.identity}`, heroAlt(profile), [
    frame(360, p),
    rect(1, 1, 718, 358, p.base, p.rule, 16),
    mark(29, 14, 0.53, p.ink, p.accent),
    label(106, 39, theme, p.muted, 17, { mono: true, tracking: 1.1 }),
    line('M30 55H690', p.rule),
    architecture(p, mode),
    label(30, 116, name[0], p.ink, 58, { weight: 760, tracking: -1.4 }),
    label(30, 171, name.slice(1).join(' '), p.ink, 58, { weight: 760, tracking: -1.4 }),
    label(32, 211, 'PROJECT ' + profile.identity, p.accent, 31, { weight: 700, tracking: 0.7 }),
    label(260, 209, versionLabel(profile), p.muted, 18.5, { mono: true }),
    label(33, 247, focus, p.ink, 27, { weight: 720 }),
    label(33, 273, horizons, p.body, 21, { weight: 650 }),
    label(33, 299, role, p.body, 21, { weight: 650 }),
    line('M30 313H690', p.rule),
    label(32, 339, motto, p.ink, 23, { weight: 560 }),
    line('M662 333h26', p.accent, 2),
    dot(662, 333, 3, p.accent),
  ].join('\n'));
}

export function mobileHero(profile, p) {
  const name = profile.name.toUpperCase().split(' ');
  const { focus, horizons, role, theme, motto } = profile.hero;
  return svg(420, 361, `${profile.name} · Project ${profile.identity}`, heroAlt(profile), [
    rect(.5, .5, 419, 360, p.base, p.rule, 15),
    mark(16, 11, .54, p.ink, p.accent),
    label(92, 36, theme, p.muted, 14.5, { mono: true, tracking: .65 }),
    line('M21 54H399', p.rule),
    `<g transform="translate(61 41) scale(.49)">${architecture(p, 'planes')}</g>`,
    label(19, 113, name[0], p.ink, 50, { weight: 760, tracking: -1.3 }),
    label(19, 161, name.slice(1).join(' '), p.ink, 50, { weight: 760, tracking: -1.3 }),
    label(21, 208, 'PROJECT ' + profile.identity, p.accent, 27, { weight: 730 }),
    label(205, 206, versionLabel(profile), p.muted, 16, { mono: true }),
    label(21, 245, focus, p.ink, 24, { weight: 720 }),
    label(21, 273, horizons, p.body, 17.5, { weight: 650 }),
    label(21, 301, role, p.body, 19, { weight: 650 }),
    line('M21 316H399', p.rule),
    label(21, 343, motto, p.ink, 19.5, { weight: 560 }),
  ].join('\n'));
}

export function logos(profile) {
  const name = 'Project ' + profile.identity;
  const symbol = svg(126, 66, '77X compact symbol', 'Two angular sevens meet the crossed diagonals of an X.', mark(0, 0, 1, '#151F29'));
  const primary = (p) => svg(450, 116, name, 'The geometric 77X symbol and the Human Development Architecture wordmark.', [
    mark(4, 17, 1.23, p.ink, p.accent),
    line('M167 21v72', p.steel),
    label(185, 57, name.toUpperCase(), p.ink, 39, { weight: 740 }),
    label(187, 81, 'HUMAN DEVELOPMENT ARCHITECTURE', p.accent, 13, { mono: true, tracking: 0.4 }),
  ].join('\n'));
  return {
    'primary.svg': primary(themes.light),
    'primary-light.svg': primary(themes.light),
    'primary-dark.svg': primary(themes.dark),
    'symbol.svg': symbol,
    'monochrome.svg': svg(126, 66, '77X monochrome symbol', 'Single-ink version of the geometric 77X mark.', mark(0, 0, 1, '#000000')),
    'profile-icon.svg': svg(256, 256, '77X profile icon', 'Geometric 77X mark centered on an obsidian square.', rect(0, 0, 256, 256, themes.dark.surface, 'none', 0) + mark(19, 69, 1.73, themes.dark.ink, themes.dark.accent)),
  };
}

export function timeline(profile, p) {
  const versions = Array.from({ length: profile.plannedDevelopmentIterations + 1 }, (_, index) =>
    `V.${Number(profile.foundationVersion.slice(2)) + index}`);
  return svg(720, 222, '77X version history', `${versions[0]} foundation, ${versions[1]} first development stage, ${profile.currentVersion} current. Later versions are planned stages.`, [
    frame(222, p),
    label(24, 39, 'VERSION HISTORY', p.ink, 25, { weight: 710 }),
    label(696, 38, 'FOUNDATION + 7 STAGES', p.muted, 15, { mono: true, anchor: 'end' }),
    ...versions.map((version, i) => {
      const x = 24 + (i % 4) * 170;
      const y = 56 + Math.floor(i / 4) * 77;
      const current = version === profile.currentVersion;
      const state = i === 0 ? (current ? 'FOUNDATION · ACTIVE' : 'FOUNDATION') :
        current ? 'CURRENT' : i < profile.currentDevelopmentIteration ? 'DEVELOPMENT' : 'PLANNED';
      return rect(x, y, 162, 70, current ? p.panel : p.base, current ? p.accent : p.rule, 8) +
        label(x + 12, y + 31, version, p.ink, 26, { mono: true, weight: current ? 750 : 530 }) +
        label(x + 12, y + 55, state, current ? p.accent : p.muted, 13, { mono: true }) +
        (current ? dot(x + 145, y + 16, 4, p.accent) : '');
    }),
  ].join('\n'));
}

export function signatureAlt(profile) {
  const { title, themes, lines } = profile.signature;
  return `Project ${profile.identity}. Current version ${profile.currentVersion}. ${title}. ${themes}. ${lines.join(' ')}`;
}

export function signature(profile, p) {
  const { title, themes, lines } = profile.signature;
  return svg(720, 262, 'Project 77X signature', signatureAlt(profile), [
    frame(262, p),
    mark(22, 91, 1.14, p.ink, p.accent),
    line('M175 25v212', p.rule),
    label(195, 56, 'PROJECT ' + profile.identity, p.ink, 30, { weight: 735 }),
    label(694, 46, versionLabel(profile), p.muted, 17, { mono: true, anchor: 'end' }),
    label(195, 97, title, p.accent, 32, { weight: 735 }),
    label(197, 126, themes, p.muted, 17, { mono: true }),
    ...lines.map((text, index) => label(196, 159 + 26 * index, text, p.body, 22, { weight: 550 })),
  ].join('\n'));
}

const motifs = {
  anodos: 'M11 64h128M12 64V12m9 39 24-17 24 7 26-23 31-9m-10 0h10v10M22 53V64m23-29v29m24-23v23m26-45v45m31-55v55',
  arete: 'M25 13h94v55H25Zm0 14h94M43 7v13m58-13v13M41 43h17m8 0h17m8 0h12M41 54h17m8 0h17m8 0h12',
  'maze-cipher': 'M8 8h129v60H8V8Zm20 0v43h27V29h24v23h46V19h-25v16M8 55h13m34 13V54m44 14V54m-71-41h29v9h31V8m28 60v-9',
};

export function projectCard(project, p, cover = false, officialIcon) {
  const accent = officialIcon ? p.gold : p.accent;
  const height = cover ? 280 : 142;
  const titleY = cover ? 155 : 80;
  const iconSize = cover ? 144 : 74;
  const artwork = officialIcon ?
    `<image x="${cover ? 511 : 609}" y="${cover ? 59 : 18}" width="${iconSize}" height="${iconSize}" href="data:image/webp;base64,${officialIcon}"/>` :
    `<g transform="${cover ? 'translate(493 76) scale(1.24)' : 'translate(546 21)'}">${line(motifs[project.slug], accent, 2)}</g>`;
  return svg(720, height, project.name, `${project.category}. ${project.status}. ${project.subtitle}`, [
    frame(height, p),
    rect(14, 15, 4, height - 30, accent, 'none', 2),
    label(35, cover ? 54 : 36, project.category.toUpperCase(), accent, 17, { mono: true, tracking: .65 }),
    label(35, titleY, project.name, p.ink, cover ? 55 : 44, { weight: 750, tracking: -0.5 }),
    label(36, titleY + (cover ? 46 : 32), project.subtitle, p.body, cover ? 28 : 23),
    label(692, cover ? 257 : 117, project.status.toUpperCase(), p.muted, 14, { mono: true, anchor: 'end' }),
    artwork,
  ].join('\n'));
}

const arrow = (d, p, dashed = false) =>
  line(d, p.accent, 2, `marker-end="url(#arrow)" ${dashed ? 'stroke-dasharray="5 5"' : ''}`);
const arrowHead = (p) => `<defs><marker id="arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0l8 4-8 4Z" fill="${p.accent}"/></marker></defs>`;
const box = (x, y, w, h, words, p, highlighted = false) =>
  rect(x, y, w, h, highlighted ? p.panel : p.base, highlighted ? p.accent : p.rule, 9) +
  words.map((word, i) => label(x + w / 2, y + h / 2 + 7 + (i - (words.length - 1) / 2) * 24, word, p.ink, 20, { anchor: 'middle', weight: 630 })).join('');
const diagram = (title, desc, height, p, parts) => svg(720, height, title, desc, [
  frame(height, p),
  arrowHead(p),
  label(22, 38, title, p.ink, 25, { weight: 710 }),
  line('M22 50h676', p.rule),
  ...parts,
].join('\n'));

function pipeline(title, desc, labels, p, footer) {
  const boxWidth = 125;
  const gap = 12;
  const start = (720 - (labels.length * boxWidth + (labels.length - 1) * gap)) / 2;
  const boxes = labels.map((words, i) => {
    const x = start + i * (boxWidth + gap);
    return box(x, 69, boxWidth, 66, words, p, i === 2) +
      (i < labels.length - 1 ? arrow(`M${x + boxWidth + 1} 102h${gap - 2}`, p) : '');
  });
  return diagram(title, desc, 181, p, [...boxes, label(23, 161, footer, p.muted, 17)]);
}

const horizonsTitle = 'Scientific & intellectual horizons';
export const horizonsAlt = 'Six connected areas of interest: artificial intelligence, machine learning, deep learning, cognition and discovery, mathematical and computational foundations, and responsible intelligence.';

export function science(p) {
  const horizons = [
    ['Artificial intelligence'], ['Machine learning'], ['Deep learning'],
    ['Cognition', 'and discovery'], ['Math & computing', 'foundations'], ['Responsible', 'intelligence'],
  ];
  const focus = svg(720, 226, horizonsTitle, horizonsAlt, [
    frame(226, p),
    label(22, 38, horizonsTitle, p.ink, 25, { weight: 710 }),
    line('M22 50h676', p.rule),
    ...horizons.map((words, index) =>
      box(22 + (index % 3) * 228, 64 + Math.floor(index / 3) * 76, 220, 68, words, p, index < 3)),
  ].join('\n'));
  const game = diagram('Learning and adaptation in games', 'Player action updates the environment. Agent actions update it too. The environment supplies the agent with observations and rewards. Experience can update the agent policy. Player telemetry can separately inform game adaptation.', 276, p, [
    box(23, 80, 130, 61, ['Player'], p),
    box(277, 80, 166, 61, ['Game', 'environment'], p, true),
    box(566, 80, 130, 61, ['Agent policy'], p),
    arrow('M153 110h123', p),
    label(215, 99, 'input', p.muted, 16, { anchor: 'middle' }),
    arrow('M565 101H444', p),
    label(502, 91, 'action', p.muted, 16, { anchor: 'middle' }),
    arrow('M444 129h121', p),
    label(502, 153, 'observation', p.muted, 16, { anchor: 'middle' }),
    box(23, 191, 190, 59, ['Player model'], p),
    box(277, 191, 166, 59, ['Adaptation'], p),
    box(528, 191, 168, 59, ['RL learner'], p),
    arrow('M278 131h-69v59', p, true),
    arrow('M214 220h62', p, true),
    arrow('M359 190v-48', p, true),
    arrow('M403 142v27h163v21', p),
    label(489, 163, 'experience with reward', p.muted, 15, { anchor: 'middle' }),
    arrow('M644 190v-48', p),
    label(653, 174, 'update', p.muted, 15),
  ]);
  const mobile = pipeline('On-device personalization', 'User interaction produces permitted local data. On-device inference applies a trained model to those features and personalizes the experience.', [
    ['User', 'interaction'], ['Local data'], ['Learning', 'model'], ['Inference'], ['Personalized', 'experience'],
  ], p, 'Runtime path inside the device · Model training can happen offline.');
  const network = diagram('A feed-forward neural network', 'Inputs feed two fully connected hidden layers and an output layer. Each edge represents a learnable weight. Hidden units apply nonlinear activation.', 268, p, (() => {
    const columns = [[71, [116,161,206], 'Inputs'], [260, [95,135,175,215], 'Hidden layer 1'], [460, [95,135,175,215], 'Hidden layer 2'], [650, [139,181], 'Outputs']];
    const edges = columns.slice(0, -1).flatMap(([x, nodes], i) => nodes.flatMap((y) =>
      columns[i+1][1].map((nextY) => line(`M${x} ${y} ${columns[i+1][0]} ${nextY}`, p.steel, 1, 'opacity=".50"'))));
    return [...edges, ...columns.flatMap(([x, nodes, text]) => [
      ...nodes.map((y) => dot(x,y,7,p.panel,p.accent)),
      label(x, 246, text, p.ink, 19, { anchor: 'middle' }),
    ])];
  })());
  const rl = diagram('Reinforcement learning loop', 'The agent takes action a at step t. The environment returns a new observation and reward at step t plus one. A learner uses experience to adjust the policy.', 216, p, [
    box(38, 82, 175, 78, ['Agent'], p, true),
    box(507, 82, 175, 78, ['Environment'], p),
    arrow('M214 105h292', p),
    arrow('M506 143H214', p),
    label(360, 90, 'action at step t', p.muted, 18, { anchor: 'middle' }),
    label(360, 172, 'observation and reward at step t + 1', p.muted, 18, { anchor: 'middle' }),
    label(24, 198, 'Learning objective: improve expected cumulative reward.', p.body, 17),
  ]);
  const iteration = diagram('Development iteration', 'Define a goal, learn, implement a small change, evaluate evidence, and refine the next iteration.', 208, p, [
    ...[['Plan'], ['Learn'], ['Implement'], ['Evaluate'], ['Refactor']].map((words, i) =>
      box(24 + 137 * i, 75, 123, 55, words, p, i === 3) + (i < 4 ? arrow(`M${148 + 137 * i} 103h11`, p) : '')),
    arrow('M635 132v25H85v-26', p, true),
    label(360, 185, 'Carry evidence forward into the next iteration.', p.muted, 18, { anchor: 'middle' }),
  ]);
  return {
    focus, game, mobile, network, 'reinforcement-loop': rl, iteration,
    'ml-pipeline': pipeline('Supervised learning workflow', 'Define the task, split the data, fit a model, tune on validation data, and report performance on a held-out test set.', [
      ['Define task'], ['Split data'], ['Fit on train'], ['Tune on', 'validation'], ['Test once'],
    ], p, 'Fit preprocessing on the training split to limit information leakage.'),
    recommendation: pipeline('Adaptive recommendations', 'User signals help build features that score and rank candidates. Feedback can inform model evaluation and later updates.', [
      ['User signals'], ['Features'], ['Score', 'candidates'], ['Rank items'], ['Deliver', 'suggestions'],
    ], p, 'Evaluate using later feedback. Update on a separate, reviewed path.'),
  };
}

export function activity(snapshot, p) {
  const line2 = snapshot.repositories.length ? snapshot.repositories[0].name : 'No public project repositories';
  const count = snapshot.projectCount;
  return svg(720, 119, 'Public repository activity', `${count} public project ${count === 1 ? 'repository' : 'repositories'}. Latest push: ${line2}.`, [
    frame(119, p),
    label(25, 45, String(count), p.ink, 37, { weight: 740 }),
    label(25, 83, 'PUBLIC PROJECT REPOS', p.muted, 17, { mono: true }),
    line('M252 23v73', p.rule),
    label(275, 46, 'RECENT PUBLIC PROJECT', p.accent, 16, { mono: true }),
    label(275, 84, line2.length > 31 ? line2.slice(0, 29) + '…' : line2, p.ink, 24, { weight: 665 }),
  ].join('\n'));
}
