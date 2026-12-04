const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const socket=io();
const PIECES=['🥷','🕶️','💀','👑'];
const ICON={start:'➡️',chance:'❓',chest:'📦',tax:'💸',jail_visit:'⛓️',parking:'🏚️',go_to_jail:'🚔',utility:'💡'};
const ANG={1:[0,0],2:[0,-90],3:[-90,0],4:[90,0],5:[0,90],6:[0,180]};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let animationEpoch=0;
let rollQueue=[], S=null,me=null,piece=PIECES[0],shown={},lastSeq=-1,cardSeen=-1,busy=false,spin=0,modalFn=null,shownMoney={};

/* ---------- вход ---------- */
$('#name').value=localStorage.mn||'';$('#room').value=localStorage.mr||'';
$('#pick').innerHTML=PIECES.map(p=>`<button data-p="${p}" class="${p===piece?'on':''}">${p}</button>`).join('');
$('#pick').onclick=e=>{const b=e.target.closest('button');if(!b)return;piece=b.dataset.p;[...$('#pick').children].forEach(x=>x.classList.toggle('on',x===b))};
const join=()=>{const n=$('#name').value.trim(),r=$('#room').value.trim();if(!n||!r)return toast('Въведи име и код на стая.');
  localStorage.mn=n;localStorage.mr=r;socket.emit('joinRoom',{roomId:r,playerName:n,selectedPiece:piece,resumeToken:localStorage.mt||''})};
$('#go').onclick=join;
socket.on('connect',()=>{if(localStorage.mt&&localStorage.mn&&localStorage.mr)join()});
socket.on('resumeSession',d=>{localStorage.mt=d.resumeToken;localStorage.mr=d.roomId;$('#join').hidden=true;$('#game').hidden=false});
socket.on('errorMsg',toast);
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(t.h);t.h=setTimeout(()=>t.classList.remove('on'),2600)}

/* ---------- дъска ---------- */
function xy(i){return i<=10?[11,11-i]:i<=20?[11-(i-10),1]:i<=30?[1,1+(i-20)]:[1+(i-30),11]}
function buildBoard(){
  document.querySelectorAll('#board > .tile').forEach(e=>e.remove());
  S.board.forEach(t=>{const [r,c]=xy(t.id),d=document.createElement('div');
    d.className='tile'+(t.id%10==0?' corner':'')+(t.type==='prop'?' prop':'');d.classList.add(r===1?'north':r===11?'south':c===1?'west':'east');d.id='t'+t.id;d.style.gridArea=`${r}/${c}`;
    d.innerHTML=(t.type==='prop'?`<div class="strip" style="background:${t.color}"></div><div class="hs"></div>`:'')+
      `<div class="ic">${t.icon||ICON[t.type]||''}</div><div class="nm">${esc(t.name)}</div><div class="pr">${t.price?t.price+'€':t.amount?'−'+t.amount+'€':''}</div><div class="owner-tag" hidden></div><div class="tokens"></div>`;
    d.onclick=()=>tileInfo(t.id);$('#board').appendChild(d)});
  $('#board').appendChild($('#center'));
  $('#react').innerHTML=['😂','🤡','💸','😎','😭','😡'].map(e=>`<button>${e}</button>`).join('');
  $('#react').onclick=e=>{if(e.target.tagName==='BUTTON')socket.emit('hoodReaction',e.target.textContent)};
  [0,1].forEach(i=>{const c=document.querySelectorAll('.cube')[i];
    c.innerHTML=[1,2,3,4,5,6].map(n=>`<div class="face f${n}">${[...Array(9)].map((_,k)=>`<i style="visibility:${PIPS[n].includes(k)?'visible':'hidden'}"></i>`).join('')}</div>`).join('')});
}
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function renderBoard(){
  S.board.forEach(t=>{const d=$('#t'+t.id);
    d.classList.toggle('current',(shown[S.players[S.turnIndex]?.id]??S.players[S.turnIndex]?.pos)===t.id);d.classList.toggle('monopoly',!!t.owner&&t.type==='prop'&&S.board.filter(x=>x.type==='prop'&&x.group===t.group).every(x=>x.owner===t.owner));d.classList.toggle('owned',!!t.owner);d.style.setProperty('--oc',t.ownerColor||'');d.classList.toggle('mort',t.mortgaged);
    const tag=d.querySelector('.owner-tag');tag.hidden=!t.owner;tag.textContent=t.owner?(t.ownerPiece||'')+' '+(t.ownerName||''): '';tag.title=t.ownerName||'';
    const h=d.querySelector('.hs');if(h){h.hidden=!t.houses;h.innerHTML=t.houses===5?'<span class="hotel-model" title="Хотел">▦</span>':Array.from({length:t.houses},()=>'<span class="house-model" title="Къща"></span>').join('');h.setAttribute('aria-label',t.houses===5?'Хотел':t.houses+' къщи')}});
  renderTokens();
}
function renderTokens(){
  const existing=new Map([...document.querySelectorAll('.tok')].map(k=>[k.dataset.player,k]));
  S.players.forEach(p=>{const pos=shown[p.id]??p.pos,target=$('#t'+pos+' .tokens');if(!target)return;
    let k=existing.get(p.id);existing.delete(p.id);
    if(!k){k=document.createElement('div');k.className='tok';k.dataset.player=p.id;}
    k.style.setProperty('--c',p.color);const art=PIECES.indexOf(p.piece);if(k.dataset.piece!==p.piece){k.dataset.piece=p.piece;k.replaceChildren();if(art>=0){const img=document.createElement('img');img.src=`art/player-${art}.svg`;img.alt=p.piece;k.appendChild(img)}else k.textContent=p.piece;}
    if(k.parentElement!==target){const old=k.isConnected?k.getBoundingClientRect():null;target.appendChild(k);
      if(old){const now=k.getBoundingClientRect(),dx=old.left-now.left,dy=old.top-now.top;
        k.getAnimations().forEach(a=>a.cancel());k.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:`translate(${dx/2}px,${dy/2-18}px) scale(1.2)`,offset:.5},{transform:'translate(0,0)'}],{duration:300,easing:'ease-in-out'});}
    }
  });existing.forEach(k=>k.remove());
}

