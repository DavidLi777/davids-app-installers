import { createClientFromRequest } from 'npm:@base44/sdk@0.8.63';

const STORE_EMAIL = 'davidsapplicationstore@gmail.com';
const OWNER_EMAIL = 'davidlisina@gmail.com';

// Called by the "Send Newsletter Signup Email" workflow when someone subscribes in the email box.
// Admin-only, so nobody can call it directly to send emails.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { subscriber_id } = await req.json().catch(() => ({}));
    if (!subscriber_id) return Response.json({ error: 'Missing subscriber_id' }, { status: 400 });
    const sub = await base44.asServiceRole.entities.NewsletterSubscriber.get(subscriber_id)
      .catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!sub) return Response.json({ error: 'Subscriber not found' }, { status: 404 });

    const email = {
      subject: `New subscriber: ${sub.email}`,
      body: `Someone signed up in the email box on David's Application Store.<br><br><b>Email:</b> ${String(sub.email).replace(/[<>&]/g, '')}<br><b>Signed up from:</b> ${String(sub.source || 'site').replace(/[<>&]/g, '')}<br><b>Time:</b> ${new Date(sub.created_date || Date.now()).toUTCString()}<br><br>Every subscriber is also listed on the developer page under Subscribers.`,
      from_name: "David's Application Store",
    };
    const sentTo = [];
    try { await base44.asServiceRole.integrations.Core.SendEmail({ to: STORE_EMAIL, ...email }); sentTo.push(STORE_EMAIL); }
    catch (err) { console.error('Sending to store address failed:', err.message); }
    if (!sentTo.length) { await base44.asServiceRole.integrations.Core.SendEmail({ to: OWNER_EMAIL, ...email }); sentTo.push(OWNER_EMAIL); }
    return Response.json({ success: true, sentTo });
  } catch (error) {
    console.error('notifyNewsletterSubscriber error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}
