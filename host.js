const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const FILE=await fetch('items.json',{cache:'no-cache'}).then(r=>r.json());
const BASE=Object.fromEntries(FILE.items.map(({id,...t})=>[id,t]));
const COL=[['#d93f2b','#fff'],['#0f7d86','#fff'],['#143a45','#fff'],['#ff9d5c','#143a45'],['#7a4fb0','#fff'],['#9fdcd8','#143a45'],['#b8336a','#fff'],['#fff','#143a45']];
const TN=['Storks','Bears','Bunnies','Ducklings','Owls','Lambs','Foxes','Elephants'];
const KEY='baby-auction-1';
let S={at:0,set:{nt:4,guests:20,money:250,practice:2,names:'',tn:[...TN],members:[],order:Object.keys(BASE),sound:true},items:{},game:null,undo:[]};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)S={...S,...o,set:{...S.set,...o.set}}}catch{}
let view='setup',showP=false,edit=null;
S.set.order=S.set.order.filter(k=>BASE[k]||S.items[k]);
const item=k=>({name:'',price:0,img:'',...BASE[k],...S.items[k]});
const ids=()=>[...Object.keys(BASE),...Object.keys(S.items).filter(k=>!BASE[k])];
const pic=(k,c='')=>{const t=item(k);return t.img?`<img src="${esc(t.img)}" alt="${esc(t.name)}">`:`<span class="noimg">${esc(t.name||'No picture yet')}</span>`};
const team=i=>`--c:${COL[i][0]};--k:${COL[i][1]}`,tname=i=>S.set.tn[i]?.trim()||'Team '+(i+1);
function save(){S.at=Date.now();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{$('pmsg').textContent='This browser is out of storage, so new changes are not saved. Use smaller pictures or delete added items.'}room?.push()}
function saveItem(k,p){S.items[k]={...S.items[k],...p};save()}
let room;

/* setup */
const STEP={nt:['Teams',2,8],guests:['Guests',2,200],money:['Money for each team ($)',10,10000,10],lots:['Lots that count',1,200],practice:['Practice rounds first',0,5]};
const val=k=>k==='lots'?Math.max(0,S.set.order.length-S.set.practice):S.set[k];
const stepH=k=>`<label class="step" for="s-${k}"><b>${STEP[k][0]}</b><div><button type="button" data-s="${k}" data-d="-1" aria-label="Fewer: ${STEP[k][0]}">−</button><input id="s-${k}" type="number" inputmode="numeric"><button type="button" data-s="${k}" data-d="1" aria-label="More: ${STEP[k][0]}">+</button></div></label>`;
$('steps1').innerHTML=['nt','guests','money'].map(stepH).join('');$('steps2').innerHTML=['lots','practice'].map(stepH).join('');
function setOrder(n){const o=S.set.order,free=ids().filter(k=>!o.includes(k));while(o.length<n&&free.length)o.push(free.shift());o.length=Math.min(o.length,n)}
function setVal(k,v){const [,lo,hi]=STEP[k];if(!Number.isFinite(v))v=val(k);v=Math.round(Math.min(hi,Math.max(lo,v)));
 if(k==='lots')setOrder(v+S.set.practice);else if(k==='practice'){const l=Math.max(1,val('lots'));S.set.practice=Math.min(v,ids().length-1);setOrder(l+S.set.practice)}else S.set[k]=v;
 if(k==='nt'||k==='guests')S.set.members=[];save();drawSetup()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(b){e.preventDefault();const k=b.dataset.s;setVal(k,val(k)+b.dataset.d*(STEP[k][3]||1))}});
for(const k in STEP)$('s-'+k).addEventListener('change',e=>setVal(k,parseFloat(e.target.value)));
function drawSetup(){
 for(const k in STEP)$('s-'+k).value=val(k);
 const {nt,guests}=S.set;if(document.activeElement!==$('names'))$('names').value=S.set.names;$('snd').checked=S.set.sound;
 $('tlist').innerHTML=Array.from({length:nt},(_,i)=>{const c=Math.floor(guests/nt)+(i<guests%nt),m=S.set.members[i];return `<div class="tcard" style="${team(i)};${i==7?'border:2px solid var(--ink)':''}"><input id="tn${i}" data-t="${i}" aria-label="Name of team ${i+1}" value="${esc(S.set.tn[i])}"><p>${m?.length?esc(m.join(', ')):c+(c==1?' guest':' guests')}</p></div>`}).join('');
 $('resume').hidden=!S.game;$('start').textContent=S.game?'Start a new game':'Start the auction';drawLib()}