/* ---------- зарове и ход ---------- */
function setDice(vals,animate){
  document.querySelectorAll('.cube').forEach((c,i)=>{const [x,y]=ANG[vals[i]];
    if(animate)spin+=720;c.style.transition=animate?'':'none';
    c.style.transform=`rotateX(${x+spin}deg) rotateY(${y+spin}deg)`})}
async function animateRoll(r){
  const epoch=animationEpoch;busy=true;shown[r.playerId]=r.from;renderTokens();$('#hint').textContent='🎲 Зарът се върти...';sound('dice');setDice(r.dice,true);await sleep(1200);if(epoch!==animationEpoch)return;
  for(const st of r.path||[]){shown[r.playerId]=st.pos;renderBoard();sound('step');await sleep(st.jump?450:330);if(epoch!==animationEpoch)return;}
  delete shown[r.playerId];for(const tr of r.rentTransfers||[]) {transfer(tr);await sleep(2200);if(epoch!==animationEpoch)return;}busy=false;if(rollQueue.length){animateRoll(rollQueue.shift());}renderAll();
}
function showCard(){
  const c=S.lastCard;if(busy||!c||c.seq!==S.rollSeq||c.seq===cardSeen)return;cardSeen=c.seq;sound('card');
  const b=$('#cardbox');b.hidden=false;b.innerHTML=`<b>${esc(c.title)}</b><div>${c.icon||''} ${esc(c.text)}</div>`+(c.amount?`<div class="am">${c.amount>0?'+':''}${c.amount}€</div>`:'');
  clearTimeout(b.h);b.h=setTimeout(()=>b.hidden=true,5500);b.onclick=()=>b.hidden=true;
}
function resetRound(){animationEpoch++;rollQueue=[];busy=false;shown={};shownMoney={};lastSeq=-1;cardSeen=-1;rollPending=false;clearTimeout(rollTimer);moneyAnimations.forEach(cancelAnimationFrame);moneyAnimations.clear();closeModal();$('#cardbox').hidden=true;clearTimeout($('#cardbox').h);document.querySelectorAll('.rent-fx,.tok').forEach(e=>e.remove());setDice([1,1],false);}
socket.on('leftRoom',()=>{resetRound();S=null;me=null;delete localStorage.mt;delete localStorage.mr;$('#room').value='';$('#game').hidden=true;$('#join').hidden=false;$('#room').focus();});
socket.on('updateState',s=>{
  if($('#game').hidden)return;
  if(S&&S.round!==s.round){resetRound();S=null;}
  const previous=S;const first=!S;S=s;
  if(previous){for(const p of s.players){const old=previous.players.find(x=>x.id===p.id);if(old&&shownMoney[p.id]===undefined)shownMoney[p.id]=old.money;}if(s.board.some((t,i)=>t.owner&&t.owner!==previous.board[i]?.owner))sound('buy');}me=s.players.find(p=>p.id===socket.id);
  if(first){buildBoard();lastSeq=s.lastRoll?.seq??0;cardSeen=s.lastCard?.seq??-1;if(s.lastRoll)setDice(s.lastRoll.dice,false)}
  const r=s.lastRoll;
  if(r&&r.seq>lastSeq){rollPending=false;clearTimeout(rollTimer);lastSeq=r.seq;const move={...r,from:r.from??previous?.players.find(p=>p.id===r.playerId)?.pos??s.players.find(p=>p.id===r.playerId)?.pos};if(busy)rollQueue.push(move);else animateRoll(move)}
  renderAll();
  if(previous&&!busy){const bought=s.board.find((t,i)=>t.owner===socket.id&&!previous.board[i]?.owner&&previous.players.find(p=>p.id===socket.id)?.pendingBuyDecision);if(bought)tileInfo(bought.id,true);}
});
function renderAll(){renderBoard();renderPlayers();renderActions();renderLog();showCard();if(modalFn&&!$('#modal').hidden)modalFn()}

