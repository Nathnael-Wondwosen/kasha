import nodemailer from 'nodemailer';
import { SiteSettings } from '../models/SiteSettings.js';
import { COMPANY } from '../seed/companyProfile.js';

/*
 * Emails each new order request to the company inbox.
 * Needs SMTP_USER and SMTP_PASS (for Gmail, an "app password"). Without them nothing is sent;
 * the request is still saved and listed in the admin dashboard.
 */
let transport = null;

function getTransport() {
  const { SMTP_USER: user, SMTP_PASS: pass } = process.env;
  if (!user || !pass) return null;
  const port = Number(process.env.SMTP_PORT || 465);
  transport ||= nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user, pass },
    connectionTimeout: 8000,
    socketTimeout: 8000,
  });
  return transport;
}

export async function notifyNewOrder(order) {
  try {
    const mail = getTransport();
    if (!mail) {
      console.warn(`[mail] SMTP is not configured; no email sent for ${order.referenceCode}.`);
      return;
    }
    const settings = await SiteSettings.findOne({ singletonKey: 'primary' }, { 'contacts.email': 1 }).lean();
    const rows = [
      ['Reference', order.referenceCode],
      ['Organization', order.company],
      ['Organization type', order.organizationType],
      ['Contact person', order.buyerName],
      ['Email', order.email],
      ['Phone', order.phone],
      ['Category', order.category],
      ['Products and quantity', order.productName],
      ['Delivery location and timeline', order.destination],
      ['Notes', order.notes],
    ];
    await mail.sendMail({
      from: process.env.SMTP_USER,
      to: process.env.ORDER_NOTIFY_TO || settings?.contacts?.email || COMPANY.contacts.email,
      replyTo: order.email,
      subject: `New order request ${order.referenceCode}`,
      text: rows.map(([label, value]) => `${label}: ${value || '-'}`).join('\n'),
    });
  } catch (err) {
    console.error(`[mail] Could not send the email for ${order.referenceCode}:`, err.message);
  }
}
