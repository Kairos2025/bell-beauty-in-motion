// Shared KV/Redis store adapter for single-use invite links.
// Uses Upstash Redis / Vercel KV REST env vars when configured, with an in-memory fallback.
const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL || '';
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN || '';

const memStore = globalThis.__BELL_INVITE_MEM__ || (globalThis.__BELL_INVITE_MEM__ = new Map());
const TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days max lifetime before auto-expiry

function isPersistent() {
  return Boolean(REDIS_URL && REDIS_TOKEN);
}

async function redisCmd(command) {
  const res = await fetch(REDIS_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${REDIS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(command)
  });
  if (!res.ok) {
    throw new Error(`Redis error ${res.status}`);
  }
  const data = await res.json();
  return data.result;
}

async function createInvite(token, record) {
  const key = `bell:invite:${token}`;
  const value = JSON.stringify(record);
  if (isPersistent()) {
    await redisCmd(['SET', key, value, 'EX', String(TTL_SECONDS)]);
    return true;
  }
  memStore.set(key, record);
  return false;
}

async function consumeInvite(token) {
  const key = `bell:invite:${token}`;
  const now = new Date().toISOString();

  if (isPersistent()) {
    const raw = await redisCmd(['GET', key]);
    if (!raw) return { status: 'invalid', persistent: true };
    const record = JSON.parse(raw);
    if (record.used) return { status: 'used', usedAt: record.usedAt, persistent: true };

    record.used = true;
    record.usedAt = now;
    // Keep tombstone for 7 days so subsequent opens always show "already used"
    await redisCmd(['SET', key, JSON.stringify(record), 'EX', String(TTL_SECONDS)]);
    return { status: 'ok', label: record.label || '', persistent: true };
  }

  const record = memStore.get(key);
  if (!record) return { status: 'invalid', persistent: false };
  if (record.used) return { status: 'used', usedAt: record.usedAt, persistent: false };
  record.used = true;
  record.usedAt = now;
  memStore.set(key, record);
  return { status: 'ok', label: record.label || '', persistent: false };
}

module.exports = {
  isPersistent,
  createInvite,
  consumeInvite
};