/* ---------- панели ---------- */
function renderPlayers(){
  const cur=S.players[S.turnIndex];
  $('#players').innerHTML=S.players.map(p=>`<div class="pl ${p===cur?'turn':''} ${p.disconnected?'off':''}" style="--c:${p.color}">
    <span class="pc">${p.piece}</span><span class="nm">${esc(p.name)}${p.id===socket.id?' (ти)':''}<small>${S.board.filter(t=>t.owner===p.id).length} имота${p.inJail?' · ⛓️ в затвора':''}${p.disconnected?' · офлайн':''}${p.jailCards?' · 🔓×'+p.jailCards:''}</small></span>
    <span class="mn" style="color:${balanceColor(shownMoney[p.id]??p.money)}" data-id="${p.id}">${shownMoney[p.id]??p.money}€</span></div>`).join('');
  S.players.forEach(p=>tween(p));
}
const moneyAnimations=new Map();
function balanceColor(v){const x=Math.max(0,Math.min(1,v/2000));const k=Math.max(0,1-x*3);return `hsl(${Math.round(120*x)} ${Math.round(72+28*k)}% ${Math.round(29+21*k)}%)`}
function tween(p){if(busy)return;const from=shownMoney[p.id]??p.money,to=p.money;const old=moneyAnimations.get(p.id);if(old)cancelAnimationFrame(old);moneyAnimations.delete(p.id);if(from===to){shownMoney[p.id]=to;return}const t0=performance.now();function f(t){const k=Math.min(1,(t-t0)/700),v=Math.round(from+(to-from)*k);shownMoney[p.id]=v;const el=[...document.querySelectorAll('.mn')].find(e=>e.dataset.id===p.id);if(el){el.textContent=v+'€';el.style.color=balanceColor(v)}if(k<1)moneyAnimations.set(p.id,requestAnimationFrame(f));else moneyAnimations.delete(p.id)}moneyAnimations.set(p.id,requestAnimationFrame(f))}
let audio=null, soundOn=localStorage.monopolySound!=='off';
function unlockAudio(){if(!soundOn)return;try{audio ||= new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch(e){}}
document.addEventListener('pointerdown',unlockAudio);document.addEventListener('keydown',unlockAudio);
function sound(kind){if(!soundOn||!audio||audio.state!=='running')return;const notes={dice:[150,220,170,250,180],step:[390],rent:[440,660,880],buy:[523,659,784],card:[330,495]}[kind]||[];notes.forEach((hz,i)=>{const t=audio.currentTime+i*.085,o=audio.createOscillator(),g=audio.createGain();o.type=kind==='dice'?'triangle':'sine';o.frequency.setValueAtTime(hz,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(kind==='step'?.035:.065,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+.13);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.14)})}
function syncSound(){const b=$('#sound');b.textContent=soundOn?'🔊':'🔇';b.setAttribute('aria-pressed',String(soundOn))}syncSound();$('#sound').onclick=()=>{soundOn=!soundOn;localStorage.monopolySound=soundOn?'on':'off';syncSound();if(soundOn){unlockAudio();sound('buy')}};
function transfer(tr){
  sound('rent');const find=id=>[...document.querySelectorAll('.mn')].find(e=>e.dataset.id===id);const a=find(tr.from),b=find(tr.to);if(!a||!b)return;
  const from=S.players.find(p=>p.id===tr.from),to=S.players.find(p=>p.id===tr.to);
  const panel=document.createElement('div');panel.className='rent-fx rent-banner';panel.innerHTML=`<strong>💸 ПЛАЩАНЕ НА НАЕМ</strong><div class="rent-pair"><span class="loss">${esc(from?.name)}<b>−${tr.amount}€</b></span><span class="rent-arrow">➜</span><span class="gain">${esc(to?.name)}<b>+${tr.amount}€</b></span></div>`;$('#center').appendChild(panel);
  for(const [el,cls,sign] of [[a,'loss','−'],[b,'gain','+']]){const r=el.closest('.pl').getBoundingClientRect();const e=document.createElement('div');e.className='rent-fx rent-amount '+cls;e.textContent=sign+tr.amount+'€';e.style.left=(r.left+r.width/2)+'px';e.style.top=(r.bottom+5)+'px';document.body.appendChild(e);el.closest('.pl').animate([{boxShadow:'0 0 0 4px '+(cls==='loss'?'#ff0000':'#008b35')},{boxShadow:'0 0 20px 8px '+(cls==='loss'?'#ff0000':'#008b35')},{boxShadow:'none'}],{duration:2100});setTimeout(()=>e.remove(),2150)}
  const x=a.getBoundingClientRect(),y=b.getBoundingClientRect(),fx=document.createElement('div');fx.className='rent-fx flight';fx.textContent='💸 '+tr.amount+'€';fx.style.left=(x.left+x.width/2)+'px';fx.style.top=(x.top+x.height/2)+'px';document.body.appendChild(fx);fx.animate([{transform:'translate(-50%,-50%)'},{transform:`translate(calc(-50% + ${ (y.left+y.width/2-x.left-x.width/2)/2}px), -65px)`},{transform:`translate(calc(-50% + ${y.left+y.width/2-x.left-x.width/2}px),calc(-50% + ${y.top+y.height/2-x.top-x.height/2}px))`}],{duration:1050,easing:'ease-in-out',fill:'forwards'});setTimeout(()=>fx.remove(),1100);setTimeout(()=>panel.remove(),2150);
  for(const [id,delta] of [[tr.from,-tr.amount],[tr.to,tr.amount]]){const p=S.players.find(p=>p.id===id);if(!p)continue;const start=shownMoney[id]??(p.money-delta),end=start+delta,t0=performance.now(),epoch=animationEpoch;function tick(t){if(epoch!==animationEpoch)return;const k=Math.min(1,(t-t0)/1300),v=Math.round(start+(end-start)*k);shownMoney[id]=v;const e=find(id);if(e){e.textContent=v+'€';e.style.color=balanceColor(v)}if(k<1)requestAnimationFrame(tick)}requestAnimationFrame(tick)}
}
let rollPending=false, rollTimer;
function canRoll(){return !!(S&&!S.winner&&me&&socket.connected&&!busy&&!rollPending&&!S.auction&&!S.pendingTrade&&S.players[S.turnIndex]?.id===socket.id&&!me.hasRolled&&!me.pendingBuyDecision)}
function syncDice(){const ok=canRoll();$('#dice').setAttribute('aria-disabled',String(!ok));$('#roll-button').disabled=!ok;$('#end-button').disabled=!(S&&!S.winner&&me&&socket.connected&&!busy&&!rollPending&&!S.auction&&!S.pendingTrade&&S.players[S.turnIndex]?.id===socket.id&&me.hasRolled&&!me.pendingBuyDecision);}
function requestRoll(){if(!canRoll())return;rollPending=true;syncDice();socket.emit('rollDice');clearTimeout(rollTimer);rollTimer=setTimeout(()=>{rollPending=false;syncDice()},2500)}
$('#roll-button').onclick=requestRoll;
$('#end-button').onclick=()=>{if(!$('#end-button').disabled){$('#end-button').disabled=true;socket.emit('endTurn')}};
$('#dice').onclick=requestRoll;
$('#dice').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();requestRoll()}};
socket.on('disconnect',syncDice);
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){toast('Използвай F11 за цял екран.')}};
document.addEventListener('fullscreenchange',()=>{$('#fullscreen').textContent=document.fullscreenElement?'⛶−':'⛶'});
const E=(ev,...a)=>ev==='rollDice'?requestRoll:()=>socket.emit(ev,...a);
function renderActions(){
  const A=$('#actions'),cur=S.players[S.turnIndex],mine=cur&&cur.id===socket.id,a=S.auction,tr=S.pendingTrade;let h='',binds=[];
  const btn=(label,ev,args=[],cls='',dis=false)=>{binds.push(E(ev,...args));return `<button ${ev==='rollDice'?'data-roll':''} class="${cls}" ${dis?'disabled':''}>${label}</button>`};
  $('[data-t=new]').hidden=!(S.winner&&S.players[0]?.id===socket.id);
  if(S.winner){h=`<h4>🏆 Победител: ${esc(S.winner)}</h4><div>Победителят може да започне реванш.</div>`;}else if(!me){h='<h4>Наблюдаваш играта до реванша.</h4>';}else if(busy){h='<h4>🎲 Изчакване на движението…</h4>';}else if(a){const inn=me&&a.activeBidders.includes(me.id);
    h=`<h4>🔨 Търг: ${esc(a.tileName)}</h4><div class="muted">Най-висока оферта: ${a.highestBid?a.highestBid+'€ — '+esc(a.highestBidderName):'няма'}</div>`+
      (inn?`<div class="row">${[10,50,100].map(n=>btn('+'+n+'€','placeBid',[n],'gold')).join('')}${btn('Пас','passAuction',[],'',a.highestBidderId===me.id)}</div>`:'<div class="muted">Ти не участваш в търга.</div>');
  }else if(tr){
    const desc=`${esc(tr.fromName)} дава <b>${[tr.offeredTileName,tr.offeredCash?tr.offeredCash+'€':''].filter(Boolean).map(esc).join(' + ')||'—'}</b> срещу <b>${[tr.requestedTileName,tr.requestedCash?tr.requestedCash+'€':''].filter(Boolean).map(esc).join(' + ')||'—'}</b> от ${esc(tr.toName)}`;
    h=`<h4>🤝 Сделка</h4><div>${desc}</div>`+(me&&tr.toId===me.id?`<div class="row">${btn('Приеми','respondTrade',[true],'gold')}${btn('Откажи','respondTrade',[false])}</div>`:'<div class="muted">Чака се отговор...</div>');
  }else if(mine){
    const t=S.board[me.pos];
    if(me.pendingBuyDecision)h=`<h4>Купи ${esc(t.name)} за ${t.price}€?</h4><div class="row">${btn('Купи','buyProperty',[],'gold',me.money<t.price)}${btn('Търг','declineProperty')}</div>`;
    else if(!me.hasRolled)h=`<h4>Ти си на ход!</h4>`+(me.inJail?`<div class="row">${btn('Плати 50€','payJailFine',[],'',me.money<50)}${me.jailCards?btn('🔓 Карта','useJailCard'):''}</div>`:'');
    else h=`<h4>${me.money<0?'⚠️ Балансът е отрицателен — продай или ипотекирай':'Готов ли си?'}</h4>`;
  }else h=`<div class="muted">Ход на ${cur?esc(cur.piece+' '+cur.name):'...'}. Изчакай реда си.</div>`;
  if(S.players.length<2)h+=`<div class="muted">Чакаш други играчи — кодът на стаята е <b>${esc(S.id)}</b>.</div>`;
  A.innerHTML=h;A.querySelectorAll('button').forEach((b,i)=>b.onclick=binds[i]);syncDice();
  if(!busy)$('#hint').textContent=mine?'':cur?`На ход: ${cur.piece} ${cur.name}`:'';
}
function renderLog(){const l=$('#log');l.innerHTML=S.logs.slice(-40).map(x=>`<div>${esc(x)}</div>`).join('');l.scrollTop=l.scrollHeight}
socket.on('hoodReaction',({playerId,emoji})=>{const el=$(`.mn[data-id="${playerId}"]`);const r=el?el.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2};
  const f=document.createElement('div');f.className='float';f.textContent=emoji;f.style.left=r.left+'px';f.style.top=r.top+'px';document.body.appendChild(f);setTimeout(()=>f.remove(),1600)});

