import {
  getCloudinaryConfig,
  signCloudinaryParams,
  verifyAdminToken,
} from './_lib/cloudinary.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!verifyAdminToken(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const { folder = 'wdz/uploads', resourceType = 'image' } = req.body || {};
  const allowedType = resourceType === 'video' ? 'video' : 'image';
  const safeFolder = String(folder).replace(/[^a-zA-Z0-9/_-]/g, '') || 'wdz/uploads';

  const { cloudName, apiKey, apiSecret } = getCloudinaryConfig();
  if (!cloudName || !apiKey || !apiSecret) {
    return res.status(500).json({ error: 'Cloudinary credentials are not configured.' });
  }

  const timestamp = Math.round(Date.now() / 1000);
  const signature = signCloudinaryParams(
    { folder: safeFolder, timestamp },
    apiSecret
  );

  return res.status(200).json({
    cloudName,
    apiKey,
    timestamp,
    folder: safeFolder,
    resourceType: allowedType,
    signature,
  });
}