$('tlist').addEventListener('input',e=>{S.set.tn[e.target.dataset.t]=e.target.value;save()});
const parse=()=>S.set.names.split(/\n/).map(x=>x.trim()).filter(Boolean);
$('names').addEventListener('input',e=>{S.set.names=e.target.value;save()});
const mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
$('shuffle').onclick=()=>{const a=mix(parse());if(!a.length){$('names').focus();return}S.set.guests=Math.max(2,a.length);S.set.members=Array.from({length:S.set.nt},(_,t)=>a.filter((_,i)=>i%S.set.nt===t));save();drawSetup()};
function drawLib(){const o=S.set.order,p=S.set.practice;$('lib').innerHTML=ids().map(k=>{const t=item(k),i=o.indexOf(k);return `<div class="it ${i<0?'':'on'}"><button class="pick" data-p="${k}" aria-pressed="${i>=0}">${pic(k)}<span class="n">${esc(t.name||'New item')}</span></button>${i<0?'':`<span class="badge ${i<p?'p':''}">${i<p?'Practice '+(i+1):'Lot '+(i-p+1)}</span>`}<div class="foot"><span>${showP?'$'+esc(t.price):'Price hidden'}</span><button class="quiet" data-e="${k}" aria-label="Edit ${esc(t.name)}">Edit</button></div></div>`}).join('')}
$('lib').onclick=e=>{const a=e.target.closest('[data-p]'),b=e.target.closest('[data-e]');if(b)return openEd(b.dataset.e);if(a){const o=S.set.order,k=a.dataset.p,i=o.indexOf(k);i<0?o.push(k):o.splice(i,1);save();for(const s of['lots','practice'])$('s-'+s).value=val(s);drawLib();$('lib').querySelector(`[data-p="${k}"]`)?.focus()}};
$('mix').onclick=()=>{mix(S.set.order);save();drawLib()};
$('show').onclick=()=>{showP=!showP;$('show').textContent=showP?'Hide prices':'Show prices';$('show').setAttribute('aria-pressed',showP);drawLib()};
$('snd').onchange=e=>{S.set.sound=e.target.checked;save()};

/* item editor */
function openEd(k){edit=k;const t=item(k);$('edt').textContent=BASE[k]||t.name?'Edit item':'New item';$('iname').value=t.name;$('iprice').value=t.price||'';$('del').hidden=!!BASE[k]&&!S.items[k];$('del').textContent=BASE[k]?'Undo my changes':'Delete item';shop();$('chk').textContent=t.source?`Price from ${t.source}, ${t.checked}`:'';drawPic();$('ed').showModal()}
const shop=()=>$('gshop').href='https://www.google.com/search?udm=28&q='+encodeURIComponent($('iname').value);
const drawPic=()=>$('pic').innerHTML=item(edit).img?pic(edit):'Add a picture';
$('add').onclick=()=>{const k='c'+Date.now().toString(36);saveItem(k,{name:'',price:0,img:''});openEd(k)};
$('iname').oninput=e=>{saveItem(edit,{name:e.target.value});shop()};
$('iprice').oninput=e=>saveItem(edit,{price:Math.max(0,Math.round(+e.target.value||0)),source:undefined,checked:undefined});
$('ed').addEventListener('close',()=>{const t=item(edit);if(!BASE[edit]&&!t.name&&!t.img)drop(edit);else if(!BASE[edit]&&t.price&&!S.set.order.includes(edit)&&!t.seen){S.set.order.push(edit);saveItem(edit,{seen:true})}edit=null;drawSetup()});
function drop(k){if(!BASE[k])S.set.order=S.set.order.filter(x=>x!==k);delete S.items[k];save()}
$('del').onclick=()=>{drop(edit);$('ed').close()};
async function setPic(f){if(!f||!edit)return;const k=edit;$('chk').textContent='Adding the picture…';try{const b=await createImageBitmap(f),mk=m=>{const s=Math.min(1,m/Math.max(b.width,b.height)),c=document.createElement('canvas');c.width=Math.round(b.width*s);c.height=Math.round(b.height*s);const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(b,0,0,c.width,c.height);return c};
 saveItem(k,{img:mk(480).toDataURL('image/jpeg',.8)});if(edit===k){drawPic();$('chk').textContent='Picture added.'}}catch{$('chk').textContent='That file is not a picture this browser can open. Try a JPG or PNG.'}}
