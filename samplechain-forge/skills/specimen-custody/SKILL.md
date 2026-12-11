---
name: specimen-custody
description: Track medical specimen referrals end to end. Use this skill when users ask about SampleChain tracking IDs, custody handoffs, delayed specimens, courier assignments, lab receipt, rejection reasons, or result-return status in a healthcare referral network.
allowed-tools: register-specimen get-specimen list-delayed-specimens record-handoff
---

# Specimen custody workflow

Use SampleChain actions to keep a complete chain of custody for medical specimens.

## When to use which tool

1. `register-specimen` — start a new referral with patient reference, sample type, test, referring facility, and destination lab.
2. `get-specimen` — answer “where is this sample?” using a tracking ID like `SC-XXXX-XXXX`.
3. `list-delayed-specimens` — surface specimens that exceeded expected handoff times.
4. `record-handoff` — append the next custody event (dispatch, courier pickup, receipt, processing, rejection, result return).

## Response style

- Lead with the tracking ID and current status.
- Call out delay flags and rejection reasons explicitly.
- Recommend the next operational step for the referring facility or lab.
- Prefer chronological custody summaries over raw JSON dumps.

## Example questions this skill handles

- Register a sputum GeneXpert referral from Korle Bu to Noguchi.
- What happened to specimen SC-AB12-CD34?
- Which specimens are delayed right now?
- Record that Central Reference Lab received SC-AB12-CD34.
