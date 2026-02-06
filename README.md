# Run Guide (FE + BE)

This repo contains `fe/` (Next.js) and `be/` (NestJS).

## Option A: Docker (Recommended)
Order matters to avoid DB/source errors.

1. Ensure `be/.env.docker` exists and has correct DB variables.
2. Start backend stack (DB, Redis, API).
3. Seed initial data (sources).
4. Start FE (optional) or use full dev compose.

Commands:
```bash
docker compose -f be/docker-compose.yml up --build -d
docker compose -f be/docker-compose.yml exec -T api npm run seed
docker compose -f be/docker-compose.yml restart api
docker compose -f be/docker-compose.yml -f fe/docker-compose.yml up --build -d
```

Ports:
`BE: http://localhost:3000`
`FE: http://localhost:3001`

## Option B: Local (No Docker)
Order matters for DB readiness and seed.

1. Start DB + Redis (via Docker).
2. Run BE in dev mode.
3. Seed initial data.
4. Run FE in dev mode.

Commands:
```bash
docker compose -f be/docker-compose.yml up --build -d db redis
npm --prefix be run start:dev
npm --prefix be run seed
npm --prefix fe run dev
```

If FE needs a different port:
```bash
npm --prefix fe run dev -- --port 3001
```

## Quick Checks
```bash
curl -I http://localhost:3000/health
curl -I http://localhost:3001
```

## Notes
- FE Docker uses `fe/docker-compose.yml` with `../fe` paths to avoid mounting the BE folder.
- If FE shows `next: not found`, rebuild and ensure the FE container runs `npm ci` on start.
