1. Core entities (Phase 1)

User

id, email, password_hash, created_at

Child

id, user_id, name_or_nickname, age, created_at

Session

id, child_id, started_at, ended_at, device_type, avg_accuracy, total_attempts

Utterance

id, session_id, target_word, recognized_text, accuracy_score, created_at, audio_url (optional)

SoundTarget (for /r/, /s/, etc., even if Phase 1 uses one)

id, code (e.g., "R"), display_name

2. Minimal REST API (Phase 1)
You can refine names, but something like:

Auth

POST /api/auth/register – parent sign‑up

POST /api/auth/login – returns JWT

Children

GET /api/children – list children for logged‑in user

POST /api/children – create child profile

Sessions

POST /api/sessions – start session for a child (returns session_id)

PATCH /api/sessions/{id}/end – end session, send ended_at

GET /api/sessions?childId=... – list sessions for child

Utterances

POST /api/utterances – create utterance attempt

body: session_id, target_word, recognized_text, accuracy_score, (optional audio_url)

Progress

GET /api/children/{id}/summary – sessions per week + average accuracy over time