$('file').onchange=e=>{setPic(e.target.files[0]);e.target.value=''};
addEventListener('paste',e=>{if(!edit)return;const f=[...e.clipboardData.files].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();setPic(f)}});
$('drop').ondragover=e=>e.preventDefault();$('drop').ondrop=e=>{e.preventDefault();setPic(e.dataTransfer.files[0])};

/* the library as a file, ready to commit */
$('export').onclick=()=>{const items=ids().map(k=>{const {seen,...t}=item(k);return{id:k,...t}});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...FILE,items},null,2)],{type:'application/json'}));a.download='items.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)};

/* game */
const G=()=>S.game,isP=i=>i<G().prac,cur=()=>G().order[G().i];
const cash=t=>G().money-(isP(G().i)&&G().phase!=='real'?0:G().res.reduce((s,r)=>s+(r.t===t&&!r.p?r.bid:0),0));
const goods=t=>G().res.reduce((s,r)=>s+(r.t===t&&!r.p?r.price:0),0);
const left=t=>G().money-G().res.reduce((s,r)=>s+(r.t===t&&!r.p?r.bid:0),0);
/* the amount on a team's paddle, here and on the phones */
const shown=t=>{const g=G(),p=g.phase,r=g.res.at(-1);return p==='reveal'&&!isP(g.i)?{a:left(t)+goods(t),l:'total'}:{a:cash(t)-((p==='sold'||p==='reveal')&&r.p&&r.t===t?r.bid:0),l:'left'}};
let msg='',buf='',bt,sureT;
$('start').onclick=()=>{if(val('lots')<1){$('startmsg').textContent='Pick at least one lot that counts.';return}
 const bad=S.set.order.find(k=>!item(k).price);if(bad){$('startmsg').textContent=`Add a price for "${item(bad).name||'New item'}" first.`;return}
 if(S.game&&S.game.phase!=='end'&&!sureT){$('startmsg').textContent='This ends the current game. Press again to start over.';sureT=setTimeout(()=>{sureT=0;$('startmsg').textContent=''},5000);return}
 clearTimeout(sureT);sureT=0;$('startmsg').textContent='';S.undo=[];S.game={order:[...S.set.order],prac:S.set.practice,nt:S.set.nt,money:S.set.money,i:0,phase:'intro',bid:0,floor:0,lead:null,call:0,res:[]};save();show('game')};
$('resume').onclick=()=>show('game');$('tosetup').onclick=()=>show('setup');
$('codebtn').onclick=()=>$('qrd').showModal();
$('full').onclick=()=>{const r=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();r?.catch?.(()=>{msg='Full screen is blocked here. Open the page in its own tab.';drawGame()})};
function show(v){view=v;$('setup').hidden=v!=='setup';$('game').hidden=v!=='game';document.body.classList.toggle('play',v==='game');v==='game'?drawGame():drawSetup();scrollTo(0,0)}
function act(f){S.undo.push(JSON.stringify(G()));if(S.undo.length>40)S.undo.shift();msg='';f(G());save();drawGame()}
$('undo').onclick=()=>{const u=S.undo.pop();if(u){S.game=JSON.parse(u);msg='';buf='';save();drawGame()}};
let ac;function knock(n=1){if(!S.set.sound)return;try{ac??=new AudioContext();for(let j=0;j<n;j++){const t=ac.currentTime+j*.17,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.setValueAtTime(240,t);o.frequency.exponentialRampToValueAtTime(60,t+.1);g.gain.setValueAtTime(.7,t);g.gain.exponentialRampToValueAtTime(.001,t+.14);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.15)}}catch{}}
function bidBy(t){const g=G();if(g.phase!=='lot')return;if(t===g.lead){msg=tname(t)+' already has the high bid.';return drawGame()}if(cash(t)<=g.bid){msg=`${tname(t)} has only $${cash(t)}.`;return drawGame()}buf='';act(g=>{g.floor=g.bid;g.bid++;g.lead=t;g.call=0})}
function setBid(n){const g=G();if(g.lead==null){msg='Tap the team that called the bid first.';drawGame();return false}const c=cash(g.lead);if(n<=g.floor||n>c){msg=n>c?`${tname(g.lead)} has only $${c}.`:`The bid must be more than $${g.floor}.`;drawGame();return false}if(n!==g.bid)act(g=>{g.bid=n;g.call=0});return true}
const end=g=>{g.i++;g.bid=g.floor=g.call=0;g.lead=null;g.phase=g.i>=g.order.length?'end':g.prac&&g.i===g.prac?'real':'lot'};
function next(){const p=G().phase;if(p==='intro')act(g=>g.phase=g.prac?'lot':'lot');else if(p==='real')act(g=>g.phase='lot');
 else if(p==='lot'){if(G().lead==null){msg='No bids yet. Tap the team that called the bid.';return drawGame()}knock();act(g=>{if(g.call<2)g.call++;else sell(g)});if(G().phase==='sold')knock(2)}
 else if(p==='sold')act(g=>g.phase='reveal');else if(p==='reveal')act(end)}
