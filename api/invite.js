const crypto = require('crypto');
const { isPersistent, createInvite, consumeInvite } = require('./_store');

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.end(JSON.stringify(payload));
}

const BOT_UA_PATTERN = /bot|crawler|spider|preview|whatsapp|facebookexternalhit|facebot|instagram|telegram|twitterbot|slackbot|linkedinbot|discordbot|applebot/i;

function isPreviewBot(req) {
  const ua = String(req.headers['user-agent'] || '');
  return BOT_UA_PATTERN.test(ua);
}

function getBaseUrl(req) {
  const proto = req.headers['x-forwarded-proto'] || 'https';
  const host = req.headers['x-forwarded-host'] || req.headers.host || 'bell-beauty-in-motion.vercel.app';
  return `${proto}://${host}`;
}

module.exports = async function handler(req, res) {
  const method = req.method || 'GET';

  try {
    if (method === 'POST') {
      const expectedPin = String(process.env.BELL_ADMIN_PIN || '2026').trim();
      const providedPin = String(req.headers['x-admin-pin'] || '').trim();
      if (!providedPin || providedPin !== expectedPin) {
        return sendJson(res, 401, { error: 'Non autorisé.' });
      }

      let body = {};
      if (typeof req.body === 'string') {
        try { body = JSON.parse(req.body); } catch (_) { body = {}; }
      } else if (req.body && typeof req.body === 'object') {
        body = req.body;
      }

      const label = String(body.label || '').trim().slice(0, 80);
      const token = crypto.randomBytes(18).toString('base64url');
      const record = {
        label,
        createdAt: new Date().toISOString(),
        used: false,
        usedAt: null
      };

      const persistent = await createInvite(token, record);
      const url = `${getBaseUrl(req)}/?invite=${encodeURIComponent(token)}`;
      return sendJson(res, 201, { token, url, label, persistent });
    }

    if (method === 'GET') {
      const urlObj = new URL(req.url, getBaseUrl(req));
      const token = (urlObj.searchParams.get('token') || '').trim();

      if (!token) {
        return sendJson(res, 200, {
          status: 'ready',
          persistent: isPersistent()
        });
      }

      if (isPreviewBot(req)) {
        return sendJson(res, 200, {
          valid: true,
          preview: true,
          persistent: isPersistent()
        });
      }

      const result = await consumeInvite(token);
      if (result.status === 'ok') {
        return sendJson(res, 200, {
          valid: true,
          label: result.label,
          persistent: result.persistent
        });
      }
      if (result.status === 'used') {
        return sendJson(res, 410, {
          valid: false,
          reason: 'used',
          usedAt: result.usedAt,
          persistent: result.persistent
        });
      }
      return sendJson(res, 404, {
        valid: false,
        reason: 'invalid',
        persistent: result.persistent
      });
    }

    res.setHeader('Allow', 'GET, POST');
    return sendJson(res, 405, { error: 'Méthode non autorisée.' });
  } catch (err) {
    return sendJson(res, 500, { error: 'Erreur interne.', detail: String(err.message || err) });
  }
};
