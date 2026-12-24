import crypto from 'crypto';

export function getCloudinaryConfig() {
  const cloudName =
    process.env.CLOUDINARY_CLOUD_NAME ||
    process.env.VITE_CLOUDINARY_CLOUD_NAME ||
    'sm0rinld';
  const apiKey = process.env.CLOUDINARY_API_KEY || '826196816466586';
  const apiSecret =
    process.env.CLOUDINARY_API_SECRET || '6ZOzITJVFKGEn0XYWzEMx8S4BHs';

  return { cloudName, apiKey, apiSecret };
}

export function signCloudinaryParams(params, apiSecret) {
  const sorted = Object.keys(params)
    .filter((k) => params[k] !== undefined && params[k] !== null && params[k] !== '')
    .sort()
    .map((k) => `${k}=${params[k]}`)
    .join('&');

  return crypto
    .createHash('sha1')
    .update(`${sorted}${apiSecret}`)
    .digest('hex');
}

function getAuthSecret() {
  return (
    process.env.ADMIN_SECRET ||
    process.env.CLOUDINARY_API_SECRET ||
    'wdz-admin-session-secret-2026'
  );
}

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || 'wdz2026';
}

export function createAdminToken() {
  const exp = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  const payload = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(req) {
  const authHeader = req.headers?.authorization || req.headers?.Authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !token.includes('.')) return false;

  const [payload, sig] = token.split('.');
  if (!payload || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');

  try {
    const a = Buffer.from(sig);
    const b = Buffer.from(expectedSig);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Boolean(decoded?.role === 'admin' && typeof decoded?.exp === 'number' && decoded.exp > Date.now());
  } catch {
    return false;
  }
}

export const CATALOG_PUBLIC_ID = 'wdz/media-catalog.json';

export const EMPTY_CATALOG = {
  videos: [],
  customPosters: [],
  customLive: [],
  hiddenIds: [],
  updatedAt: null,
};
