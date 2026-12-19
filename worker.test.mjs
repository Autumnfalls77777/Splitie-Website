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
  new Request('https://splitie.xyz'+path,{method}), {...env,...options});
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
  assert.equal((await apple.json()).applinks.details[0].appID,'1234567890.app.splitie.mobile');
});

test('older trip links render on the original URL without detailed expense fields', async t => {
  const legacy = {...row, expenses:undefined, categories:undefined, cover:undefined};
  t.mock.method(globalThis,'fetch',async()=>Response.json(legacy));
  const res = await call('/t/'+token+'/');
  assert.equal(res.status,200);
  assert.equal(res.headers.get('Location'), null);
  const html = await res.text();
  assert.match(html,/Who owes whom/);
  assert.match(html,/href="https:\/\/www\.splitie\.xyz">Get the app/);
  assert.match(html,/content="#0F1308"/);
  assert.ok(html.includes('splitie://t/' + token));
  assert.doesNotMatch(html,/No expenses yet|play\.google|—|–|\/open\//);
});
test('old net-only summaries never invent a lender',async t=>{
  t.mock.method(globalThis,'fetch',async()=>Response.json({...row, direct_transfers:undefined}));
  const data = await (await call('/api/public/trips/'+token)).json();
  assert.deepEqual(data.direct_transfers,[]);
});

test('downloads always redirect to the latest GitHub APK without caching', async () => {
  const target = 'https://github.com/Autumnfalls77777/Splitie-Website/releases/latest/download/splitie.apk';
  for (const path of ['/download', '/download/', '/download?version=1.0.1']) {
    const response = await worker.fetch(new Request('https://www.splitie.xyz' + path), env);
    assert.equal(response.status, 302);
    assert.equal(response.headers.get('location'), target);
    assert.match(response.headers.get('cache-control'), /no-store/);
  }
  const { redirects } = JSON.parse(readFileSync('vercel.json'));
  assert.deepEqual(redirects.find(r => r.source === '/download'),
    { source: '/download', destination: target, permanent: false });
});
