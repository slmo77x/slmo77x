# Maintaining Project 77X

Use Node.js 20 or newer. The generators use built-in modules and require no package installation.

## Advance the current version

1. Edit `currentVersion` and `currentDevelopmentIteration` together in [profile.json](../config/profile.json). For V.773, set the iteration to `3`.
2. Run `node scripts/build.mjs` to update the README, VERSION, desktop and mobile heroes, the timeline, and the signature.
3. Run `node scripts/build.mjs --check` and `git diff --check`. Review the changed files and add a factual entry to [CHANGELOG.md](../CHANGELOG.md) when it helps explain the portfolio change.
4. Commit and push to `main`. Run `node scripts/build.mjs --bio` for the versioned text to paste into GitHub's public profile settings. The generator checks the 160-character limit.

## Edit content and visuals

- The public profile copy lives in [templates/profile.md](../templates/profile.md). The config contains the version, bio, hero and signature wording, public links, and project card metadata. The [longer essays](PHILOSOPHY.md) and [manifesto](MANIFESTO.md) contain the extended writing.
- The vector drawing source lives in [scripts/visuals.mjs](../scripts/visuals.mjs). Logos share the same polygon geometry with the PNG exporter.
- The generated asset directories contain the final handoff files. Generate the local comparison sheet with `node scripts/build.mjs --preview`.
- Use descriptive alt text. Include diagram meaning in surrounding Markdown where visitors can resize, copy, or translate it.

## Refresh public activity

The [public activity workflow](../.github/workflows/public-activity.yml) supports a manual run and a monthly refresh. The updater fetches only the public owner repository endpoint and omits this profile repository. The list shows up to three latest public pushes by UTC date. GitHub supplies those timestamps at repository level. Public forks are included if any appear.

Run `node scripts/update-activity.mjs` manually when useful. If GitHub cannot serve a complete response, the previous snapshot is retained. The workflow only commits if the snapshot and generated activity section changed. It requires repository contents write access for that final commit and uses the repository-scoped Actions token.

## Recover a previous profile

Use `git log -- README.md` to find earlier revisions. The original GitHub README is in the initial commit. Use `git show <commit>:README.md` to preview it, then recover it in a new commit if needed. The original initial commit is also retained under the local `backup/github-initial` branch in the initial working copy.
