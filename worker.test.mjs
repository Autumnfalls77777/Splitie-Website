import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from './worker.mjs';

const env = {
  ...JSON.parse(readFileSync('wrangler.jsonc')).vars,
  SUPABASE_URL:'https://test.invalid', SUPABASE_PUBLISHABLE_KEY:'public',
  TRIP_LIMIT:{limit: async () => ({success:true})},
};
const token = 'abcd1234567890';
const call = (path, options={}, method='GET') => worker.fetch(
  new Request('https://splivia.xyz'+path,{method}), {...env,...options});
const row = {
  trip_name:'Goa <script>', emoji:'🌴', start_date:'2026-03-02',end_date:'2026-03-04',
  trip_id:'private',currency:'INR', total_paise:200,
  direct_transfers:[{from:1,to:0,amount_paise:100,extra:"private"}],
  members:[{name:'A Secret',balance_paise:100,email:'private'}, {name:'B',balance_paise:-100}],
  expenses:[{title:'<script>',payer_name:'A Secret',amount_paise:200,date:'2026-03-03',time:'19:05',category:'food',note:'private'}],
  categories:[{category:'food',amount_paise:200}],
};
test('public response allows only summary fields and keeps direct payments',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json(row));
  const res = await call('/api/public/trips/'+token);
  assert.equal(res.headers.get('cache-control'),'private, no-store');
  const data = await res.json();
  assert.doesNotMatch(JSON.stringify(data),/Secret|private/);
  assert.deepEqual(data.direct_transfers,[{from:1,to:0,amount_paise:100}]);
});
test('renders preview without scripts, private data or join links',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json(row));
  const html = await (await call('/t/'+token)).text();
  assert.match(html,/og:title/);
  assert.match(html,/View only/);
  assert.match(html,/7:05 PM/);
  assert.doesNotMatch(html,/<script>|Secret|private|join/);
});
test('rejects invalid links, revoked links, writes and throttled requests',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json(null));
  assert.equal((await call('/t/short')).status,404);
  assert.equal((await call('/t/'+token)).status,404);
  assert.equal((await call('/api/public/trips/'+token,{},'POST')).status,405);
  assert.equal((await call('/t/'+token,{TRIP_LIMIT:{limit:async()=>({success:false})}})).status,429);
});
test('serves both app associations as JSON without redirects',async()=>{
  const android=await call('/.well-known/assetlinks.json');
  assert.equal(android.status,200);
  assert.equal((await android.json())[0].target.sha256_cert_fingerprints[0],env.ANDROID_SHA256);
  const apple=await call('/.well-known/apple-app-site-association',{APPLE_TEAM_ID:'1234567890'});
  assert.equal((await apple.json()).applinks.details[0].appID,'1234567890.app.splivia.mobile');
});

test('older trip links render on the original URL without detailed expense fields', async t => {
  const legacy = {...row, expenses:undefined, categories:undefined, cover:undefined};
  t.mock.method(globalThis,'fetch',async()=>Response.json(legacy));
  const res = await call('/t/'+token+'/');
  assert.equal(res.status,200);
  assert.equal(res.headers.get('Location'), null);
  const html = await res.text();
  assert.match(html,/Who owes whom/);
  assert.ok(html.includes('href="https://splivia.xyz/?utm_source=trip_share&amp;utm_medium=referral&amp;utm_campaign=trip_summaries&amp;utm_content=button">Get the app'));
  assert.match(html,/content="#0F1308"/);
  assert.ok(html.includes('splivia://t/' + token));
  assert.doesNotMatch(html,/No expenses yet|play\.google|—|–|\/open\//);
});
test('old net-only summaries never invent a lender',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json({...row, direct_transfers:undefined}));
  const data = await (await call('/api/public/trips/'+token)).json();
  assert.deepEqual(data.direct_transfers,[]);
});

test('downloads stream only the latest GitHub APK as an attachment', async t => {
  const target = 'https://github.com/Autumnfalls77777/Splivia-Website/releases/latest/download/splivia.apk';
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, target);
    assert.equal(options.redirect, 'follow');
    assert.equal(options.cache, 'no-store');
    return new Response('PK', { headers: { 'Content-Type': 'application/octet-stream' } });
  });
  for (const path of ['/download', '/download/', '/download?version=1.0.1']) {
    const response = await worker.fetch(new Request('https://www.splivia.xyz' + path), env);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-disposition'), 'attachment; filename="splivia.apk"');
    assert.equal(await response.text(), 'PK');
    assert.match(response.headers.get('cache-control'), /no-store/);
  }
  const { redirects } = JSON.parse(readFileSync('vercel.json'));
  assert.deepEqual(redirects.find(r => r.source === '/download'),
    { source: '/download', destination: target, permanent: false });
});

