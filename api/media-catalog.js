import {
  CATALOG_PUBLIC_ID,
  EMPTY_CATALOG,
  getCloudinaryConfig,
  signCloudinaryParams,
  verifyAdminToken,
} from './_lib/cloudinary.js';

function sanitizeCatalog(input) {
  const data = input && typeof input === 'object' ? input : {};
  return {
    videos: Array.isArray(data.videos) ? data.videos : [],
    customPosters: Array.isArray(data.customPosters) ? data.customPosters : [],
    customLive: Array.isArray(data.customLive) ? data.customLive : [],
    hiddenIds: Array.isArray(data.hiddenIds) ? data.hiddenIds : [],
    updatedAt: new Date().toISOString(),
  };
}

export default async function handler(req, res) {
  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();

  if (req.method === 'GET') {
    res.setHeader('Cache-Control', 'no-store, max-age=0');
    try {
      const url = `https://res.cloudinary.com/${cloudName}/raw/upload/${CATALOG_PUBLIC_ID}?t=${Date.now()}`;
      const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
      if (!response.ok) {
        return res.status(200).json(EMPTY_CATALOG);
      }
      const json = await response.json();
      return res.status(200).json({
        ...EMPTY_CATALOG,
        ...json,
      });
    } catch {
      return res.status(200).json(EMPTY_CATALOG);
    }
  }

  if (req.method === 'PUT' || req.method === 'POST') {
    if (!verifyAdminToken(req)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    try {
      const catalog = sanitizeCatalog(req.body);
      const jsonBlob = new Blob([JSON.stringify(catalog, null, 2)], {
        type: 'application/json',
      });

      const timestamp = Math.round(Date.now() / 1000);
      const params = {
        invalidate: 'true',
        overwrite: 'true',
        public_id: CATALOG_PUBLIC_ID,
        timestamp,
      };
      const signature = signCloudinaryParams(params, apiSecret);

      const form = new FormData();
      form.append('file', jsonBlob, 'media-catalog.json');
      form.append('api_key', apiKey);
      form.append('timestamp', String(timestamp));
      form.append('public_id', CATALOG_PUBLIC_ID);
      form.append('overwrite', 'true');
      form.append('invalidate', 'true');
      form.append('signature', signature);

      const cldRes = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/raw/upload`,
        { method: 'POST', body: form }
      );

      if (!cldRes.ok) {
        const errText = await cldRes.text().catch(() => '');
        return res.status(502).json({
          error: 'Không thể lưu dữ liệu lên Cloudinary.',
          detail: errText,
        });
      }

      return res.status(200).json({ ok: true, catalog });
    } catch (err) {
      return res.status(500).json({
        error: err?.message || 'Lỗi máy chủ khi lưu catalog.',
      });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
