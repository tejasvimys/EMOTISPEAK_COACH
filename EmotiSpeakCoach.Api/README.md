# EmotiSpeakCoach.Api

Backend API for the EmotiSpeak Coach web MVP.

## What it currently supports

- JWT auth (`/api/auth/register`, `/api/auth/login`, `/api/auth/me`)
- Child profile CRUD for MVP usage
- Sound target listing (`/api/soundtargets`)
- **Backend-driven word lists** per sound target (`/api/soundtargets/{id}/words`)
  - 3 sounds seeded: /r/, /s/, /l/ with 5 words each
  - Word entity with text, optional image URL, sort order, active flag
  - SoundTargetService abstraction for clean data access
- Session start/end and utterance capture endpoints used by the web flow
- EF Core migrations + startup seeding for sound target and word data

## Local PostgreSQL setup

Use a local PostgreSQL instance on:

- Host: `localhost`
- Port: `5432`
- Database: `emotispeakcoach`
- Username: `postgres`

Store secrets with `dotnet user-secrets` (do not commit passwords):

- `ConnectionStrings:DefaultConnection`
- `Postgres:Password` (server/default password)
- `Postgres:LocalPassword` (optional local override when host is localhost)
- `Jwt:SigningKey`

The API will use `Postgres:LocalPassword` for localhost connections when present; otherwise it falls back to `Postgres:Password`.