test('download supports partial transfers without forwarding credentials', async t => {
  t.mock.method(globalThis, 'fetch', async (_, { headers }) => {
    assert.equal(headers.get('Range'), 'bytes=0-1');
    assert.equal(headers.get('Cookie'), null);
    assert.equal(headers.get('Authorization'), null);
    return new Response('PK', { status: 206, headers: {
      'Content-Type': 'application/vnd.android.package-archive', 'Content-Range': 'bytes 0-1/100',
    } });
  });
  const response = await worker.fetch(new Request('https://splivia.xyz/download', {
    headers: { Range: 'bytes=0-1', Cookie: 'private', Authorization: 'private' },
  }), env);
  assert.equal(response.status, 206);
  assert.equal(response.headers.get('Content-Range'), 'bytes 0-1/100');
  assert.equal(await response.text(), 'PK');
});

test('download never serves an error page as an APK', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('<html>error</html>'));
  const response = await call('/download');
  assert.equal(response.status, 503);
  assert.equal(response.headers.has('Content-Disposition'), false);
});

test('lander redirects directly to the canonical root and drops query parameters', async () => {
  const { assets } = JSON.parse(readFileSync('wrangler.jsonc'));
  for (const path of ['/lander', '/lander/']) {
    assert.ok(assets.run_worker_first.includes(path));
    for (const host of ['splivia.xyz', 'www.splivia.xyz', 'app.splivia.xyz']) {
      const response = await worker.fetch(new Request('https://' + host + path + '?next=/download'), env);
      assert.equal(response.status, 308);
      assert.equal(response.headers.get('location'), 'https://splivia.xyz/');
    }
  }
});

test('canonical homepage redirects keep campaign parameters',async()=>{
  for (const url of ['http://splivia.xyz/', 'https://www.splivia.xyz/', 'https://splivia.xyz/index.html']) {
    const response=await worker.fetch(new Request(url+'?utm_source=bing'),env);
    assert.equal(response.status,308);
    assert.equal(response.headers.get('location'),'https://splivia.xyz/?utm_source=bing');
  }
});

test('legal links resolve to the full static documents without redirect loops',async()=>{
  for (const [route,alias] of [['terms','tos'],['privacy','privacy-policy']]) {
    for (const path of [route,alias,alias+'/',route+'/index.html']) {
      const res=await worker.fetch(new Request('https://splivia.xyz/'+path+'?ref=mail'),env);
      assert.equal(res.status,308);
      assert.equal(res.headers.get('location'),'https://splivia.xyz/'+route+'/?ref=mail');
    }
    const result=await worker.fetch(new Request('https://splivia.xyz/'+route+'/'),{
      ASSETS:{fetch:()=>new Response(readFileSync('public/'+route+'/index.html'))},
    });
    assert.equal(result.status,200);
    assert.match(await result.text(),/notify registered users/);
  }
});

test('release endpoint refreshes without rebuilding and rejects incomplete releases', async t => {
  const asset = { name: 'splivia.apk', state: 'uploaded', digest: 'sha256:' + 'ab'.repeat(32) };
  let tag = 'v2.0.0';
  t.mock.method(globalThis, 'fetch', async () => Response.json({
    tag_name: tag, published_at: '2026-12-22T00:00:00Z', assets: [asset],
  }));
  for (const version of ['2.0.0', '2.1.0']) {
    tag = 'v' + version;
    const res = await call('/api/release');
    assert.equal(res.headers.get('cache-control'), 'public, max-age=300');
    assert.equal((await res.json()).version, version);
  }
  asset.digest = null;
  assert.equal((await call('/api/release')).status, 503);
  assert.equal((await call('/api/release', {}, 'POST')).status, 405);
});

test('shared summaries use the public app endpoint without deployment secrets', async t => {
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.match(url, /^https:\/\/[a-z]+\.supabase\.co\/rest\/v1\/rpc\/get_trip_summary_by_token$/);
    assert.match(init.headers.apikey, /^sb_publishable_/);
    assert.deepEqual(JSON.parse(init.body), { p_token: token });
    return Response.json(row);
  });
  const res = await call('/t/' + token + '?utm_source=trip_share',
    { SUPABASE_URL: undefined, SUPABASE_PUBLISHABLE_KEY: undefined });
  assert.equal(res.status, 200);
  assert.match(await res.text(), /Who owes whom/);
});
