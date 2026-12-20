import { cookieName, crawler, readConsent, touch, updateTouches } from './attribution.mjs';

function start() {
  if (crawler(navigator.userAgent) || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const invite = document.body.dataset.invitation === 'true';
  const consent = () => { try { return readConsent(document.cookie); } catch { return null; } };
  const cookie = (name,value,ttl) => {
    const domain = location.hostname === 'splitie.xyz' || location.hostname === 'www.splitie.xyz' ? '; Domain=splitie.xyz' : '';
    document.cookie = name+'='+value+'; Path=/; Max-Age='+ttl+'; SameSite=Lax; Secure'+domain;
  };
  const sent = new Set();
  function send(event) {
    if (!consent() || (event !== 'apk_download_clicked' && sent.has(event))) return;
    sent.add(event);
    void fetch('/api/marketing/'+event, {method:'POST',keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{});
  }
  let viewed = false;
  function enable() {
    const previous = consent();
    const incoming = touch(location.search,document.referrer,invite);
    const record = { id:previous?.id ?? crypto.randomUUID(), ...updateTouches(previous,incoming) };
    cookie(cookieName,encodeURIComponent(JSON.stringify(record)),30*86400);
    send('website_visited');
    if (invite) send('trip_invite_opened');
    if (viewed || invite) send('download_page_viewed');
  }
  const panel = document.createElement('aside');
  panel.className = 'marketing-choice';
  panel.setAttribute('aria-label','Optional analytics');
  function button(label, action) {
    const node = document.createElement('button');
    node.type = 'button';
    node.textContent = label;
    node.onclick = action;
    panel.append(node);
  }
  function collapse() {
    panel.replaceChildren();
    button('Analytics settings', expand);
  }
  function expand() {
    panel.replaceChildren();
    const copy = document.createElement('span');
    copy.textContent = 'Allow PostHog to measure visits, referral sources and downloads? We use a 30-day first-party cookie.';
    panel.append(copy);
    button('Decline', () => {
      cookie(cookieName,'',0);
      cookie('splitie_measure','off',30*86400);
      collapse();
    });
    button('Allow', () => {
      cookie('splitie_measure','',0);
      enable();
      collapse();
    });
  }
  document.body.append(panel);
  if (consent()) { enable(); collapse(); }
  else if (document.cookie.split(/;\s*/).includes('splitie_measure=off')) collapse();
  else expand();
  document.addEventListener('click', event => {
    const a = event.target.closest?.('a');
    if (a && a.origin === location.origin && /^\/download\/?$/.test(a.pathname)) send('apk_download_clicked');
  },true);
  const install = document.querySelector('#install');
  if (install && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry=>entry.isIntersecting)) {
        viewed = true;
        send('download_page_viewed');
        observer.disconnect();
      }
    });
    observer.observe(install);
  }
}
if (document.prerendering) document.addEventListener('prerenderingchange',start,{once:true});
else start();
