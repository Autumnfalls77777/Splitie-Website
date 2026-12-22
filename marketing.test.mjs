import test from 'node:test';
import assert from 'node:assert/strict';
import worker from './worker.mjs';
import {touch,updateTouches,readConsent,cookieName,properties} from './public/attribution.mjs';

const host='https://splivia.xyz';
const key='01234567-abcd-4def-8abc-123456789012';
const state={id:key,...updateTouches(null,touch('?utm_source=instagram&utm_medium=social&utm_campaign=launch&utm_content=bio&utm_term=trip',''))};
const cookie=cookieName+'='+encodeURIComponent(JSON.stringify(state));
test('keeps first touch, updates last touch and discards sensitive parameters',()=>{
  const current=updateTouches(state,touch('?utm_source=linkedin&utm_medium=social&utm_campaign=campus_2026',''));
  const attrs=properties(current);
  assert.equal(attrs.first_source,'instagram');
  assert.equal(attrs.first_content,'bio');
  assert.equal(attrs.first_term,'trip');
  assert.equal(attrs.last_medium,'social');
  assert.equal(attrs.utm_source,'linkedin');
  assert.equal(attrs.utm_campaign,'campus_2026');
  assert.equal(updateTouches(current,touch('',host+'/private')).last.source,'linkedin');
  assert.equal(touch('','https://chatgpt.com/c/private').source,'chatgpt');
  assert.equal(touch('','https://chatgpt.com.bad.example/').source,'unknown');
  assert.equal(touch('','').source,'direct');
  assert.equal(touch('?utm_source=whatsapp','',true).source,'trip_share');
  assert.equal(touch('?utm_source=chatgpt','').origin,'utm');
  assert.equal(touch('','https://gemini.google.com/').origin,'referrer');
  assert.doesNotMatch(JSON.stringify(touch('?utm_source=private&utm_campaign=private@example.com&utm_content=secret&utm_term=1234567890','')),/secret|private|123456/);
  assert.equal(readConsent('bad'),null);
  assert.equal(readConsent(cookie).first.source,'instagram');
});

function setup(t) {
  const payloads=[];
  t.mock.method(globalThis,'fetch',async(url,options)=>{
    if (url.startsWith('https://github.com/')) return new Response('PK',{headers:{'Content-Type':'application/octet-stream'}});
    assert.equal(url,'https://us.i.posthog.com/i/v0/e/');
    payloads.push(JSON.parse(options.body));
    return new Response('ok');
  });
  const run=async(path,method='GET',extra={})=>{
    const pending=[];
    const request=new Request(host+path,{method,headers:{cookie,origin:host,...extra}});
    const result=await worker.fetch(request,{POSTHOG_PROJECT_TOKEN:'test',MARKETING_LIMIT:{limit:async()=>({success:true})}},
      {waitUntil:p=>pending.push(p)});
    await Promise.all(pending);
    return result;
  };
  return {payloads,run};
}
test('independent consented clicks and file responses ignore bots, range requests and missing consent',async t=>{
  const {payloads,run}=setup(t);
  await run('/download','HEAD');
  await run('/download','GET',{range:'bytes=0-1'});
  await run('/download','GET',{cookie:''});
  await run('/download','GET',{'user-agent':'WhatsApp/2.0'});
  await run('/download','GET',{'sec-gpc':'1'});
  await run('/api/marketing/website_visited','POST',{origin:'https://unknown.invalid'});
  await run('/api/marketing/apk_download_response_succeeded','POST');
  assert.equal(payloads.length,0);
  await run('/api/marketing/apk_download_clicked','POST');
  const result=await run('/download?token=secret');
  assert.equal(result.status,200);
  assert.deepEqual(payloads.map(p=>p.event),['apk_download_clicked','apk_download_response_succeeded']);
  assert.doesNotMatch(JSON.stringify(payloads),/secret|Cookie|User-Agent/);
});

test('failed upstream never counts as an APK response success',async t=>{
  const {payloads,run}=setup(t);
  globalThis.fetch.mock.mockImplementationOnce(async()=>new Response('missing',{status:404}));
  assert.equal((await run('/download')).status,503);
  assert.deepEqual(payloads.map(p=>p.event),['apk_download_response_failed']);
});

test('invitation pages never request a trip summary or disclose a ledger',async t=>{
  const {run,payloads}=setup(t);
  const res=await run('/t/i_'+key+'?utm_source=trip_share');
  const html=await res.text();
  assert.match(res.headers.get("X-Robots-Tag"), /noindex/);
  assert.match(html,/return to the original invitation/);
  assert.match(html,/href="\/download"/);
  assert.ok(html.includes('splivia://t/i_'+key));
  assert.doesNotMatch(html,/Total spent|member_count|trip_name/);
  assert.equal(payloads.length,0);
});

test('search and AI attribution survives consent storage and respects campaign precedence',()=>{
  for (const [host,source,medium] of [
    ['www.google.co.in','google','organic'],['www.bing.com','bing','organic'],
    ['search.brave.com','brave','organic'],['chatgpt.com','chatgpt','ai_referral'],
    ['perplexity.ai','perplexity','ai_referral'],['copilot.microsoft.com','copilot','ai_referral'],
  ]) {
    const visit=touch('', 'https://'+host+'/private?q=secret');
    const record={id:key,...updateTouches(state,visit)};
    const saved=readConsent(cookieName+'='+encodeURIComponent(JSON.stringify(record)));
    assert.equal(saved.first.source,'instagram');
    assert.deepEqual(saved.last,{source,medium,origin:'referrer',referrer:source});
  }
  assert.deepEqual(touch('?utm_source=bing&utm_medium=cpc','https://google.com/'),
    {source:'bing',medium:'cpc',origin:'utm',referrer:'google'});
  assert.equal(touch('','https://google.com.invalid').source,'unknown');
  assert.equal(touch('','').source,'direct');
});

test('summary referrals stay separate from invitations', () => {
  const visit = touch('?utm_source=trip_share&utm_medium=referral&utm_campaign=trip_summaries&utm_content=button', '');
  assert.equal(visit.campaign, 'trip_summaries');
  assert.equal(visit.origin, 'utm');
  assert.equal(visit.source, 'trip_share');
  assert.equal(visit.content, 'button');
});

test('visit reports capture outcome without disclosing cookies or upstream errors',async t=>{
  const {payloads,run}=setup(t);
  const visit=()=>run('/api/marketing/website_visited','POST');
  const accepted=await visit();
  assert.equal(accepted.headers.get('X-Splivia-Analytics'),'accepted');
  assert.equal(payloads[0].distinct_id,'splivia-web-'+key);
  assert.equal(payloads[0].properties.utm_source,'instagram');
  const skipped=await run('/api/marketing/website_visited','POST',{dnt:'1'});
  assert.equal(skipped.headers.get('X-Splivia-Analytics'),'skipped');
  assert.equal(payloads.length,1);
  const warnings=t.mock.method(console,'warn',()=>{});
  globalThis.fetch.mock.mockImplementationOnce(async()=>new Response('private',{status:401}));
  assert.equal((await visit()).status,502);
  globalThis.fetch.mock.mockImplementationOnce(async()=>{throw new Error('private')});
  assert.equal((await visit()).status,503);
  assert.deepEqual(warnings.mock.calls.map(c=>c.arguments),['rejected','unavailable'].map(reason=>['Marketing delivery failed','website_visited',reason]));
});
