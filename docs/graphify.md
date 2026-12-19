# Graphify knowledge graph

This repository carries a Graphify knowledge graph of its own code and documentation. It lets Claude Code (and you) answer structural questions about the site from a prebuilt graph instead of reading files one by one.

Graphify version: `graphifyy` 0.9.131 (PyPI), from https://github.com/Graphify-Labs/graphify.

## What is in the repository

| Path | Purpose | Committed |
|---|---|---|
| `.claude/skills/graphify/` | Project-level Claude Code skill (`/graphify`) and its reference files | Yes |
| `.claude/settings.json` | Hooks that run `graphify hook-guard` before Read, Grep, Glob and Bash, nudging Claude to query the graph first | Yes |
| `AGENTS.md` (graphify section) | Standing rules telling Claude Code to use the graph | Yes |
| `.graphifyignore` | Excludes `dist/`, `public/`, the ZIP archive, `package-lock.json` and `src/routeTree.gen.ts` from the scan | Yes |
| `graphify-out/graph.json` | The full graph (nodes, edges, communities) | Yes |
| `graphify-out/graph.html` | Interactive viewer; open in any browser | Yes |
| `graphify-out/GRAPH_REPORT.md` | Analysis: hubs, communities, surprising links, suggested questions | Yes |
| `graphify-out/manifest.json`, `.graphify_labels.json` | File hashes for incremental updates, community names | Yes |
| `graphify-out/cache/`, `.graphify_root`, `.graphify_python`, `cost.json`, dated backups | Machine-specific or regenerable | No (`graphify-out/.gitignore`) |

The graph covers application code through tree-sitter parsing (deterministic, no model, nothing leaves the machine) and the five Markdown/HTML documents through a semantic pass run by Claude.

## One-time setup on a new machine

```bash
# Python 3.11.5 to 3.14 and uv are required
uv tool install graphifyy==0.9.131
graphify --version
```

Without `graphify` on the PATH the hooks in `.claude/settings.json` fail open: Claude Code works normally but loses the graph guidance.

## Using the graph in future Claude Code sessions

Open Claude Code in the repository root. The skill and the `AGENTS.md` rules load automatically, so a plain question is enough:

- "How does an article get from the Publishing Studio to R2?"
- "What calls `cms()`?"
- "Which components depend on `src/lib/site.ts`?"

Claude will run graph commands before reading source. You can also be explicit:

| Command | Use |
|---|---|
| `/graphify query "<question>"` | Broad question spanning several files |
| `/graphify path "admin.tsx" "cms.ts"` | How two things connect |
| `/graphify explain "site.ts"` | One node and its neighbours |
| `/graphify . --update` | Refresh after code and documentation changes (docs use the model) |

The same commands work in a terminal without Claude:

```bash
graphify explain "site.ts"
graphify callers cms
graphify importers src/lib/site.ts
graphify query "admin login and session handling" --budget 1500
graphify path "Admin()" "cms()" --undirected
graphify cycles
```

To browse visually, open `graphify-out/graph.html` (needs internet once for the vis-network library from unpkg).

## Keeping the graph current

There are three layers. Use the first two; the third is optional.

1. **On your own machine (recommended):** `graphify hook install` adds git hooks (post-commit, post-checkout, post-merge, post-rewrite) that re-extract changed code files after each commit. They are local to your clone and are not committed. Remove with `graphify hook uninstall`.
2. **In GitHub (prepared, inactive until merged):** `.github/workflows/graphify-update.yml` runs on pushes to `main` that touch code or data, runs `graphify update .` with no model backend, and commits refreshed graph files as `github-actions[bot]` with `[skip ci]`. Because `main` syncs to Lovable, these small graph-only commits will appear in Lovable history.
3. **Documentation changes:** code-only automation does not re-read Markdown. After editing README, START-HERE or other docs, run `/graphify . --update` in Claude Code.

After a large refactor that deletes files, `graphify update .` refuses to shrink the graph. Rebuild with `graphify update . --force` once you have checked the deletions are intended.

`graphify update` renames some communities after their hub when the structure shifts. Run `/graphify . --cluster-only` in Claude Code occasionally to restore readable names.

## Removing Graphify

```bash
graphify uninstall          # removes skill, hooks and AGENTS.md section
graphify hook uninstall     # removes local git hooks
rm -rf graphify-out .graphifyignore .github/workflows/graphify-update.yml
```
