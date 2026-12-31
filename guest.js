// Guest phone: receives what the host shows and never sends anything but "still here".
(() => {
const $ = i => document.getElementById(i);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const COL = [['#d93f2b','#fff'],['#0f7d86','#fff'],['#143a45','#fff'],['#ff9d5c','#143a45'],['#7a4fb0','#fff'],['#9fdcd8','#143a45'],['#b8336a','#fff'],['#fff','#143a45']];
const css = i => `--c:${COL[i][0]};--k:${COL[i][1]}`;
const code = decodeURIComponent(location.hash.slice(1)).toUpperCase();
const KEY = 'baby-auction-team-' + code;
let team = null, v = null, img = { key: null, src: '' }, last = '';
try { const t = localStorage.getItem(KEY); if (t !== null) team = +t; } catch {}
const pick = t => { team = t; try { t === null ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, t); } catch {} last = ''; draw(); };

function draw() {
  if (!v) return;
  const T = v.teams, name = i => esc(T[i]?.n), chip = i => `<span class="chip" style="${css(i)}">${name(i)}</span>`;
  if (team !== null && !T[team]) team = null;
  $('change').hidden = team === null;
  $('me').hidden = team === null;
  if (team === null) {
    $('where').textContent = 'Pick your team'; $('pic').innerHTML = $('now').innerHTML = ''; last = '';
    $('all').className = 'pickt';
    $('all').innerHTML = T.map((_, i) => `<button data-t="${i}" style="${css(i)}">${name(i)}</button>`).join('');
    return;
  }
  $('all').className = '';
  const me = T[team];
  $('me').style = css(team);
  $('me').innerHTML = `<b>${esc(me.n)}</b><span class="big">$${esc(me.a)} <small>${esc(me.l)}</small></span>`;
  $('where').textContent = v.where || 'Baby items auction';
  // Redraw the picture only when the lot changes, so it does not flicker on each bid.
  const pk = v.key || '';
  if (pk !== last) {
    last = pk;
    $('pic').innerHTML = pk ? `<div class="frame"><div class="im">${/^([\w-]+\.(jpe?g|png|webp|gif)$|data:image\/)/i.test(img.src) ? `<img src="${esc(img.src)}" alt="">` : ''}</div><div class="cap">${esc(v.name)}</div></div>` : '';
  }
  const d = v.price - v.bid, won = v.lead != null;
  $('now').innerHTML = {
    wait: () => '<div class="who">The auction starts soon. Watch the big screen.</div>',
    real: () => '<div class="big" style="font-size:44px">For real now!</div>',
    lot: () => `<div class="big amt">$${esc(v.bid)}</div><div class="who">${won ? (v.lead === team ? 'Your team has the high bid' : chip(v.lead) + ' has the high bid') : 'No bids yet. Call one out!'}</div>${v.call ? `<div class="big call">${v.call === 1 ? 'Going once…' : 'Going twice…'}</div>` : ''}`,
    sold: () => `<div class="big stamp">${won ? 'Sold!' : 'No sale'}</div>${won ? `<div class="who">${chip(v.lead)} for $${esc(v.bid)}</div>` : ''}`,
    reveal: () => `<div class="who">Retail price</div><div class="big tag">$${esc(v.price)}</div>${won ? `<div class="who">${chip(v.lead)} paid $${esc(v.bid)}. ${d > 0 ? `Bargain, $${d} gained!` : d < 0 ? `Overpaid by $${-d}.` : 'Exactly right!'}</div>` : ''}`,
    end: () => { const mx = Math.max(...T.map(t => t.a)), w = T.filter(t => t.a === mx); return `<div class="big" style="font-size:38px">${w.length > 1 ? 'Tie' : 'Winner'}: ${esc(w.map(t => t.n).join(' and '))}</div><div class="who">$${esc(mx)}</div>`; }
  }[v.phase]?.() ?? '';
  const order = T.map((_, i) => i); if (v.phase === 'end') order.sort((a, b) => T[b].a - T[a].a);
  $('all').innerHTML = order.map(i => `<div class="t ${i === team ? 'mine' : ''}" style="${css(i)}"><span>${name(i)}</span><span>$${esc(T[i].a)} ${esc(T[i].l)}</span></div>`).join('');
}
$('all').onclick = e => { const b = e.target.closest('[data-t]'); if (b) pick(+b.dataset.t); };
$('change').onclick = () => pick(null);
addEventListener('hashchange', () => location.reload());

if (!/^[A-Z2-9]{6}$/.test(code)) { $('net').textContent = ''; $('now').innerHTML = '<div class="who">This link has no valid join code.</div><a href="index.html">Type the code</a>'; return; }

let peer, conn, heard = 0, tries = 0, timer;
const net = t => $('net').textContent = t;
function retry(ms = 3000) { clearTimeout(timer); timer = setTimeout(join, ms); }
function join() {
  clearTimeout(timer);
  peer?.destroy(); conn = null; tries++; heard = Date.now();
  net(tries > 1 ? 'Reconnecting…' : 'Connecting…');
  const p = peer = new Peer(window.PEER_OPTIONS || {});
  p.on('open', () => {
    if (p !== peer) return;
    const c = conn = p.connect('baby-auction-' + code, { reliable: true });
    c.on('open', () => { heard = Date.now(); net('Live'); });
    c.on('data', m => {
      if (c !== conn) return;
      heard = Date.now(); tries = 0; net('Live');
      if (m?.type !== 'state' || !Array.isArray(m.v?.teams)) return;
      v = m.v;
      if (v.key && 'img' in v) img = { key: v.key, src: String(v.img) };
      draw();
    });
    c.on('close', () => { if (c === conn) { net('Reconnecting…'); retry(); } });
  });
  p.on('error', e => { if (p !== peer) return; net(e.type === 'peer-unavailable' ? 'Waiting for the host…' : 'No connection. Trying again…'); retry(4000); });
}
setInterval(() => {
  if (conn?.open) try { conn.send({ type: 'here' }); } catch {}
  if (Date.now() - heard > 16000) join();
}, 5000);
// Phones drop the connection while the screen is locked.
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - heard > 7000) join(); });
join();
})();
