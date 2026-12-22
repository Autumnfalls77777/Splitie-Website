import { crawler, properties, readConsent } from './public/attribution.mjs';

const browserEvents = ['website_visited','download_page_viewed','apk_download_clicked','trip_invite_opened'];
const allowedHosts = ['https://splivia.xyz', 'https://www.splivia.xyz'];

async function deliver(request, env, event) {
  const timestamp = new Date().toISOString();
  const headers = request.headers;
  const state = readConsent(headers.get('Cookie') ?? '');
  if (!state || headers.get('Sec-GPC') === '1' || headers.get('DNT') === '1' ||
      crawler(headers.get('User-Agent') ?? '') || /prefetch|prerender/i.test(headers.get('Sec-Purpose') ?? headers.get('Purpose') ?? '')) return 'skipped';
  if (!env.POSTHOG_PROJECT_TOKEN) return 'unconfigured';
  const limited = await env.MARKETING_LIMIT.limit({ key:headers.get('CF-Connecting-IP') ?? 'unknown' });
  if (!limited.success) return 'limited';
  const payload = {
    api_key: env.POSTHOG_PROJECT_TOKEN,
    event, timestamp,
    distinct_id: 'splivia-web-' + state.id,
    properties: {
      $geoip_disable: true, $process_person_profile: false,
      schema_version: 2, platform: 'website', is_test: env.ANALYTICS_TEST === 'true',
      ...properties(state),
    },
  };
  const response = await fetch('https://us.i.posthog.com/i/v0/e/', {
    method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload),
    redirect:'error', signal:AbortSignal.timeout(6000),
  });
  await response.body?.cancel();
  return response.ok ? 'accepted' : 'rejected';
}

async function report(request, env, event) {
  const outcome = await deliver(request,env,event).catch(() => 'unavailable');
  if (['unconfigured','rejected','unavailable'].includes(outcome)) {
    console.warn('Marketing delivery failed', event, outcome);
  }
  return outcome;
}

function schedule(request,env,ctx,event) {
  if (!ctx || !allowedHosts.includes(new URL(request.url).origin)) return;
  ctx.waitUntil(report(request,env,event));
}

export async function marketing(request, env) {
  const url = new URL(request.url);
  const event = url.pathname.split('/').at(-1);
  if (!allowedHosts.includes(url.origin) || request.method !== 'POST' || request.headers.get('Origin') !== url.origin ||
      !browserEvents.includes(event)) return new Response(null,{status:403});
  // Browser sends with keepalive and never waits on this response for navigation.
  const outcome = await report(request,env,event);
  const status = {accepted:204, skipped:204, limited:429, unconfigured:503, rejected:502, unavailable:503}[outcome];
  return new Response(null,{status,headers:{'Cache-Control':'no-store','X-Splivia-Analytics':outcome}});
}

export function downloadResponse(request,env,ctx,response) {
  // HEAD, probes and resumptions must not inflate response totals.
  if (request.method === 'GET' && !request.headers.has('Range')) {
    schedule(request,env,ctx,response.status === 200 ?
      'apk_download_response_succeeded' : 'apk_download_response_failed');
  }
  return response;
}
