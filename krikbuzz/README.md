# Krikbuzz Live
Real-time match centre. Node 22.13+, `ws`, SQLite, Groq (any OpenAI-compatible API).

Run: `npm install && npm start` (port 3000). Test: `npm test`.
Env: `SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `LLM_KEY`, optional `LLM_MODEL`, `LLM_URL`, `DB_PATH` (use a persistent disk).
Overs are numbered from 1; predictions open only for the next over.

## Design notes
- **Reconnect:** the client sends its last `seq`. The server replays and subscribes in one synchronous tick, so there are no gaps.
- **No invented stats:** code computes the facts; the model sees only those; any reply containing a number absent from them is rejected. Common questions skip the model.
- **100k fans:** one process breaks first (socket memory, chat fan-out, synchronous SQLite). Next: several WebSocket nodes with Redis pub/sub, one simulator, Postgres, chat sampling.

## Not done
Redis scale-out, PWA, push. Commentary falls back to templates without an LLM or when nobody is watching.
