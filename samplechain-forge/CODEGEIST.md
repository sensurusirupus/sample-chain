# SampleChain × Codegeist 2026

## Category
**Apps for Specialized Industries** — healthcare specimen referral networks.

## Problem
A specimen can be collected at one facility, transported by courier, received by a different lab, rejected, delayed, or lost. Referring facilities often do not know what happened.

## Forge alignment
| Capability | How SampleChain uses it |
|---|---|
| **Jira** | Issue panel shows chain-of-custody board on clinical/ops issues |
| **Jira Service Management** | Queue page for delayed specimens (ops triage) |
| **Rovo agent** | `SampleChain` agent registers specimens, looks up tracking IDs, records handoffs |
| **Rovo skill** | `specimen-custody` reusable skill + actions for other agents |
| **Forge storage** | Specimens + custody events persisted in app KVS |

## Bonus prize target
**Best Agents — Rovo/Assignable agents** via `rovo:agent`, `rovo:skill`, and `action` modules.

## Runbook
```bash
nvm use 24
cd samplechain-forge
npm install
forge deploy --non-interactive -e development
forge install --demo-site -e development -p Jira --confirm-scopes
```

## Current demo site
- **URL:** https://one-atlas-wxny.atlassian.net
- **Installed:** Jira (development) — JSM queue modules are available on the same site
- **Console:** https://developer.atlassian.com/console/myapps/df29e4be-28db-4523-ad45-2a4a961838b2

### Try it
1. Open https://one-atlas-wxny.atlassian.net and log in as the Forge account.
2. Open any Jira issue → look for the **SampleChain custody** panel.
3. Open **Rovo Chat → Browse agents → SampleChain**.
4. Try:
   - “Register a new specimen referral”
   - “Which specimens are delayed?”
   - “Track specimen SC-…” (use an ID the agent returns)

## Demo script (for video)
1. Ask SampleChain to register a sputum GeneXpert referral.
2. Show the tracking ID and custody start event.
3. Record dispatch + lab receipt handoffs.
4. Open the Jira **SampleChain custody** panel / JSM delays queue.
5. Ask Rovo: “Which specimens are delayed?” and show the answer.
