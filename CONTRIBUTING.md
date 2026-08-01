# Contributing to StellarTarget Backend

Thanks for your interest in contributing. This repo is the Node.js + TypeScript + Express API for StellarTarget — it indexes capsule metadata and serves shareable links.

## Getting Started

```bash
git clone https://github.com/stellartarget/stellartarget-backend.git
cd stellartarget-backend
npm install
cp .env.example .env
# Edit .env — set DATABASE_URL and NETWORK=testnet
npm run dev
```

You'll need a PostgreSQL instance. Run the schema:
```bash
psql $DATABASE_URL -f src/db/schema.sql
```

## How to Contribute

1. Browse open issues — look for `good-first-issue` or `help-wanted` labels
2. Comment on an issue to claim it before starting work
3. Fork the repo and create a branch: `git checkout -b feat/your-feature`
4. Make your changes — keep them scoped to the issue
5. Open a pull request linking the issue: `Closes #123`

## Code Style

- TypeScript strict mode
- Routes go in `src/routes/`
- Business logic goes in `src/services/`
- Database queries go in `src/services/CapsuleService.ts`
- All API errors must return `{ error: string, code: string }`

## Pull Request Requirements

- Link the issue: `Closes #123`
- No TypeScript errors
- No raw SQL outside of service files
- Message content must never be stored or returned by the backend

## Questions

Open a GitHub Discussion or comment on the relevant issue.
