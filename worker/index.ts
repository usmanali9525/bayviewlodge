// Cloudflare Worker entry.
// Static pages are served straight from ./dist by Workers static assets; only
// requests matching `run_worker_first` in wrangler.jsonc (/api/*) reach this code.

interface Env {
  ASSETS: Fetcher;
  INQUIRY_TO: string;
  INQUIRY_FROM: string;
  RESEND_API_KEY?: string;
}

const STAY_LABELS: Record<string, string> = {
  cottage: 'Lakefront cottage',
  chalet: 'Log chalet',
  'rv-short': 'RV site, short term',
  'rv-seasonal': 'RV site, seasonal',
  boat: 'Boat rental',
  other: 'General question',
};

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

type Inquiry = {
  stay: string;
  name: string;
  email: string;
  phone: string;
  guests: string;
  arrive: string;
  depart: string;
  pets: boolean;
  boat: boolean;
  message: string;
};

const clean = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max) : '';

// Strip newlines from anything that ends up in an email header.
const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ');

function parse(form: FormData): Inquiry | null {
  const data: Inquiry = {
    stay: clean(form.get('stay'), 20),
    name: oneLine(clean(form.get('name'), 120)),
    email: oneLine(clean(form.get('email'), 200)),
    phone: oneLine(clean(form.get('phone'), 40)),
    guests: clean(form.get('guests'), 3),
    arrive: clean(form.get('arrive'), 10),
    depart: clean(form.get('depart'), 10),
    pets: form.get('pets') === 'yes',
    boat: form.get('boat') === 'yes',
    message: clean(form.get('message'), 4000),
  };
  if (!data.name || !EMAIL_RE.test(data.email)) return null;
  if (!(data.stay in STAY_LABELS)) data.stay = 'other';
  if (data.guests && !/^\d{1,2}$/.test(data.guests)) data.guests = '';
  if (data.arrive && !DATE_RE.test(data.arrive)) data.arrive = '';
  if (data.depart && !DATE_RE.test(data.depart)) data.depart = '';
  return data;
}

function toText(d: Inquiry): string {
  const rows: [string, string][] = [
    ['Interested in', STAY_LABELS[d.stay]],
    ['Name', d.name],
    ['Email', d.email],
    ['Phone', d.phone],
    ['Guests', d.guests],
    ['Arrival', d.arrive],
    ['Departure', d.depart],
    ['Bringing a pet', d.pets ? 'Yes' : ''],
    ['Bringing a boat', d.boat ? 'Yes' : ''],
  ];
  return [
    ...rows.filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`),
    '',
    d.message || '(no message)',
    '',
    '-- Sent from the inquiry form on bayviewlodge.ca',
  ].join('\n');
}

function respond(request: Request, status: number, body: Record<string, unknown>, redirectTo: string): Response {
  const wantsJson = (request.headers.get('Accept') ?? '').includes('application/json');
  if (wantsJson) {
    return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
  }
  // Plain HTML form post (JavaScript disabled): send the visitor to a page.
  return Response.redirect(new URL(redirectTo, request.url).toString(), 303);
}

async function handleInquiry(request: Request, env: Env): Promise<Response> {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: { Allow: 'POST' } });
  }

  const type = request.headers.get('Content-Type') ?? '';
  if (!type.includes('multipart/form-data') && !type.includes('application/x-www-form-urlencoded')) {
    return respond(request, 415, { ok: false, error: 'invalid' }, '/contact?status=error#inquiry');
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return respond(request, 400, { ok: false, error: 'invalid' }, '/contact?status=error#inquiry');
  }

  // Honeypot: bots fill every field. Pretend success.
  if (clean(form.get('company'), 200)) {
    return respond(request, 200, { ok: true }, '/thank-you');
  }

  const inquiry = parse(form);
  if (!inquiry) {
    return respond(request, 422, { ok: false, error: 'invalid' }, '/contact?status=error#inquiry');
  }

  if (!env.RESEND_API_KEY) {
    return respond(request, 503, { ok: false, error: 'not_configured' }, '/contact?status=unavailable#inquiry');
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: env.INQUIRY_FROM,
      to: [env.INQUIRY_TO],
      reply_to: inquiry.email,
      subject: `Website inquiry: ${STAY_LABELS[inquiry.stay]} (${inquiry.name})`,
      text: toText(inquiry),
    }),
  });

  if (!res.ok) {
    console.error('Inquiry email failed', res.status, await res.text().catch(() => ''));
    return respond(request, 502, { ok: false, error: 'send_failed' }, '/contact?status=error#inquiry');
  }

  return respond(request, 200, { ok: true }, '/thank-you');
}

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/inquiry') return handleInquiry(request, env);
    if (url.pathname.startsWith('/api/')) return new Response('Not Found', { status: 404 });
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
