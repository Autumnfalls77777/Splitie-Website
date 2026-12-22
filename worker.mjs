import { getLatestRelease } from './release.ts';
import { marketing, downloadResponse } from './marketing-worker.mjs';
const origin = 'https://splivia.xyz';
// The public summary RPC uses the same anonymous access as the app.
const publicUrl = 'https://eisiustntaposaxaqtam.supabase.co';
const publishableKey = 'sb_publishable_c9fEGzvxauI53_HnMcYVYQ_6GQmopY3';
const headers = {
  'Cache-Control': 'private, no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'Referrer-Policy': 'no-referrer',
  'X-Content-Type-Options': 'nosniff',
  'Content-Security-Policy': "default-src 'none'; style-src 'self'; font-src 'self'; img-src 'self'; base-uri 'none'; frame-ancestors 'none'",
};
const escape = value => String(value ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const first = name => String(name || 'Member').trim().split(/\s+/)[0];

// Only pass explicit public fields through, even if the RPC gains new fields.
function summary(row) {
  const members = row.members.map(m => ({ name: first(m.name), balance_paise: Number(m.balance_paise) }));
  // Never guess the original lender from group totals.
  const transfers = (row.direct_transfers ?? [])
    .filter(t => Number.isInteger(t.from) && Number.isInteger(t.to) && members[t.from] && members[t.to]
      && t.from !== t.to && Number.isSafeInteger(t.amount_paise) && t.amount_paise > 0)
    .map(({from, to, amount_paise}) => ({from, to, amount_paise}));
  return {
    trip_name: row.trip_name, emoji: row.emoji, cover: row.cover,
    start_date: row.start_date, end_date: row.end_date,
    currency: row.currency, total_paise: Number(row.total_paise), members, direct_transfers: transfers,
    expenses: (row.expenses ?? []).map(e => ({
      title: e.title, amount_paise: Number(e.amount_paise), payer_name: first(e.payer_name),
      date: e.date, time: e.time, category: e.category,
    })),
    categories: (row.categories ?? []).map(c => ({category: c.category, amount_paise: Number(c.amount_paise)})),
  };
}

function layout(title, body, token) {
  const label = escape(title);
  const description = 'See who paid what and who owes whom on Splivia.';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="theme-color" content="#0F1308"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${label}</title><meta property="og:title" content="${label}">
<meta property="og:type" content="website"><meta property="og:description" content="${description}">
<meta property="og:image" content="${origin}/icon.png"><meta property="og:url" content="${origin}/t/${token}">
<meta name="twitter:card" content="summary"><meta name="twitter:title" content="${label}">
<meta name="twitter:description" content="${description}"><meta name="twitter:image" content="${origin}/icon.png">
<link rel="icon" href="/favicon.png"><link rel="stylesheet" href="/trip.css"></head>
<body><main><nav><a href="/"><img alt="" width="36" height="36" src="/icon.png">Splivia</a><small>View only</small></nav>
${body}<footer>Only trip members can make changes in Splivia.</footer></main></body></html>`;
}

function render(data, token) {
  const formatter = new Intl.NumberFormat('en-IN', {style:'currency',
    currency: ['INR','USD','GBP','EUR','AED'].includes(data.currency) ? data.currency : 'INR'});
  const money = n => formatter.format(Math.abs(n) / 100);
  const date = d => new Date(d+'T00:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
  const time = t => {
    if (!/^\d\d:\d\d$/.test(t)) return '';
    const h = Number(t.slice(0,2));
    return ' · ' + (h % 12 || 12) + t.slice(2) + (h >= 12 ? ' PM' : ' AM');
  };
  const line = (label, value, detail = '') => `<div class="line"><div>${escape(label)}<span>${escape(detail)}</span></div><strong>${escape(value)}</strong></div>`;
  const section = (title, rows) => rows.length ? `<section><h2>${title}</h2>${rows.join('')}</section>` : '';
  const name = i => data.members[i].name;
  return layout(data.trip_name + ' on Splivia', `
    <header data-cover="${escape(data.cover)}"><b>${escape(data.emoji)}</b><h1>${escape(data.trip_name)}</h1>
    <p>${date(data.start_date)} to ${date(data.end_date)} · ${data.members.length} people</p>
    <span>Total spent</span><strong>${money(data.total_paise)}</strong></header>
    <aside><a href="splivia://t/${token}">Open in Splivia</a><a href="https://splivia.xyz/?utm_source=trip_share&amp;utm_medium=referral&amp;utm_campaign=trip_summaries&amp;utm_content=button">Get the app</a></aside>
    <article><div>
    ${section('Who owes whom', data.direct_transfers.map(t => line(name(t.from)+' → '+name(t.to),money(t.amount_paise))))}
    ${section('Net balances', data.members.map(m => line(m.name, m.balance_paise ? money(m.balance_paise) : 'Even',
      m.balance_paise > 0 ? 'Gets back' : m.balance_paise < 0 ? 'Owes' : '')))}
    ${section('By category', data.categories.map(c => line(c.category,money(c.amount_paise))))}
    </div><div>${section('Expenses', data.expenses.map(e => line(e.title, money(e.amount_paise),
      e.payer_name+' · '+e.category+' · '+date(e.date)+time(e.time)))) || (data.total_paise ? '' : '<section>No expenses yet.</section>')}</div></article>`,token);
}

// Invitation pages never fetch or show trip data. Authenticated Splivia
// resolves the capability and asks for confirmation before membership.
function invitationPage(token) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>Join a trip on Splivia</title><link rel="stylesheet" href="/trip.css"><link rel="stylesheet" href="/marketing.css">
<script type="module" src="/marketing.mjs"></script></head>
<body data-invitation="true"><main><nav><a href="/"><img src="/icon.png" alt="" width="36" height="36">Splivia</a></nav>
<header data-cover="lime"><h1>You’re invited to a trip</h1>
<p>Open Splivia to preview your invitation and choose whether to join.</p></header>
<aside><a href="splivia://t/${token}">Open in Splivia</a><a href="/download">Download Android APK</a></aside>
<section><h2>New to Splivia?</h2><p>Install the APK, then return to the original invitation and tap it again. Sign in and confirm your place in the trip.</p>
<p>If your invitation has expired, ask the host for a new link.</p></section></main></body></html>`;
}

const latestApk = 'https://github.com/Autumnfalls77777/Splivia-Website/releases/latest/download/splivia.apk';

async function download(request) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  }
  // Follow GitHub's signed asset redirect here. Never forward cookies or credentials.
  const upstream = new Headers({ 'Accept-Encoding': 'identity', 'User-Agent': 'Splivia-Download' });
  for (const key of ['Range', 'If-Range']) {
    if (request.headers.has(key)) upstream.set(key, request.headers.get(key));
  }
  const controller = new AbortController();
  // Limit the wait for headers, leaving slow transfers free to finish.
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const file = await fetch(latestApk, {
      method: request.method, headers: upstream, redirect: 'follow',
      cache: 'no-store', signal: controller.signal,
    });
    if (file.status === 416) {
      const range = file.headers.get('Content-Range');
      return new Response(null, { status: 416, headers: range ? { ...headers, 'Content-Range': range } : headers });
    }
    const type = file.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase();
    if (![200, 206].includes(file.status) ||
        !['application/octet-stream', 'application/vnd.android.package-archive', 'application/zip'].includes(type)) {
      await file.body?.cancel();
      throw new Error('APK unavailable');
    }
    const result = new Headers(headers);
    result.set('Content-Type', 'application/vnd.android.package-archive');
    result.set('Content-Disposition', 'attachment; filename="splivia.apk"');
    for (const key of ['Content-Length', 'Content-Range', 'Accept-Ranges', 'ETag', 'Last-Modified']) {
      if (file.headers.has(key)) result.set(key, file.headers.get(key));
    }
    return new Response(request.method === 'HEAD' ? null : file.body, { status: file.status, headers: result });
  } catch {
    return new Response('Splivia could not reach the latest APK. Please retry or download directly from ' + latestApk,
      { status: 503, headers: { ...headers, 'Retry-After': '15', 'Content-Type': 'text/plain; charset=utf-8' } });
  } finally {
    clearTimeout(timer);
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === '/lander' || path === '/lander/') {
      return Response.redirect(origin + '/', 308);
    }
    const legal = /^\/(terms|tos|privacy|privacy-policy)(?:\/index\.html|\/)?$/.exec(path);
    if (legal) {
      const target = legal[1].startsWith('privacy') ? '/privacy/' : '/terms/';
      if (path !== target) return Response.redirect(url.origin + target + url.search, 308);
    }
    if (['splivia.xyz', 'www.splivia.xyz'].includes(url.hostname) &&
        ['/', '/index.html'].includes(path) && (url.origin !== origin || path !== '/')) {
      return Response.redirect(origin + '/' + url.search, 308);
    }
    if (path === '/api/release') {
      if (request.method !== 'GET') return new Response(null, { status: 405, headers: { Allow: 'GET' } });
      const cache = globalThis.caches?.default;
      const key = url.origin + path;
      const cached = await cache?.match(key);
      if (cached) return cached;
      try {
        const release = await getLatestRelease();
        const response = Response.json(release, {
          headers: { 'Cache-Control': 'public, max-age=300', 'X-Robots-Tag': 'noindex' },
        });
        if (cache) ctx.waitUntil(cache.put(key, response.clone()));
        return response;
      } catch {
        return Response.json({ error: 'Release unavailable' }, { status: 503, headers });
      }
    }
    if (path.startsWith('/api/marketing/')) return marketing(request,env);
    if (path === '/download' || path === '/download/') {
      return downloadResponse(request,env,ctx,await download(request));
    }
    if (path === '/.well-known/apple-app-site-association') {
      const details = /^[A-Z0-9]{10}$/.test(env.APPLE_TEAM_ID || '') ?
        [{appID: env.APPLE_TEAM_ID+'.app.splivia.mobile', paths:['/t/*']}] : [];
      return Response.json({applinks:{apps:[],details}});
    }
    if (path === '/.well-known/assetlinks.json') {
      const fingerprints = (env.ANDROID_SHA256 || '').toUpperCase().split(',').map(s => s.trim())
        .filter(s => /^([A-F0-9]{2}:){31}[A-F0-9]{2}$/.test(s));
      return Response.json(fingerprints.length ? [{relation:['delegate_permission/common.handle_all_urls'],
        target:{namespace:'android_app',package_name:'app.splivia.mobile',sha256_cert_fingerprints:fingerprints}}] : []);
    }
    // Keep the token in the original URL. Redirecting to /open/ loses it.
    const api = path.startsWith('/api/public/trips/');
    if (!api && !path.startsWith('/t/')) return env.ASSETS.fetch(request);
    const token = path.match(/^\/(?:t|api\/public\/trips)\/([a-zA-Z0-9_-]{12,128})\/?$/)?.[1];
    const html = (body,status) => new Response(body,{status,headers:{...headers,'Content-Type':'text/html; charset=utf-8'}});
    const error = (code,message) => api ? Response.json({error:message},{status:code,headers}) :
      html(layout('Splivia',`<section><h1>${message}</h1><p>${code===404?'Ask the host for a new share link.':'Please try again later.'}</p><a href="https://splivia.xyz/">Get the app</a></section>`,''),code);
    if (!['GET','HEAD'].includes(request.method)) return error(405,'Read only');
    if (!token) return error(404,'Link expired or invalid');
    if (!api && /^i_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(token)) {
      return new Response(request.method === 'HEAD' ? null : invitationPage(token), {headers: {
        ...headers, 'Content-Type':'text/html; charset=utf-8',
        'Content-Security-Policy':headers['Content-Security-Policy'] + "; script-src 'self'; connect-src 'self'",
      }});
    }
    try {
      const limit = await env.TRIP_LIMIT.limit({key:request.headers.get('CF-Connecting-IP') || 'local'});
      if (!limit.success) return error(429,'Too many requests');
      const configured = env.SUPABASE_URL && env.SUPABASE_PUBLISHABLE_KEY;
      const endpoint = configured ? env.SUPABASE_URL.replace(/\/$/, '') : publicUrl;
      const key = configured ? env.SUPABASE_PUBLISHABLE_KEY : publishableKey;
      const response = await fetch(endpoint+'/rest/v1/rpc/get_trip_summary_by_token', {
        method:'POST', headers:{apikey:key,'Content-Type':'application/json'},
        body: JSON.stringify({p_token:token}), signal:AbortSignal.timeout(8000),
      });
      if (!response.ok) return error(503,'Summary temporarily unavailable');
      const row = await response.json();
      if (!row) return error(404,'Link expired or invalid');
      const data = summary(row);
      return api ? Response.json(data,{headers}) : html(render(data,token),200);
    } catch {
      return error(503,'Summary temporarily unavailable');
    }
  }
};
