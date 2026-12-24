import {
  getCloudinaryConfig,
  signCloudinaryParams,
  verifyAdminToken,
} from './_lib/cloudinary.js';

const ALLOWED_TIKTOK_HOSTS = new Set([
  'tiktok.com',
  'www.tiktok.com',
  'm.tiktok.com',
  'vm.tiktok.com',
  'vt.tiktok.com',
]);

function extractOgImage(html) {
  const patterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
  ];
  for (const regex of patterns) {
    const match = html.match(regex);
    if (match && match[1]) {
      return match[1].replace(/&amp;/g, '&').trim();
    }
  }
  return null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!verifyAdminToken(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const rawUrl = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!rawUrl) {
      return res.status(400).json({ thumbnailUrl: null });
    }

    let parsedUrl;
    try {
      parsedUrl = new URL(rawUrl);
    } catch {
      return res.status(400).json({ thumbnailUrl: null });
    }

    const hostname = parsedUrl.hostname.toLowerCase();
    if (parsedUrl.protocol !== 'https:' || !ALLOWED_TIKTOK_HOSTS.has(hostname)) {
      return res.status(400).json({ thumbnailUrl: null });
    }

    const pageRes = await fetch(parsedUrl.toString(), {
      method: 'GET',
      headers: {
        'User-Agent': 'facebookexternalhit/1.1',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
      signal: AbortSignal.timeout(8000),
    });

    if (!pageRes.ok) {
      return res.status(200).json({ thumbnailUrl: null });
    }

    const html = await pageRes.text();
    const ogImageUrl = extractOgImage(html);
    if (!ogImageUrl || !ogImageUrl.startsWith('https://')) {
      return res.status(200).json({ thumbnailUrl: null });
    }

    const imgRes = await fetch(ogImageUrl, {
      method: 'GET',
      headers: { 'User-Agent': 'facebookexternalhit/1.1' },
      signal: AbortSignal.timeout(8000),
    });

    if (!imgRes.ok) {
      return res.status(200).json({ thumbnailUrl: null });
    }

    const contentType = imgRes.headers.get('content-type') || 'image/jpeg';
    if (!contentType.startsWith('image/')) {
      return res.status(200).json({ thumbnailUrl: null });
    }

    const arrayBuffer = await imgRes.arrayBuffer();
    const imageBlob = new Blob([arrayBuffer], { type: contentType });

    const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
    if (!cloudName || !apiKey || !apiSecret) {
      return res.status(200).json({ thumbnailUrl: null });
    }

    const folder = 'wdz/video-thumbnails';
    const timestamp = Math.round(Date.now() / 1000);
    const signature = signCloudinaryParams({ folder, timestamp }, apiSecret);

    const cldForm = new FormData();
    cldForm.append('file', imageBlob, 'tiktok-thumb.jpg');
    cldForm.append('api_key', apiKey);
    cldForm.append('timestamp', String(timestamp));
    cldForm.append('folder', folder);
    cldForm.append('signature', signature);

    const cldRes = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      { method: 'POST', body: cldForm }
    );

    if (!cldRes.ok) {
      return res.status(200).json({ thumbnailUrl: null });
    }

    const data = await cldRes.json();
    return res.status(200).json({ thumbnailUrl: data.secure_url || null });
  } catch {
    return res.status(200).json({ thumbnailUrl: null });
  }
}