/* ---------- модали ---------- */
function openModal(html,fn){modalFn=fn||null;const m=$('#modal');m.hidden=false;m.innerHTML=`<div class="sheet">${html}<button id="x">Затвори</button></div>`;
  $('#x').onclick=closeModal;m.onclick=e=>{if(e.target===m)closeModal()}}
function closeModal(){$('#modal').hidden=true;modalFn=null}
function tileInfo(id,purchased=false){const t=S.board[id];let h=`<div class="deed" style="--deed:${t.color||'#a5b09f'}"><header>${purchased?'✓ ЗАКУПЕН РАЙОН':'КАРТА НА ИМОТА'}<h3>${t.icon||ICON[t.type]||''} ${esc(t.name)}</h3></header>`;
  const line=(label,value)=>`<div class="deed-line"><span>${label}</span><b>${value}</b></div>`;
  if(t.price)h+=line('Цена',t.price+'€')+line('Ипотека',Math.floor(t.price/2)+'€')+line('Откупуване',Math.ceil(Math.floor(t.price/2)*1.1)+'€');
  if(t.type==='prop'){h+=line('Основен наем',t.baseRent+'€')+line('Пълен цветови комплект',t.baseRent*2+'€');t.rents.forEach((v,i)=>h+=line(i===4?'🏨 Хотел':'🏠 '+(i+1)+' къщи',v+'€'));h+=line('Цена на строеж',t.buildCost+'€')}
  if(t.type==='railroad')h+=line('Наем за 1–4 дилъри','25 / 50 / 100 / 200€');
  if(t.type==='utility')h+=line('Наем','4× / 10× зара');
  if(t.owner)h+=line('Собственик',esc(t.ownerPiece)+' '+esc(t.ownerName))+(t.mortgaged?'<strong>ИПОТЕКИРАН</strong>':'');openModal(h+'</div>')}