const sell=g=>{const k=g.order[g.i];g.res.push({k,t:g.lead,bid:g.lead==null?0:g.bid,price:item(k).price,p:g.i<g.prac});g.phase='sold'};
$('stage').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if('next'in d)next();else if(d.a)setBid(G().bid+ +d.a);else if('pass'in d)act(g=>{g.lead=null;sell(g)});else if('again'in d)show('setup')};
$('paddles').onclick=e=>{const b=e.target.closest('[data-b]');if(b)bidBy(+b.dataset.b)};
addEventListener('keydown',e=>{if(view!=='game'||e.ctrlKey||e.metaKey||e.altKey||!G())return;const p=G().phase;
 if(e.key==='Enter'||e.key===' '){if(e.target.closest?.('button')&&!('next'in e.target.dataset))return;e.preventDefault();if(!e.repeat&&p!=='end')next()}
 else if(p==='lot'&&/^\d$/.test(e.key)){buf=(buf+e.key).slice(0,5);const n=+buf,g=G(),ok=g.lead!=null&&n>g.floor&&n<=cash(g.lead);if(ok&&n!==g.bid)act(g=>{g.bid=n;g.call=0});clearTimeout(bt);bt=setTimeout(()=>{buf='';if(!ok&&G().phase==='lot')setBid(n)},1300)}
 else if(p==='lot'&&e.key==='ArrowUp'){e.preventDefault();setBid(G().bid+1)}else if(p==='lot'&&e.key==='ArrowDown'){e.preventDefault();setBid(G().bid-1)}
 else if(e.key==='Backspace')$('undo').click()});
