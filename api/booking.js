import nodemailer from 'nodemailer';

const SYSTEM_EMAIL = process.env.SMTP_USER || 'artandtech.id.vn@gmail.com';
const OWNER_EMAIL = process.env.BOOKING_TO_EMAIL || 'djwilddragonz@gmail.com';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const smtpPass = process.env.SMTP_PASS;
  if (!smtpPass) {
    return res.status(500).json({
      error: 'SMTP_PASS is not configured on the server.',
    });
  }

  try {
    const {
      name = '',
      contact = '',
      date = '',
      location = '',
      eventType = 'Club / Guest Set',
      notes = '',
    } = req.body || {};

    if (!name.trim() || !contact.trim()) {
      return res.status(400).json({
        error: 'Name and contact information are required.',
      });
    }

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: SYSTEM_EMAIL,
        pass: smtpPass,
      },
    });

    const isEmailContact = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.trim());

    const subject = `[BOOKING] ${location || 'New Event'} — ${date || 'TBD'} (${name})`;

    const textBody = [
      'NEW BOOKING INQUIRY — WILDDRAGONZ (DJ WD)',
      '========================================',
      `Name / Organizer : ${name}`,
      `Contact          : ${contact}`,
      `Event Format     : ${eventType}`,
      `Event Date       : ${date || 'TBD'}`,
      `City / Venue     : ${location || 'TBD'}`,
      `Notes            : ${notes || '-'}`,
      '========================================',
      `Sent via system mailer: ${SYSTEM_EMAIL}`,
    ].join('\n');

    const logoUrl =
      'https://res.cloudinary.com/sm0rinld/image/upload/e_trim:20,f_auto,q_auto,w_520/wdz/brand/logo-wilddragonz.jpg';

    const htmlBody = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <meta name="color-scheme" content="only dark" />
          <meta name="supported-color-schemes" content="only dark" />
        </head>
        <body style="margin:0; padding:0; background-color:#000000; background-image:linear-gradient(#000000,#000000);" bgcolor="#000000">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#000000" style="background-color:#000000; background-image:linear-gradient(#000000,#000000); width:100%; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <tr>
              <td align="center" bgcolor="#000000" style="background-color:#000000; background-image:linear-gradient(#000000,#000000); padding:20px 12px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#090d0f" style="max-width:560px; width:100%; background-color:#090d0f; background-image:linear-gradient(#090d0f,#090d0f); border:none; border-radius:16px; overflow:hidden;">
                  <!-- Pure Black Cropped Logo Header -->
                  <tr>
                    <td align="center" bgcolor="#000000" style="background-color:#000000; background-image:linear-gradient(#000000,#000000); padding:26px 24px 18px;">
                      <img src="${logoUrl}" alt="WILDDRAGONZ" style="display:block; margin:0 auto; max-width:250px; width:82%; height:auto;" />
                      <div style="margin-top:12px; font-size:10px; letter-spacing:3px; text-transform:uppercase; color:#5eead4;">
                        Official Booking Dossier
                      </div>
                    </td>
                  </tr>

                  <!-- Dark 1px Divider -->
                  <tr>
                    <td height="1" style="height:1px; line-height:1px; font-size:1px; background-color:#000000; background-image:linear-gradient(#142428,#142428);">&nbsp;</td>
                  </tr>

                  <!-- Body -->
                  <tr>
                    <td bgcolor="#090d0f" style="background-color:#090d0f; background-image:linear-gradient(#090d0f,#090d0f); padding:22px 22px 24px; color:#c2ccd0;">
                      <h2 style="margin:0 0 14px; font-size:18px; color:#c8d2d6; letter-spacing:0.3px;">
                        New Booking Inquiry
                      </h2>
                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size:14px;">
                        <tr>
                          <td style="padding:10px 12px 10px 0; color:#8a969c; width:118px; vertical-align:top;">Organizer</td>
                          <td style="padding:10px 0; color:#c2ccd0; font-weight:600;">${escapeHtml(name)}</td>
                        </tr>
                        <tr><td colspan="2" height="1" style="height:1px; line-height:1px; font-size:1px; background-image:linear-gradient(#111a1d,#111a1d);">&nbsp;</td></tr>
                        <tr>
                          <td style="padding:10px 12px 10px 0; color:#8a969c; vertical-align:top;">Contact</td>
                          <td style="padding:10px 0; color:#5eead4; font-weight:600;">${escapeHtml(contact)}</td>
                        </tr>
                        <tr><td colspan="2" height="1" style="height:1px; line-height:1px; font-size:1px; background-image:linear-gradient(#111a1d,#111a1d);">&nbsp;</td></tr>
                        <tr>
                          <td style="padding:10px 12px 10px 0; color:#8a969c; vertical-align:top;">Format</td>
                          <td style="padding:10px 0; color:#c2ccd0;">${escapeHtml(eventType)}</td>
                        </tr>
                        <tr><td colspan="2" height="1" style="height:1px; line-height:1px; font-size:1px; background-image:linear-gradient(#111a1d,#111a1d);">&nbsp;</td></tr>
                        <tr>
                          <td style="padding:10px 12px 10px 0; color:#8a969c; vertical-align:top;">Event Date</td>
                          <td style="padding:10px 0; color:#c2ccd0;">${escapeHtml(date || 'TBD')}</td>
                        </tr>
                        <tr><td colspan="2" height="1" style="height:1px; line-height:1px; font-size:1px; background-image:linear-gradient(#111a1d,#111a1d);">&nbsp;</td></tr>
                        <tr>
                          <td style="padding:10px 12px 10px 0; color:#8a969c; vertical-align:top;">City / Venue</td>
                          <td style="padding:10px 0; color:#c2ccd0;">${escapeHtml(location || 'TBD')}</td>
                        </tr>
                      </table>

                      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#0d1518" style="margin-top:16px; background-color:#0d1518; background-image:linear-gradient(#0d1518,#0d1518); border-radius:10px; border:none;">
                        <tr>
                          <td style="padding:14px;">
                            <div style="font-size:10px; letter-spacing:2px; text-transform:uppercase; color:#8a969c; margin-bottom:6px;">Set Details / Notes</div>
                            <div style="font-size:13px; color:#c2ccd0; white-space:pre-wrap; line-height:1.55;">${escapeHtml(notes || '-')}</div>
                          </td>
                        </tr>
                      </table>

                      <div style="margin-top:18px; font-size:11px; color:#78848a; text-align:center;">
                        WildDragonz System Mailer &bull; ${SYSTEM_EMAIL} &rarr; ${OWNER_EMAIL}
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </body>
      </html>
    `;

    await transporter.sendMail({
      from: `"WildDragonz Booking" <${SYSTEM_EMAIL}>`,
      to: OWNER_EMAIL,
      ...(isEmailContact ? { replyTo: contact.trim() } : {}),
      subject,
      text: textBody,
      html: htmlBody,
    });

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Booking email error:', err);
    return res.status(500).json({ error: 'Failed to send booking email.' });
  }
}
