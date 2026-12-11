# SampleChain

Track medical specimens from collection through courier handoff to laboratory result.

## Two parts

| Folder | What it is |
|---|---|
| React MVP (repo root) | Local demo UI with `localStorage` |
| [`samplechain-forge/`](./samplechain-forge) | Atlassian Forge app for **Codegeist 2026** |

## Codegeist alignment

- **Category:** Apps for Specialized Industries (healthcare)
- **Products:** Jira + Jira Service Management + Rovo
- **Bonus target:** Best Agents (Rovo agent + skill + actions)

See [`samplechain-forge/CODEGEIST.md`](./samplechain-forge/CODEGEIST.md).

## React MVP

```bash
npm install
npm run dev
```

## Forge app

```bash
nvm use 24
cd samplechain-forge
npm install
forge deploy --non-interactive -e development
forge install
```

Then open **Rovo Chat → Browse agents → SampleChain**.