const chip=t=>`<span class="chip" style="${team(t)}">${esc(tname(t))}</span>`;
let last='';
function drawGame(){room?.push();const g=G();if(!g)return show('setup');const p=g.phase,pr=isP(g.i),st=$('stage'),r=g.res.at(-1);$('undo').disabled=!S.undo.length;
 $('where').textContent=['lot','sold','reveal'].includes(p)?(pr?`Practice ${g.i+1} of ${g.prac}`:`Lot ${g.i-g.prac+1} of ${g.order.length-g.prac}`):'Baby items auction';
 const frame=()=>`<div class="frame"><div class="im">${pic(cur())}</div><div class="cap">${esc(item(cur()).name)}</div></div>`;
 const fresh=last!==p+g.i;last=p+g.i;
 if(p==='intro')st.innerHTML=`<div class="center"><h1>Ready to bid?</h1><ol><li>Each team starts with $${g.money}.</li><li>Call out your bid. The highest bid gets the lot.</li><li>After each lot, we unveil the retail price.</li><li>Item value plus the money you have left is your score.</li></ol><button class="go" data-next style="font-size:24px;min-height:64px">${g.prac?'Start with a practice round':'Show lot 1'}</button><div class="join">${room?.card()||''}</div></div>`;
 else if(p==='real')st.innerHTML=`<div class="center"><h1>For real now!</h1><p style="font-size:24px;font-weight:700">Every team is back to $${g.money}.</p><button class="go" data-next style="font-size:24px;min-height:64px">Show lot 1</button></div>`;
 else if(p==='lot'){st.innerHTML=`<div class="lot">${frame()}<div class="panel"><div class="who">${g.lead==null?'Who will start?':chip(g.lead)}</div><div class="big amt">$${g.bid}</div><div class="adj"><button data-a="-1">−1</button><button data-a="1">+1</button><button data-a="5">+5</button><button data-a="10">+10</button><button data-a="25">+25</button></div><button class="go" data-next ${g.lead==null?'disabled':''}>${['Going once','Going twice','Sold!'][g.call]}</button><p class="msg" role="status">${esc(msg)||(g.lead==null?'Tap a team, then set the amount it called.':'')}</p>${g.lead==null?'<button class="quiet" data-pass>No bids, skip this lot</button>':''}</div></div>`}
 else if(p==='sold')st.innerHTML=`<div class="lot">${frame()}<div class="panel"><div class="big stamp">${r.t==null?'No sale':'Sold!'}</div><div class="who">${r.t==null?'Nobody bid':`${chip(r.t)} for $${r.bid}`}</div><button class="go" data-next>Unveil the price</button></div></div>`;
 else if(p==='reveal'){const d=r.price-r.bid;st.innerHTML=`<div class="lot">${frame()}<div class="panel"><div class="who">Retail price</div><div class="big tag" id="tag">$${r.price}</div><div class="who">${r.t==null?'Nobody bought it':`${chip(r.t)} paid $${r.bid}`}</div><div class="big" style="font-size:clamp(26px,3vw,42px)">${r.t==null?'':d>0?`Bargain! $${d} gained`:d<0?`Overpaid by $${-d}`:'Exactly right!'}</div><button class="go" data-next>${g.i+1>=g.order.length?'See who won':pr&&g.i+1===g.prac?'Now for real':'Next lot'}</button></div></div>`;
  if(fresh&&!matchMedia('(prefers-reduced-motion:reduce)').matches){const t0=performance.now(),el=$('tag'),f=t=>{if(!el.isConnected)return;const q=Math.min(1,(t-t0)/900);el.textContent='$'+Math.max(0,Math.round(r.price*(1-(1-q)**3)));if(q<1)requestAnimationFrame(f)};requestAnimationFrame(f)}}
 else{const a=Array.from({length:g.nt},(_,t)=>{const v=goods(t),c=g.money-g.res.reduce((s,r)=>s+(r.t===t&&!r.p?r.bid:0),0);return{t,v,c,s:v+c}}).sort((x,y)=>y.s-x.s),mx=Math.max(1,a[0].s),w=a.filter(x=>x.s===a[0].s),so=g.res.filter(r=>!r.p&&r.t!=null).sort((x,y)=>(y.price-y.bid)-(x.price-x.bid)),b=so[0],o=so.at(-1);
  const nm=w.map(x=>tname(x.t)).join(' and ');
  st.innerHTML=`<div class="end"><h1>${esc(w.length>1?`Tie: ${nm}, with $${a[0].s} each`:`Winner: ${nm}, with $${a[0].s}`)}</h1><p style="font-weight:700;font-size:19px">Score = <span style="background:var(--teal);color:#fff;border-radius:8px;padding:1px 10px">value of items</span> + <span style="background:#fff;border-radius:8px;padding:1px 10px">money left</span></p>${a.map(x=>`<div class="res"><div class="nm" style="${team(x.t)}">${esc(tname(x.t))}</div><div class="stk"><span class="v" style="width:${x.v/mx*100}%">${x.v/mx>.05?'$'+x.v:''}</span><span class="m" style="width:${x.c/mx*100}%">${x.c/mx>.05?'$'+x.c:''}</span></div><div class="big tot">$${x.s}</div><div class="won">${g.res.filter(r=>r.t===x.t&&!r.p).map(r=>pic(r.k)).join('')}</div></div>`).join('')}<p style="font-size:19px;font-weight:700">${b&&b.price>b.bid?`Best bargain: ${esc(tname(b.t))}, ${esc(item(b.k).name)}, $${b.bid} for a $${b.price} item. `:''}${o&&o.price<o.bid?`Biggest splurge: ${esc(tname(o.t))}, ${esc(item(o.k).name)}, $${o.bid} for a $${o.price} item.`:''}</p><div class="row"><b style="font-size:22px">Thank you for playing!</b><button data-again>Set up another game</button></div></div>`}
 const pd=$('paddles');pd.hidden=p==='end';
 pd.innerHTML=Array.from({length:g.nt},(_,t)=>{const c=cash(t),x=shown(t);return `<button class="pad ${p==='lot'&&g.lead===t?'lead':''} ${p==='lot'&&g.lead!==t&&c<=g.bid?'out':''}" style="${team(t)}" data-b="${t}" ${p==='lot'?'':'disabled'}><b>${esc(tname(t))}</b><i>$${x.a}</i> <small>${x.l}</small></button>`}).join('');
 if(p!=='end')st.querySelector('[data-next]')?.focus({preventScroll:true})}

show(S.game&&S.game.phase!=='end'&&S.view!=='setup'?'game':'setup');

