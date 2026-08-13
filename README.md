# StellarTarget Backend

The Node.js + TypeScript + Express API for StellarTarget — an open-source Stellar blockchain time capsule.

This service indexes capsule metadata from on-chain events into a PostgreSQL database and generates shareable links. It never stores or returns message content — messages live exclusively on-chain.

## How it fits together

```
stellartarget-contract  ← Soroban smart contract (Rust) — enforces all rules on-chain
stellartarget-backend   ← this repo — indexes metadata, serves shareable links
stellartarget-app       ← Next.js frontend — calls this API and the contract directly
```

## Prerequisites

- Node.js 18+
- PostgreSQL 14+

## Setup

```bash
git clone https://github.com/stellartarget/stellartarget-backend.git
cd stellartarget-backend
npm install
cp .env.example .env
```

Edit `.env` — see [Environment Variables](#environment-variables) below.

Create the database schema:

```bash
psql $DATABASE_URL -f src/db/schema.sql
```

## Running locally

```bash
npm run dev
```

API runs at `http://localhost:4000`.

## Building for production

```bash
npm run build
npm start
```

## Running tests

```bash
npm test
```

## API Endpoints

| Method | Path | Description |
|---|---|---|
| `POST` | `/capsules` | Index a new capsule after on-chain creation |
| `GET` | `/capsules/:id` | Get capsule metadata by ID |
| `GET` | `/capsules?recipient=` | List all capsules for a recipient address |
| `GET` | `/capsules?creator=` | List all capsules for a creator address |
| `PATCH` | `/capsules/:id/claim` | Mark a capsule as claimed |

All errors return `{ error: string, code: string }`.

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `NETWORK` | Yes | `testnet` or `mainnet` — must match the deployed contract |
| `PORT` | No | Port to listen on (default: `4000`) |
| `FRONTEND_URL` | No | Base URL used to generate shareable links (default: `http://localhost:3000`) |

## Project structure

```
src/
  db/
    pool.ts         # PostgreSQL connection pool
    schema.sql      # Table definitions and indexes
  middleware/
    errorHandler.ts # Global Express error handler
  routes/
    capsules.ts     # All /capsules route handlers
  services/
    CapsuleService.ts  # Database queries
    LinkService.ts     # Shareable link generation
  index.ts          # Express app entry point
  types.ts          # Shared TypeScript types
```

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).