function propsModal(){
  const mk=()=>{const mine=S.board.filter(t=>t.owner===socket.id);
    return `<h3>Моите имоти</h3>`+(mine.map(t=>`<div class="prow"><span class="dot" style="background:${t.color}"></span><span class="nm">${esc(t.name)} ${t.houses?(t.houses===5?'🏨':'🏠'.repeat(t.houses)):''}${t.mortgaged?' 🔒':''}</span>
      ${t.type==='prop'?`<button data-e="buildHouse" data-i="${t.id}">＋</button><button data-e="sellHouse" data-i="${t.id}">−</button>`:''}
      <button data-e="toggleMortgage" data-i="${t.id}">${t.mortgaged?'Откупи':'Ипотека'}</button></div>`).join('')||'<div class="muted">Още нямаш имоти.</div>')};
  const draw=()=>{openModal(mk(),draw);$('.sheet').onclick=e=>{const b=e.target.closest('[data-e]');if(b)socket.emit(b.dataset.e,+b.dataset.i)}};draw()}
function tradeModal(){
  const others=S.players.filter(p=>p.id!==socket.id);if(!others.length)return toast('Няма с кого да търгуваш.');
  const opt=(arr)=>`<option value="">— нищо —</option>`+arr.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('');
  openModal(`<h3>Предложи сделка</h3><label>С кого<select id="tp">${others.map(p=>`<option value="${p.id}">${esc(p.piece+' '+p.name)}</option>`).join('')}</select></label>
    <label>Даваш имот<select id="to">${opt(S.board.filter(t=>t.owner===socket.id&&!t.houses))}</select></label><label>Даваш пари (€)<input id="oc" type="number" min="0" value="0"></label>
    <label>Искаш имот<select id="tr"></select></label><label>Искаш пари (€)<input id="rc" type="number" min="0" value="0"></label><button id="send" class="gold">Изпрати</button>`);
  const fill=()=>$('#tr').innerHTML=opt(S.board.filter(t=>t.owner===$('#tp').value&&!t.houses));fill();$('#tp').onchange=fill;
  $('#send').onclick=()=>{socket.emit('proposeTrade',{toPlayerId:$('#tp').value,offeredTileId:$('#to').value,requestedTileId:$('#tr').value,offeredCash:+$('#oc').value,requestedCash:+$('#rc').value});closeModal()}}
$('#tools').onclick=e=>{const t=e.target.dataset.t;if(!S||!t)return;
  if(t==='leave'){if(confirm('Напускаш стаята и губиш имотите си. Сигурен ли си?'))socket.emit('leaveRoom');return;}if(t==='new'){if(confirm('Започва нова партия със същите играчи?'))socket.emit('newGame');return;}if(!me||S.winner)return;if(t==='props')propsModal();else if(t==='trade')tradeModal();else if(t==='bank'&&confirm('Сигурен ли си, че обявяваш фалит?'))socket.emit('declareBankruptcy')};