/* guest phones: this page is the only source of truth, phones only listen */
function startRoom(){
 let code;try{code=localStorage.getItem(KEY+'-code')}catch{}
 if(!/^[A-Z2-9]{6}$/.test(code||'')){const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789';code=[...crypto.getRandomValues(new Uint32Array(6))].map(n=>A[n%A.length]).join('');try{localStorage.setItem(KEY+'-code',code)}catch{}}
 const link=new URL('guest.html',location.href);link.hash=code;
 const qr=qrcode(0,'M');qr.addData(link.href);qr.make();const svg=qr.createSvgTag({cellSize:4,margin:2,scalable:true});
 let hostKey;try{hostKey=localStorage.getItem(KEY+'-key')}catch{}
 if(!hostKey){hostKey=[...crypto.getRandomValues(new Uint8Array(16))].map(n=>n.toString(16).padStart(2,'0')).join('');try{localStorage.setItem(KEY+'-key',hostKey)}catch{}}
 const phones=new Map();let relay,seq=0,lastJ='',sentAt=0;
 const card=()=>`${svg}<div><div class="big code">${code}</div><p>Scan to follow along on your phone</p><p>Or open ${esc(link.host+new URL("./",link).pathname)} and type the code</p></div>`;
 const say=()=>{const n=phones.size,p=relay?relay.problem():'start';$('rmsg').textContent=p?RELAY_TEXT[p]+' The game works on this screen in the meantime.':`${n} ${n===1?'phone':'phones'} connected.`;$('codebtn').textContent=n?`Join code (${n})`:'Join code'};
 /* what a guest may know: no price leaves here before the reveal */
 const view=()=>{const g=G();if(!g||g.phase==='intro')return{phase:'wait',teams:Array.from({length:g?.nt??S.set.nt},(_,i)=>({n:tname(i),a:g?.money??S.set.money,l:'to start'}))};
  const p=g.phase,r=g.res.at(-1),has=['lot','sold','reveal'].includes(p),pr=has&&isP(g.i),v={phase:p,teams:Array.from({length:g.nt},(_,t)=>({n:tname(t),...shown(t)}))};
  if(has){const k=cur(),t=item(k);Object.assign(v,{where:pr?`Practice ${g.i+1} of ${g.prac}`:`Lot ${g.i-g.prac+1} of ${g.order.length-g.prac}`,key:k+g.i,name:t.name,img:t.img,bid:g.bid,lead:g.lead,call:g.call});
   if(p!=='lot')Object.assign(v,{lead:r.t,bid:r.bid});if(p==='reveal')v.price=r.price}
  if(p==='end')v.teams=v.teams.map((x,t)=>({...x,goods:goods(t),a:goods(t)+left(t),l:'total'}));
  return v};
 /* one write at a time, always the newest. Added pictures are large, so they have a room of their own. */
 let busy=false,dirty=false,picKey='';
 const write=(room,j)=>{const n=Date.now()+'-'+(++seq);return relay.write('PATCH',room,{hostKey,proof:hostKey+'|'+n,state:{n,j}})};
 const push=async force=>{if(!relay)return;if(busy){dirty=true;return}
  const v=view(),big=v.img?.startsWith('data:');if(big&&picKey!==v.key){busy=true;if(await write('-pic',JSON.stringify({key:v.key,src:v.img})))picKey=v.key;busy=false}
  if(big)v.img='';const j=JSON.stringify(v);if(j!==lastJ||force){busy=true;if(await write('',j)){lastJ=j;sentAt=Date.now()}busy=false;say()}
  if(dirty){dirty=false;push()}};
 relay=openRelay(code,say);relay.ready.then(()=>push(true));
 let old={};relay.listen('/here',(h,all)=>{h=h||{};for(const id in h)if(h[id]!==old[id]&&(!all||Object.keys(old).length||Date.now()-h[id]<30000))phones.set(id,Date.now());old={...h};say()});
 setInterval(()=>{phones.forEach((t,id)=>{if(Date.now()-t>45000)phones.delete(id)});if(Date.now()-sentAt>(relay.problem()?5000:18000))push(true);say()},5000);
 $('qrset').innerHTML=$('qrbig').innerHTML=card();say();
 return{push,card}}
$('upd').textContent=FILE.updated?` Prices last checked online: ${FILE.updated}.`:'';
try{room=startRoom()}catch(e){console.error(e);$('rmsg').textContent='Guest phones are not available in this browser. The game still works on this screen.'}
if(view==='game')drawGame();
