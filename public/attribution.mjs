// Closed campaign vocabulary. Raw query strings, paths and referrers never leave the browser.
export const fields = ['source','medium','campaign','content','term'];
const catalog = {
  source: 'instagram linkedin reddit youtube whatsapp telegram facebook twitter x chatgpt gemini claude copilot perplexity google bing brave duckduckgo google_search trip_share newsletter college friend_family direct unknown',
  medium: 'social referral ai_referral organic search paid paid_social email cpc qr direct unknown',
  campaign: 'launch organic_invites trip_summaries beta campus creators summer winter friends newsletter brand awareness retargeting travel',
  content: 'bio story stories reel reels post video description profile banner button link dm comment feed qr ad carousel',
  term: 'expenses trip split split_bill split_bills bill_splitting expense_sharing group_travel travel friends roommates splivia',
};
const referrers = {
  'instagram.com':'instagram','linkedin.com':'linkedin','lnkd.in':'linkedin','reddit.com':'reddit',
  'youtube.com':'youtube','youtu.be':'youtube','whatsapp.com':'whatsapp','t.me':'telegram',
  'facebook.com':'facebook','twitter.com':'twitter','x.com':'twitter','chatgpt.com':'chatgpt',
  'chat.openai.com':'chatgpt','gemini.google.com':'gemini','claude.ai':'claude',
  'copilot.microsoft.com':'copilot','perplexity.ai':'perplexity',
  'bing.com':'bing','search.brave.com':'brave','duckduckgo.com':'duckduckgo',
  'google.com':'google','google.co.in':'google','google.co.uk':'google','google.ca':'google',
  'google.com.au':'google','google.de':'google','google.fr':'google',
};
export const cookieName = 'splivia_marketing_v1';
export const crawler = agent => /bot|crawler|spider|preview|facebookexternalhit|whatsapp|slack|discord|telegrambot|headlesschrome/i.test(agent);
export function clean(key, input) {
  if (typeof input !== 'string') return '';
  const slug = input.toLowerCase().trim();
  if (!/^[a-z][a-z0-9_]{0,47}$/.test(slug)) return '';
  const values = catalog[key].split(' ');
  if (values.includes(slug)) return slug;
  if (key === 'source' || key === 'medium') return '';
  const parts = slug.split('_');
  return parts.length <= 4 && parts.every(p => values.includes(p) || /^[0-9]{1,4}$/.test(p) || /^[ab]$/.test(p))
    ? slug : '';
}
function referrer(raw) {
  if (!raw) return 'direct';
  try {
    const host = new URL(raw).hostname;
    if (host === 'splivia.xyz' || host.endsWith('.splivia.xyz')) return 'internal';
    return Object.entries(referrers).find(([domain]) => host === domain || host.endsWith('.'+domain))?.[1] ?? 'unknown';
  } catch { return 'unknown'; }
}
export function touch(search, rawReferrer, invite = false) {
  const params = new URLSearchParams(search);
  const detected = referrer(rawReferrer);
  const result = {};
  for (const key of fields) {
    const value = clean(key, params.get('utm_'+key));
    if (value) result[key] = value;
  }
  const tagged = params.has('utm_source');
  if (invite) Object.assign(result,{source:'trip_share',medium:'referral',campaign:'organic_invites'});
  result.source ||= tagged || detected === 'internal' ? 'unknown' : detected;
  if (!tagged && !invite && !result.medium) {
    if (['google','bing','brave','duckduckgo'].includes(detected)) result.medium = 'organic';
    if (['chatgpt','gemini','copilot','claude','perplexity'].includes(detected)) result.medium = 'ai_referral';
  }
  result.origin = invite ? 'invitation' : tagged ? 'utm' : detected === 'direct' ? 'direct' : 'referrer';
  if (detected !== 'internal') result.referrer = detected;
  return result;
}
export function updateTouches(previous, next) {
  if (!previous) return {first:next,last:next};
  const internal = !next.referrer && next.origin === 'referrer';
  return { first:previous.first, last:internal ? previous.last : next };
}
export function readConsent(cookie) {
  try {
    const value = cookie.split(/;\s*/).find(pair => pair.startsWith(cookieName+'='))?.slice(cookieName.length+1);
    if (!value || value.length > 2500) return null;
    const parsed = JSON.parse(decodeURIComponent(value));
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(parsed.id)) return null;
    const state = {id:parsed.id};
    for (const side of ['first','last']) {
      const raw = parsed[side];
      const safe = {};
      for (const key of fields) {
        const value = clean(key,raw[key]);
        if (value) safe[key] = value;
      }
      if (!safe.source) return null;
      if (['invitation','utm','referrer','direct'].includes(raw.origin)) safe.origin = raw.origin;
      if (clean('source', raw.referrer)) safe.referrer = clean('source',raw.referrer);
      state[side] = safe;
    }
    return state;
  } catch { return null; }
}
export function properties(state) {
  const result = {};
  for (const side of ['first','last']) {
    for (const [key,value] of Object.entries(state[side])) result[side+'_'+key] = value;
  }
  for (const key of fields) if (state.last[key]) result['utm_'+key] = state.last[key];
  return result;
}
