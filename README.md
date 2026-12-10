# SampleChain

MVP for tracking medical specimens from collection through courier handoff to laboratory result.

## What it does

- **Register** a specimen and get a synthetic tracking ID (`SC-XXXX-XXXX`)
- **Search / scan** by tracking ID, patient ref, or facility
- **Record handoffs** (dispatch, courier pickup, receipt, processing, rejection, result return)
- **Flag delays** when time between events exceeds thresholds
- **Show full chain of custody** for each specimen

Data persists in `localStorage` (no backend). Seed specimens load on first visit.

## Run

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

## Stack

React + Vite, date-fns, lucide-react.
