{
const TOPICS={mind:'Sharper thinking',people:'How people work',words:'Words & phrases',quotes:'Quotes',classics:'Classic excerpts',stories:'Stories & parables',work:'At work',lead:'Leadership',strategy:'Strategy & decisions',sell:'Sales & influence',build:'Running a business',mine:'My ideas'};
const LIFE=['mind','people','stories','words','quotes','classics'],BIZ=['work','lead','strategy','sell','build'];
const pad=n=>String(n).padStart(2,'0');
const dkey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const shift=n=>{const d=new Date();d.setDate(d.getDate()+n);return dkey(d)};
const TODAY=dkey(new Date());
const nice=k=>new Date(k+'T12:00').toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'});
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
let KEY='margin-v1';
let SYNC=null,lastSync=null,pushT=null,dirty=false;
const lsGet=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
const lsSet=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
const fresh=()=>({saved:{'Saved':[]},read:[],days:[],box:{},mine:[],heroOff:0,paths:{},journal:[]});
let S;
try{S=JSON.parse(localStorage.getItem(KEY))||fresh()}catch(e){S=fresh()}
const norm=()=>{if(!S||typeof S!=='object'||S.example)S=fresh();const f=fresh();for(const k in f)if(S[k]==null)S[k]=f[k];if(!S.days.includes(TODAY))S.days.push(TODAY)};
norm();
const persist=()=>{lsSet(KEY,JSON.stringify(S));if(SYNC)queuePush()};
const queuePush=()=>{dirty=true;lsSet(KEY+':dirty','1');clearTimeout(pushT);pushT=setTimeout(push,1200)};
const push=async()=>{if(!SYNC||SYNC.offline||!dirty)return;try{const r=await fetch('/api/state',{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({state:S})});
if(r.status===401){location.href='/login';return}if(r.ok){dirty=false;lsSet(KEY+':dirty',null);lastSync=(await r.json()).updatedAt;lsSet(KEY+':sync',lastSync)}}catch(e){}};
persist();
const BASE=RAW.map((r,i)=>({id:'c'+(i+1),t:r[0],h:r[1],b:r[2],a:r[3],s:r[4],l:r[5]}));
const byTitle=Object.fromEntries(BASE.map(c=>[c.h,c]));
const P=PATHS.map(p=>({...p,ids:p.steps.map(t=>byTitle[t]&&byTitle[t].id).filter(Boolean)}));
const SIT=SITUATIONS.map(s=>({...s,ids:s.cards.map(t=>byTitle[t]&&byTitle[t].id).filter(Boolean)}));
let CARDS=[],byId={};
const rebuild=()=>{CARDS=[...S.mine.map(m=>({...m,mine:true})),...BASE];byId=Object.fromEntries(CARDS.map(c=>[c.id,c]))};
rebuild();
const rand=seed=>()=>(seed=seed*16807%2147483647)/2147483647;
const shuffled=(arr,seed)=>{const r=rand(seed),a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const daysSince=Math.floor((new Date(TODAY+'T12:00')-new Date('2026-01-01T12:00'))/864e5);
const HERO=shuffled(BASE.map(c=>c.id),20260101);
const F={area:'all',topic:'all',q:'',hideRead:false,limit:24};
let R=null;
const savedIds=()=>[...new Set(Object.values(S.saved).flat())].filter(id=>byId[id]);
const isSaved=id=>savedIds().includes(id);
const isRead=id=>S.read.includes(id);
const markRead=id=>{if(!isRead(id))S.read.push(id)};
const due=()=>savedIds().filter(id=>(S.box[id]||0)<3);
const streak=()=>{let n=0;for(let i=0;;i--){if(S.days.includes(shift(i)))n++;else break}return n};
const heroCard=()=>byId[HERO[((daysSince+(S.heroOff||0))%HERO.length+HERO.length)%HERO.length]];
const pathState=id=>S.paths[id]||null;
const pathDone=p=>{const st=pathState(p.id);return st?st.done.filter(i=>i<p.ids.length).length:0};
const activePath=()=>P.filter(p=>pathState(p.id)&&pathDone(p)<p.ids.length).sort((a,b)=>(pathState(b.id).last||'').localeCompare(pathState(a.id).last||''))[0];
const prompt=()=>PROMPTS[((daysSince%PROMPTS.length)+PROMPTS.length)%PROMPTS.length];
const I={bm:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',bmf:'<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',ck:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 12l5 5L20 6"/></svg>',sr:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'};
const card=(c,o={})=>{const id=esc(c.id);return`<article class="card t-${c.mine?'mine':c.t}${c.t==='quotes'?' q':''}${c.t==='classics'?' q x':''}${o.big?' big':''}" data-id="${id}">
<div class="tab"><span><span class="dot"></span>${c.mine?'My idea'+(c.t!=='mine'&&TOPICS[c.t]?' · '+TOPICS[c.t]:''):TOPICS[c.t]}</span>${o.tag?`<span>${o.tag}</span>`:isRead(c.id)?'<span>Read</span>':''}</div>
<h3>${esc(c.h)}</h3>
${o.front?'<p class="hidden">Recall the idea and how you would use it, then reveal.</p>':`<p>${esc(c.b)}</p>${c.l?`<p class="try"><span class="hand">The point</span><b class="pt">${esc(c.l)}</b></p>`:''}${c.a?`<p class="try"><span class="hand">Try this</span><mark>${esc(c.a)}</mark></p>`:''}${c.s?`<p class="src">${esc(c.s)}</p>`:''}`}
${o.noActs?'':`<div class="acts">${o.step!=null?`<button data-step="${o.step}" aria-pressed="${!!o.stepDone}">${I.ck}${o.stepDone?'Done':'Mark done'}</button>`:''}<button data-save="${id}" aria-pressed="${isSaved(c.id)}">${isSaved(c.id)?I.bmf+'Saved':I.bm+'Save'}</button>${o.step==null?`<button data-read="${id}" aria-pressed="${isRead(c.id)}">${I.ck}${isRead(c.id)?'Read':'Mark read'}</button>`:''}${o.remove!=null?`<span class="sp"></span><button data-rm="${id}" data-st="${esc(o.remove)}">Remove</button>`:c.mine?`<span class="sp"></span><button data-edit="${id}">Edit</button>`:''}</div>`}
</article>`};
const app=document.getElementById('app');
const empty=(msg,btn)=>`<div class="empty"><p>${msg}</p>${btn||''}</div>`;

/* ---------- Today ---------- */
const hero=()=>{const h=heroCard();const rd=S.read.filter(id=>byId[id]).length,days=S.days;const ap=activePath();
const wk=[...Array(7)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-6+k);const key=dkey(d);return`<div><i class="${days.includes(key)?'on':''} ${key===TODAY?'now':''}"></i>${d.toLocaleDateString(undefined,{weekday:'short'})}</div>`}).join('');
return`<section class="hero band"><div class="wrap">
<div><p class="today">Today's idea</p><div class="pile" id="pile">${card(h,{big:true})}</div></div>
<div class="week">
<div class="streak"><b>${streak()}</b><span>day${streak()===1?'':'s'} in a row</span></div>
<div class="days">${wk}</div>
<div><p class="stat"><b>${rd}</b> of ${CARDS.length} ideas read</p><div class="meter" style="margin-top:8px"><i style="width:${Math.min(100,rd/CARDS.length*100)}%"></i></div></div>
${ap?`<a class="cont" href="#path-${ap.id}"><span>Continue your path</span><b>${esc(ap.title)}</b><span>Day ${pathDone(ap)+1} of ${ap.ids.length}</span></a>`:`<a class="cont" href="#paths"><span>Start a guided path</span><b>${P.length} short courses for life and work</b></a>`}
<div class="row"><button class="btn fill" data-go="review">Review saved (${due().length})</button><button class="btn" id="next">Next idea</button></div>
</div></div></section>`};
const filtered=()=>{const q=F.q.trim().toLowerCase();
const order=[...CARDS.filter(c=>c.mine),...shuffled(BASE,daysSince+7)];
const inTopic=c=>F.area==='mine'?c.mine:F.area==='all'?true:F.topic!=='all'?c.t===F.topic&&!c.mine:(F.area==='life'?LIFE:BIZ).includes(c.t)&&!c.mine;
return order.filter(c=>inTopic(c)&&(!F.hideRead||!isRead(c.id))&&(!q||(c.h+' '+c.b+' '+(c.a||'')+' '+(c.s||'')+' '+(c.l||'')).toLowerCase().includes(q)))};
const gridHtml=()=>{const list=filtered();const shown=list.slice(0,F.limit);
if(!list.length)return F.area==='mine'&&!F.q?empty('Ideas you add from books, podcasts and conversations appear here.','<button class="btn ink" data-add="1">Add your first idea</button>'):empty('No ideas match that search.','<button class="btn ink" id="clr">Clear filters</button>');
return shown.map(c=>card(c)).join('')+(list.length>shown.length?`<div class="more" style="grid-column:1/-1"><button class="btn ink" id="more">Show more (${list.length-shown.length} left)</button></div>`:'')};
const seg=(k,v)=>`<button data-area="${k}" aria-pressed="${F.area===k}">${v}</button>`;
const tchip=(k,v)=>`<button class="t-${k}" data-topic="${k}" aria-pressed="${F.topic===k}">${k==='all'?'':'<span class="dot"></span>'}${v}</button>`;
const topicRow=()=>F.area==='life'||F.area==='business'?`<div class="topics" role="group" aria-label="Topics">${tchip('all','All')}${(F.area==='life'?LIFE:BIZ).map(k=>tchip(k,TOPICS[k])).join('')}</div>`:'';
const feed=()=>hero()+`<section class="band"><div class="wrap">
<div class="bar"><h2>The feed</h2><label class="search">${I.sr}<input id="q" type="search" placeholder="Search ideas" value="${esc(F.q)}" aria-label="Search ideas"></label><label class="toggle"><input type="checkbox" id="hr" ${F.hideRead?'checked':''}>Hide read</label></div>
<div class="seg" role="group" aria-label="Area">${seg('all','Everything')}${seg('life','Life')}${seg('business','Business')}${seg('mine','My ideas')}</div>
${topicRow()}
<div class="grid" id="grid">${gridHtml()}</div>
</div></section>`;

/* ---------- Paths ---------- */
const pathTile=p=>{const d=pathDone(p),n=p.ids.length,st=pathState(p.id);
return`<a class="tile" href="#path-${p.id}"><span class="area ${p.area}">${p.area==='life'?'Life':'Business'} · ${n} days</span><b>${esc(p.title)}</b><span class="note">${esc(p.blurb)}</span>
<span class="pm"><i style="width:${d/n*100}%"></i></span><span class="note">${!st?'Not started':d>=n?'Completed':`Day ${d+1} of ${n}`}</span></a>`};
const paths=()=>`<section class="band"><div class="wrap sec">
<div><h2 class="h2">Guided paths</h2><p class="lede">Short courses with one idea and one action a day. Do a step each day, or go at your own pace.</p></div>
<div><h3 class="h3">For life</h3><div class="tiles">${P.filter(p=>p.area==='life').map(pathTile).join('')}</div></div>
<div><h3 class="h3">For business</h3><div class="tiles">${P.filter(p=>p.area==='business').map(pathTile).join('')}</div></div>
</div></section>`;
const pathView=id=>{const p=P.find(x=>x.id===id);if(!p)return paths();const st=pathState(id);const done=st?st.done:[];const next=p.ids.findIndex((_,i)=>!done.includes(i));
return`<section class="band"><div class="wrap sec">
<div><a class="back" href="#paths">All paths</a><h2 class="h2">${esc(p.title)}</h2><p class="lede">${esc(p.blurb)}</p>
<div class="pm big"><i style="width:${pathDone(p)/p.ids.length*100}%"></i></div>
<p class="note">${next<0?'Path complete. Well done.':`${pathDone(p)} of ${p.ids.length} done. Today: day ${next+1}.`} ${st?`<button class="link" data-reset-path="${p.id}">Restart path</button>`:''}</p></div>
<ol class="steps">${p.ids.map((cid,i)=>`<li class="${done.includes(i)?'done':''} ${i===next?'now':''}"><span class="num">${done.includes(i)?'✓':i+1}</span>${card(byId[cid],{step:i,stepDone:done.includes(i),tag:i===next?'Today':`Day ${i+1}`,big:i===next})}</li>`).join('')}</ol>
</div></section>`};

/* ---------- Help ---------- */
const help=sel=>{const s=SIT.find(x=>x.id===sel);const btn=x=>`<a class="sit${x.id===sel?' on':''}" href="#help-${x.id}">${esc(x.label)}</a>`;
return`<section class="band"><div class="wrap sec">
<div><h2 class="h2">I'm facing…</h2><p class="lede">Pick what is going on and get the five most useful ideas for it.</p></div>
<div><h3 class="h3">In life</h3><div class="sits">${SIT.filter(x=>x.area==='life').map(btn).join('')}</div></div>
<div><h3 class="h3">At work</h3><div class="sits">${SIT.filter(x=>x.area==='business').map(btn).join('')}</div></div>
${s?`<div id="sitres"><h3 class="h2" style="font-size:clamp(24px,3vw,30px)">${esc(s.label)}</h3><p class="lede">${esc(s.intro)}</p><div class="grid" style="margin-top:18px">${s.ids.map(id=>card(byId[id])).join('')}</div></div>`:''}
</div></section>`};

/* ---------- Saved ---------- */
const stash=()=>{const names=Object.keys(S.saved);
return`<section class="band"><div class="wrap sec">
<div class="bar" style="margin:0"><h2>Saved</h2><button class="btn ink" data-go="review">Review ${due().length} idea${due().length===1?'':'s'}</button></div>
<form class="newst" id="newst"><input id="stName" maxlength="40" placeholder="New stash name, e.g. Before 1:1s" aria-label="New stash name"><button class="btn ink">Create stash</button></form>
${names.length?names.map(n=>{const ids=S.saved[n].filter(id=>byId[id]);return`<div class="stash"><header><h3>${esc(n)} <small>${ids.length} idea${ids.length===1?'':'s'}</small></h3><span class="sp"></span><button class="link" data-del="${esc(n)}">Delete stash</button></header>
${ids.length?`<div class="grid">${ids.map(id=>card(byId[id],{remove:n})).join('')}</div>`:empty('Nothing here yet. Use Save on any idea.')}</div>`}).join(''):empty('No stashes yet. Create one above, or save an idea from the feed.')}
</div></section>`};

/* ---------- You ---------- */
const you=()=>{const rd=S.read.filter(id=>byId[id]);const pc=P.filter(p=>pathDone(p)>=p.ids.length).length;const today=S.journal.find(j=>j.d===TODAY);
const topicRow=k=>{const all=BASE.filter(c=>c.t===k).length,r=rd.filter(id=>byId[id].t===k&&!byId[id].mine).length;return`<div class="tr"><span>${TOPICS[k]}</span><span class="tb"><i class="t-${k}" style="width:${all?r/all*100:0}%"></i></span><span class="tn">${r}/${all}</span></div>`};
return`<section class="band"><div class="wrap sec">
<h2 class="h2">You</h2>
<div class="figs"><div><b>${streak()}</b><span>day streak</span></div><div><b>${S.days.length}</b><span>days with Margin</span></div><div><b>${rd.length}</b><span>ideas read</span></div><div><b>${pc}</b><span>paths completed</span></div><div><b>${S.journal.length}</b><span>journal entries</span></div></div>
<div class="two">
<div class="panel"><h3 class="h3">Today's reflection</h3><p class="prompt">${esc(today?today.p:prompt())}</p>
<form id="jform"><textarea id="jtext" maxlength="4000" placeholder="Write a few honest lines…" aria-label="Today's reflection">${esc(today?today.t:'')}</textarea>
<div class="row" style="margin-top:10px"><button class="btn ink">${today?'Update entry':'Save entry'}</button><span class="note" id="jmsg" role="status"></span></div></form>
<h3 class="h3" style="margin-top:28px">Journal</h3>
${S.journal.length?`<div class="jlist">${S.journal.slice().sort((a,b)=>b.d.localeCompare(a.d)).map(j=>`<article class="jent"><p class="note">${nice(j.d)}</p><p class="jp">${esc(j.p)}</p><p class="jt">${esc(j.t)}</p><button class="link" data-jdel="${esc(j.id)}">Delete</button></article>`).join('')}</div>`:'<p class="note">Your entries will appear here. Only you can see them, on this device.</p>'}
</div>
<div class="panel">${SYNC?`<h3 class="h3">Account</h3><p style="margin:0 0 12px">Signed in as <b>${esc(SYNC.name||SYNC.user)}</b> <span class="note">(${esc(SYNC.user)})</span>${SYNC.offline?'<br><span class="note">Offline. Changes will sync when you reconnect.</span>':''}</p>
<details class="pw"><summary>Change password</summary><form id="pwform"><label class="fld" for="pwc">Current password<input type="password" id="pwc" autocomplete="current-password" required></label><label class="fld" for="pwn">New password (8+ characters)<input type="password" id="pwn" autocomplete="new-password" minlength="8" required></label><button class="btn ink">Update password</button><span class="note" id="pwmsg" role="status"></span></form></details>
<form method="post" action="/logout" id="outform" style="margin:12px 0 28px"><button class="btn">Sign out</button></form>`:''}<h3 class="h3">Progress by topic</h3><p class="note" style="margin-bottom:10px">Life</p>${LIFE.map(topicRow).join('')}<p class="note" style="margin:16px 0 10px">Business</p>${BIZ.map(topicRow).join('')}
<h3 class="h3" style="margin-top:28px">Back up and restore</h3>
<p class="note" style="margin-bottom:12px">${SYNC?'Your saves, progress, journal and own ideas sync to your account. You can also keep a backup file.':'Your saves, progress, journal and own ideas live only on this device. Download a backup now and then, and restore it on a new phone.'}</p>
<div class="tools"><button class="btn ink" id="bk">Download backup</button><button class="btn" id="bkc">Copy backup text</button><label class="btn" style="display:inline-flex;align-items:center">Restore from file<input type="file" id="rs" accept=".json,application/json" hidden></label></div><p class="note" id="bkmsg" role="status" style="margin-top:8px"></p></div>
</div>
</div></section>`};

/* ---------- Review ---------- */
const startReview=()=>{const q=due().sort((a,b)=>(S.box[a]||0)-(S.box[b]||0));R={q,total:q.length,done:0,shown:false}};
const review=()=>{if(!R)startReview();
if(!R.total)return`<section class="band"><div class="rev"><h2 class="h2">Review</h2>${empty(savedIds().length?'Every saved idea is learned. Save more, or go again.':'Save a few ideas and they will show up here to recall.',`<div class="row" style="justify-content:center">${savedIds().length?'<button class="btn ink" id="again">Review all saved again</button>':''}<button class="btn ink" data-go="feed">Go to Today</button></div>`)}</div></section>`;
if(!R.q.length)return`<section class="band"><div class="rev"><h2 class="h2">Session done</h2>${empty(`You recalled ${R.total} idea${R.total===1?'':'s'}. Come back tomorrow to keep them fresh.`,'<button class="btn ink" data-go="feed">Back to Today</button>')}</div></section>`;
const c=byId[R.q[0]];if(!c){R.q.shift();return review()}const b=S.box[c.id]||0;
return`<section class="band"><div class="rev">
<div class="bar" style="margin:0"><h2>Review</h2><span class="note">${R.done} of ${R.total} done. Learned after 3 correct recalls (${b} so far).</span></div>
<div class="meter"><i style="width:${R.done/R.total*100}%"></i></div>
${card(c,{big:true,front:!R.shown,noActs:true})}
<div class="row">${R.shown?'<button class="btn" id="miss">Again later</button><button class="btn ink" id="hit">I remembered it</button>':'<button class="btn ink" id="reveal">Reveal</button>'}</div>
</div></section>`};

/* ---------- Briefing ---------- */
let B={data:null,err:'',loading:false};
try{B.data=JSON.parse(lsGet('margin-brief'))}catch(e){}
const when=iso=>new Date(iso).toLocaleString('en-GB',{weekday:'long',day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'});
const loadBrief=async id=>{B.loading=true;B.err='';try{const r=await fetch('/api/briefing'+(id?'?id='+encodeURIComponent(id):''),{cache:'no-store',credentials:'same-origin'});
if(r.status===401){location.href='/login';return}const j=await r.json();if(r.ok){B.data=j;if(!id)lsSet('margin-brief',JSON.stringify(j))}else B.err=j.error||'No briefing yet.'}catch(e){B.err=B.data?'You are offline. This is the last briefing you opened.':'You are offline and no briefing has been saved on this phone yet.'}
B.loading=false;if(route().v==='news')refresh()};
const news=()=>{const d=B.data;
const head=`<div class="bar" style="margin:0"><h2>World briefing</h2>${d&&d.list&&d.list.length>1?`<label class="note">Earlier <select id="bsel" class="bsel">${d.list.map(i=>`<option value="${esc(i)}"${i===d.id?' selected':''}>${esc(new Date(i.slice(0,10)+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}))} ${esc(i.slice(11,13)+':'+i.slice(13))}</option>`).join('')}</select></label>`:''}</div>`;
if(!d)return`<section class="band"><div class="wrap sec">${head}${empty(B.loading?'Loading today’s briefing…':(B.err||'No briefing yet. The first one arrives tomorrow morning.'),'')}</div></section>`;
return`<section class="band"><div class="wrap sec">${head}
<div><p class="note">${esc(when(d.generated))}${B.err?' · '+esc(B.err):''}</p>${d.summary?`<p class="blede">${esc(d.summary)}</p>`:''}</div>
<div class="news">${d.stories.map(s=>`<article class="nw"><p class="rg">${esc(s.region)}</p><h3>${esc(s.headline)}</h3><p>${esc(s.what)}</p>
<div class="uk"><b>What it means for the UK</b><p>${esc(s.uk)}</p></div>
<p class="src">Read more: ${s.sources.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener noreferrer" title="${esc(x.title)}">${esc(x.name)}</a>`).join(' · ')}</p></article>`).join('')}</div>
<p class="note">Written each morning by AI (${esc(d.model||'Gemini')}) from the headlines of ${esc((d.outlets||[]).join(', '))}. It can get things wrong, so open the sources before relying on a story.</p>
</div></section>`};

/* ---------- Routing ---------- */
const route=()=>{const h=location.hash.slice(1);
if(h.startsWith('path-'))return{v:'path',id:h.slice(5),nav:'paths'};
if(h.startsWith('help-'))return{v:'help',id:h.slice(5),nav:'help'};
if(['paths','help','stash','you','news'].includes(h))return{v:h,nav:h};
if(h==='review')return{v:'review',nav:'stash'};
return{v:'feed',nav:'feed'}};
const fab=document.getElementById('fab');
const render=()=>{const r=route();
app.innerHTML=r.v==='paths'?paths():r.v==='path'?pathView(r.id):r.v==='help'?help(r.id):r.v==='stash'?stash():r.v==='you'?you():r.v==='review'?review():r.v==='news'?news():feed();
fab.hidden=!['feed','stash'].includes(r.v);
document.querySelectorAll('#nav a').forEach(a=>a.dataset.v===r.nav?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
const n=document.getElementById('nSaved');n.textContent=due().length||'';};
const refresh=()=>{const y=scrollY;render();scrollTo(0,y)};

/* ---------- Dialogs ---------- */
const modal=document.getElementById('modal');
let lastFocus=null;
const show=html=>{lastFocus=document.activeElement;modal.innerHTML=`<div class="ov" id="ov"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dt">${html}</div></div>`;const f=modal.querySelector('input,textarea,select,button');f&&f.focus()};
const closeModal=()=>{modal.innerHTML='';refresh();lastFocus&&lastFocus.focus&&lastFocus.focus()};
const openSave=id=>{const c=byId[id];const names=Object.keys(S.saved);
show(`<h2 id="dt">Saved. Choose stashes</h2><p class="note">${esc(c.h)}</p>
${names.map(n=>`<label><input type="checkbox" data-st="${esc(n)}" ${S.saved[n].includes(id)?'checked':''}>${esc(n)}</label>`).join('')}
<form class="newst" id="dnew"><input id="dName" maxlength="40" placeholder="New stash" aria-label="New stash name"><button class="btn ink">Add</button></form>
<button class="btn ink" id="done">Done</button>`);modal.dataset.id=id};
const openEdit=id=>{const c=id?byId[id]:{t:'mine',h:'',b:'',a:'',s:''};
const opts=Object.entries(TOPICS).map(([k,v])=>`<option value="${k}" ${c.t===k?'selected':''}>${k==='mine'?'No topic':v}</option>`).join('');
show(`<h2 id="dt">${id?'Edit your idea':'Add an idea'}</h2>
<form id="ideaForm" class="sec" style="gap:12px">
<label class="fld" for="fH">Idea in a line<input type="text" id="fH" maxlength="160" value="${esc(c.h)}" placeholder="e.g. Ask what success looks like before starting"></label>
<label class="fld" for="fB">What it means<textarea id="fB" maxlength="800" placeholder="A few sentences in your own words">${esc(c.b)}</textarea></label>
<label class="fld" for="fA">Try this (optional)<textarea id="fA" maxlength="400" placeholder="How you will use it">${esc(c.a)}</textarea></label>
<label class="fld" for="fS">Source (optional)<input type="text" id="fS" maxlength="160" value="${esc(c.s)}" placeholder="Book, podcast, person"></label>
<label class="fld" for="fT">Topic<select id="fT">${opts}</select></label>
<p class="err" id="fErr" role="alert"></p>
<div class="row"><button class="btn ink" type="submit">${id?'Save changes':'Add idea'}</button><button class="btn" type="button" id="done">Cancel</button>${id?'<button class="link" type="button" id="delIdea">Delete idea</button>':''}</div>
</form>`);modal.dataset.id=id||''};
modal.addEventListener('change',e=>{const n=e.target.dataset.st;if(n==null)return;const id=modal.dataset.id;const a=S.saved[n];
if(e.target.checked){if(!a.includes(id))a.push(id)}else S.saved[n]=a.filter(x=>x!==id);persist()});
modal.addEventListener('submit',e=>{e.preventDefault();
if(e.target.id==='dnew'){const v=document.getElementById('dName').value.trim();if(!v)return;if(!S.saved[v])S.saved[v]=[];if(!S.saved[v].includes(modal.dataset.id))S.saved[v].push(modal.dataset.id);persist();openSave(modal.dataset.id);return}
if(e.target.id==='ideaForm'){const g=k=>document.getElementById(k).value.trim();const h=g('fH'),b=g('fB');
if(!h||!b){document.getElementById('fErr').textContent='Add the idea and what it means.';return}
const rec={t:document.getElementById('fT').value,h,b,a:g('fA'),s:g('fS')};const id=modal.dataset.id;
if(id){Object.assign(S.mine.find(m=>m.id===id),rec)}else{S.mine.unshift({id:'u'+Date.now().toString(36),...rec,at:TODAY})}
persist();rebuild();modal.innerHTML='';if(!id){F.area='mine';F.topic='all';F.limit=24;if(route().v!=='feed'){location.hash='feed';return}}refresh()}});
modal.addEventListener('click',e=>{const t=e.target;
if(t.id==='ov'||t.id==='done'){closeModal();return}
if(t.id==='delIdea'){if(!t.dataset.sure){t.dataset.sure='1';t.textContent='Tap again to delete';return}
const id=modal.dataset.id;S.mine=S.mine.filter(m=>m.id!==id);for(const n in S.saved)S.saved[n]=S.saved[n].filter(x=>x!==id);S.read=S.read.filter(x=>x!==id);delete S.box[id];persist();rebuild();closeModal()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal.innerHTML)closeModal()});
fab.addEventListener('click',()=>openEdit(null));

/* ---------- Actions ---------- */
const backupText=()=>JSON.stringify({app:'margin',version:2,exported:TODAY,data:S},null,1);
const msg=(id,t)=>{const m=document.getElementById(id);if(m)m.textContent=t};
app.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
if(t.dataset.save){const id=t.dataset.save;if(!isSaved(id)){if(!S.saved['Saved'])S.saved['Saved']=[];S.saved['Saved'].push(id);persist()}openSave(id);return}
if(t.dataset.edit){openEdit(t.dataset.edit);return}
if(t.dataset.add){openEdit(null);return}
if(t.dataset.read){const id=t.dataset.read;S.read=isRead(id)?S.read.filter(x=>x!==id):[...S.read,id];persist();refresh();return}
if(t.dataset.step!=null){const r=route();const p=P.find(x=>x.id===r.id);if(!p)return;const i=+t.dataset.step;const st=S.paths[p.id]||(S.paths[p.id]={started:TODAY,done:[]});
if(st.done.includes(i))st.done=st.done.filter(x=>x!==i);else{st.done.push(i);markRead(p.ids[i])}st.last=TODAY;persist();refresh();return}
if(t.dataset.resetPath){if(!t.dataset.sure){t.dataset.sure='1';t.textContent='Tap again to restart';return}delete S.paths[t.dataset.resetPath];persist();refresh();return}
if(t.dataset.area){F.area=t.dataset.area;F.topic='all';F.limit=24;refresh();return}
if(t.dataset.topic){F.topic=t.dataset.topic;F.limit=24;refresh();return}
if(t.dataset.go){location.hash=t.dataset.go;return}
if(t.dataset.rm!=null&&t.dataset.st!=null){const n=t.dataset.st;S.saved[n]=S.saved[n].filter(x=>x!==t.dataset.rm);persist();refresh();return}
if(t.dataset.del){const n=t.dataset.del;if(t.dataset.sure){delete S.saved[n];persist();refresh()}else{t.dataset.sure='1';t.textContent='Tap again to delete'}return}
if(t.dataset.jdel){if(!t.dataset.sure){t.dataset.sure='1';t.textContent='Tap again to delete';return}S.journal=S.journal.filter(j=>j.id!==t.dataset.jdel);persist();refresh();return}
if(t.id==='next'){const el=document.querySelector('#pile .card');const go=()=>{S.heroOff=(S.heroOff||0)+1;persist();refresh()};
if(el&&!matchMedia('(prefers-reduced-motion: reduce)').matches){el.classList.add('out');setTimeout(go,330)}else go();return}
if(t.id==='more'){F.limit+=24;document.getElementById('grid').innerHTML=gridHtml();return}
if(t.id==='clr'){F.area='all';F.topic='all';F.q='';F.hideRead=false;F.limit=24;render();return}
if(t.id==='reveal'){R.shown=true;markRead(R.q[0]);persist();render();return}
if(t.id==='hit'){const id=R.q.shift();S.box[id]=(S.box[id]||0)+1;R.done++;R.shown=false;persist();render();return}
if(t.id==='miss'){const id=R.q.shift();S.box[id]=0;R.q.push(id);R.shown=false;persist();render();return}
if(t.id==='again'){savedIds().forEach(id=>S.box[id]=0);persist();R=null;render();return}
if(t.id==='bk'){try{const u=URL.createObjectURL(new Blob([backupText()],{type:'application/json'}));const a=document.createElement('a');a.href=u;a.download='margin-backup-'+TODAY+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);msg('bkmsg','Backup downloaded.')}catch(err){msg('bkmsg','Download is not available here. Use Copy backup text.')}return}
if(t.id==='bkc'){navigator.clipboard.writeText(backupText()).then(()=>msg('bkmsg','Backup copied. Paste it into a note or email to yourself.'),()=>msg('bkmsg','Copy was blocked by the browser.'));return}});
app.addEventListener('input',e=>{if(e.target.id==='q'){F.q=e.target.value;F.limit=24;document.getElementById('grid').innerHTML=gridHtml()}});
app.addEventListener('change',e=>{if(e.target.id==='bsel'){loadBrief(e.target.value===(B.data.list||[])[0]?'':e.target.value);return}if(e.target.id==='hr'){F.hideRead=e.target.checked;F.limit=24;refresh();return}
if(e.target.id==='rs'){const f=e.target.files[0];if(!f)return;f.text().then(txt=>{const j=JSON.parse(txt);const d=j&&j.data;
if(!d||typeof d.saved!=='object'||!Array.isArray(d.read))throw new Error('bad');S=d;norm();persist();rebuild();R=null;render();msg('bkmsg','Backup restored.')}).catch(()=>msg('bkmsg','That file is not a Margin backup.'))}});
app.addEventListener('submit',e=>{if(e.target.id==='outform'){lsSet(KEY,null);lsSet(KEY+':sync',null);lsSet(KEY+':dirty',null);lsSet('margin-user',null);return}e.preventDefault();
if(e.target.id==='newst'){const v=document.getElementById('stName').value.trim();if(v&&!S.saved[v]){S.saved[v]=[];persist();render()}return}
if(e.target.id==='pwform'){const c=document.getElementById('pwc').value,n=document.getElementById('pwn').value;
fetch('/api/password',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({current:c,next:n})}).then(async r=>{const j=await r.json().catch(()=>({}));msg('pwmsg',r.ok?'Password updated.':(j.error||'Could not update password.'));if(r.ok)e.target.reset()}).catch(()=>msg('pwmsg','You need to be online to change your password.'));return}
if(e.target.id==='jform'){const txt=document.getElementById('jtext').value.trim();if(!txt){msg('jmsg','Write something first.');return}
const ex=S.journal.find(j=>j.d===TODAY);if(ex){ex.t=txt}else S.journal.push({id:'j'+Date.now().toString(36),d:TODAY,p:prompt(),t:txt});persist();refresh();msg('jmsg','Saved.')}});
addEventListener('hashchange',()=>{const r=route();if(r.v==='review')R=null;if(r.v==='news'&&SYNC&&!B.loading)loadBrief();render();if(r.v==='help'&&r.id){const el=document.getElementById('sitres');el&&el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}else scrollTo(0,0)});
const boot=async()=>{
let me=null;
if(location.protocol!=='file:'){try{const r=await fetch('/api/me',{cache:'no-store',credentials:'same-origin'});
if(r.status===401){location.replace('/login');return}
if(r.ok&&(r.headers.get('content-type')||'').includes('json'))me=await r.json()}catch(e){const u=lsGet('margin-user');if(u)me={user:u,offline:true}}}
if(me){SYNC=me;KEY='margin-v1:'+me.user;lsSet('margin-user',me.user);
let local=null;try{local=JSON.parse(lsGet(KEY))}catch(e){}lastSync=lsGet(KEY+':sync');const localDirty=lsGet(KEY+':dirty')==='1';
let srv=null;if(!me.offline){try{const r=await fetch('/api/state',{cache:'no-store',credentials:'same-origin'});if(r.ok)srv=await r.json()}catch(e){}}
if(local&&(localDirty||!(srv&&srv.state)))S=local;else if(srv&&srv.state){S=srv.state;lastSync=srv.updatedAt}else S=fresh();
norm();rebuild();lsSet(KEY,JSON.stringify(S));if(!srv||!srv.state||localDirty)queuePush();
const nl=document.querySelector('#nav a[data-v=news]');if(nl)nl.hidden=false;if(route().v==='news')loadBrief()}
render();
};
addEventListener('online',()=>{if(SYNC&&SYNC.offline){location.reload()}else push()});
document.addEventListener('visibilitychange',async()=>{if(!SYNC||SYNC.offline)return;
if(document.visibilityState==='hidden'){push();return}
if(dirty){push();return}
if(modal.innerHTML||(document.activeElement&&['jtext','fH','fB','pwc','pwn'].includes(document.activeElement.id)))return;
try{const r=await fetch('/api/state',{cache:'no-store',credentials:'same-origin'});if(r.status===401){location.href='/login';return}const j=await r.json();
if(j.state&&j.updatedAt&&j.updatedAt!==lastSync){S=j.state;norm();lastSync=j.updatedAt;lsSet(KEY+':sync',lastSync);lsSet(KEY,JSON.stringify(S));rebuild();R=null;refresh()}}catch(e){}});
boot();
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
}
