import {
  createAdminToken,
  getAdminPassword,
  verifyAdminToken,
} from './_lib/cloudinary.js';

export default async function handler(req, res) {
  if (req.method === 'GET') {
    const authenticated = verifyAdminToken(req);
    return res.status(200).json({ authenticated });
  }

  if (req.method === 'POST') {
    const { password = '' } = req.body || {};
    const expected = getAdminPassword();

    if (!password || String(password) !== String(expected)) {
      return res.status(401).json({ error: 'Mật khẩu không chính xác.' });
    }

    const token = createAdminToken();
    return res.status(200).json({ token, authenticated: true });
  }

  return res.status(405).json({ error: 'Method not allowed' });
}
