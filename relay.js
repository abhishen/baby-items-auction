// Shared by host.js and guest.js: carries the live game through your own Firebase
// Realtime Database, using its plain web interface. No Firebase library is needed.
// Only the host can change the game: every write has to prove it knows the host's
// private key, which the rules in firebase-rules.json check and never show to anyone.
window.openRelay = (code, onStatus) => {
  let base = '', problem = 'start';
  const waiting = [], streams = [];
  const set = p => { if (p !== problem) { problem = p; onStatus(p); } };
  const ready = fetch('config.json', { cache: 'no-cache' }).then(r => r.json()).then(c => {
    const u = String(c.databaseURL || '').trim().replace(/\/+$/, '');
    if (!u) return set('no-address');
    if (!/^(https:\/\/[\w.-]+\.(firebaseio\.com|firebasedatabase\.app)|http:\/\/localhost:\d+)$/.test(u)) return set('bad-address');
    base = u + '/rooms/';
    waiting.splice(0).forEach(f => f());
  }).catch(() => set('bad-config'));
  const api = {
    problem: () => problem,
    ready,
    async write(method, path, body) {
      if (!base) return false;
      try {
        const r = await fetch(`${base}${code}${path}.json?print=silent`, { method, body: JSON.stringify(body) });
        set(r.ok ? '' : r.status === 401 || r.status === 403 ? 'rules' : r.status === 404 ? 'bad-address' : 'offline');
        return r.ok;
      } catch { set('offline'); return false; }
    },
    // Calls back with the whole value each time anything under the path changes.
    listen(path, callback) {
      let es, value = null, retry;
      const put = (p, d) => {
        const keys = p.split('/').filter(Boolean);
        if (!keys.length) { value = d; return; }
        if (!value || typeof value !== 'object') value = {};
        let at = value;
        for (const k of keys.slice(0, -1)) at = at[k] && typeof at[k] === 'object' ? at[k] : (at[k] = {});
        d === null ? delete at[keys.at(-1)] : at[keys.at(-1)] = d;
      };
      const open = () => {
        clearTimeout(retry); es?.close();
        const s = es = new EventSource(`${base}${code}${path}.json`);
        s.addEventListener('put', e => { const m = JSON.parse(e.data); put(m.path, m.data); set(''); callback(value, m.path === '/'); });
        s.addEventListener('patch', e => { const m = JSON.parse(e.data); for (const k in m.data) put(m.path + '/' + k, m.data[k]); callback(value, false); });
        s.addEventListener('cancel', () => { set('rules'); s.close(); retry = setTimeout(open, 8000); });
        s.onerror = () => { if (s === es && s.readyState === 2) { if (problem !== 'rules' && problem !== 'bad-address') set('offline'); retry = setTimeout(open, 5000); } };
      };
      streams.push(() => { if (es?.readyState !== 1) open(); });
      base ? open() : waiting.push(open);
    },
    wake() { if (base) streams.forEach(f => f()); },
  };
  return api;
};
window.RELAY_TEXT = {
  start: 'Connecting to the phone service…',
  'no-address': 'Phones are not set up yet. Put your Firebase database address in config.json.',
  'bad-address': 'The database address in config.json is not right. Copy it again from Firebase.',
  'bad-config': 'The file config.json is missing or has a typing mistake.',
  rules: 'Firebase refused the connection. Paste firebase-rules.json into the Rules tab and publish it.',
  offline: 'No link to the phone service. Trying again…',
};
