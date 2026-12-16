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
const fresh=()=>({saved:{'Saved':[]},read:[],days:[],box:{},mine:[],heroOff:0,paths:{},journal:[],books:{},reading:{}});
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
const baseById=Object.fromEntries(BASE.map(c=>[c.id,c]));
const BOOKCARDS=[];
const BK=BOOKS.map(b=>({...b,ids:b.ideas.map((x,i)=>{if(typeof x==='string')return baseById[x]?x:null;const id='b-'+b.id+'-'+(i+1);BOOKCARDS.push({id,t:'book',bk:b.id,h:x[0],b:x[1],a:x[2],s:`${b.title} by ${b.author} (${b.year}). Margin's summary in its own words, not a quote.`});return id}).filter(Boolean)}));
const bookOf=Object.fromEntries(BK.map(b=>[b.id,b]));
let CARDS=[],byId={};
const rebuild=()=>{CARDS=[...S.mine.map(m=>({...m,mine:true})),...BASE];byId=Object.fromEntries([...CARDS,...BOOKCARDS].map(c=>[c.id,c]))};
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
const bookRead=b=>b.ids.filter(isRead).length;
const bookAt=b=>{const st=S.books[b.id];const i=st?st.at:b.ids.findIndex(id=>!isRead(id));return Math.min(Math.max(i<0?0:i,0),b.ids.length-1)};
const activeBook=()=>BK.filter(b=>S.books[b.id]&&bookRead(b)<b.ids.length).sort((a,b)=>(S.books[b.id].last||'').localeCompare(S.books[a.id].last||''))[0];
const lastRead=()=>{const e=Object.entries(S.reading||{}).filter(([id])=>bookOf[id]&&bookOf[id].full).sort((a,b)=>(b[1].last||'').localeCompare(a[1].last||''))[0];if(!e)return null;const b=bookOf[e[0]],t=TX[b.id];return{b,where:t&&t.chapters&&t.chapters[e[1].ch]?t.chapters[e[1].ch].t:`Chapter ${e[1].ch+1}`}};
const prompt=()=>PROMPTS[((daysSince%PROMPTS.length)+PROMPTS.length)%PROMPTS.length];
const I={bm:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',bmf:'<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M6 3h12v18l-6-4-6 4z"/></svg>',ck:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M4 12l5 5L20 6"/></svg>',sr:'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>'};
const card=(c,o={})=>{const id=esc(c.id);return`<article class="card t-${c.mine?'mine':c.t}${c.t==='quotes'?' q':''}${c.t==='classics'?' q x':''}${o.big?' big':''}" data-id="${id}">
<div class="tab"><span><span class="dot"></span>${c.mine?'My idea'+(c.t!=='mine'&&TOPICS[c.t]?' · '+TOPICS[c.t]:''):c.bk?'Book idea · '+esc(bookOf[c.bk].title):TOPICS[c.t]}</span>${o.tag?`<span>${o.tag}</span>`:isRead(c.id)?'<span>Read</span>':''}</div>
<h3>${esc(c.h)}</h3>
${o.front?'<p class="hidden">Recall the idea and how you would use it, then reveal.</p>':`${c.b?`<p>${esc(c.b)}</p>`:''}${c.l?`<p class="try"><span class="hand">The point</span><b class="pt">${esc(c.l)}</b></p>`:''}${c.a?`<p class="try"><span class="hand">Try this</span><mark>${esc(c.a)}</mark></p>`:''}${c.s?`<p class="src">${esc(c.s)}</p>`:''}`}
${o.noActs?'':`<div class="acts">${o.step!=null?`<button data-step="${o.step}" aria-pressed="${!!o.stepDone}">${I.ck}${o.stepDone?'Done':'Mark done'}</button>`:''}<button data-save="${id}" aria-pressed="${isSaved(c.id)}">${isSaved(c.id)?I.bmf+'Saved':I.bm+'Save'}</button>${o.step==null?`<button data-read="${id}" aria-pressed="${isRead(c.id)}">${I.ck}${isRead(c.id)?'Read':'Mark read'}</button>`:''}${o.remove!=null?`<span class="sp"></span><button data-rm="${id}" data-st="${esc(o.remove)}">Remove</button>`:c.mine?`<span class="sp"></span><button data-edit="${id}">Edit</button>`:''}</div>`}
</article>`};
const app=document.getElementById('app');
const empty=(msg,btn)=>`<div class="empty"><p>${msg}</p>${btn||''}</div>`;

/* ---------- Install ---------- */
let BIP=null;
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const isPhone=isIOS||/Android/.test(navigator.userAgent);
const canInstall=()=>!standalone()&&!!(BIP||isPhone);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();BIP=e;if(['feed','you'].includes(route().v))refresh()});
addEventListener('appinstalled',()=>{BIP=null;lsSet('margin-install-off','1');refresh()});
const SHARE='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4"/><path d="M5 11v9h14v-9"/></svg>';
const ADDH='<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M12 8v8M8 12h8"/></svg>';
const installBar=()=>canInstall()&&!lsGet('margin-install-off')?`<div class="inst" role="region" aria-label="Install Margin"><div class="wrap"><p><b>Get Margin on your home screen</b><span>It opens like an app and works offline.</span></p><button class="btn fill" data-install="1">Install</button><button class="x" data-install-off="1" aria-label="Not now">×</button></div></div>`:'';
const installHelp=()=>{const ios=isIOS,other=/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
show(`<h2 id="dt">Install Margin</h2>${ios?`<ol class="isteps"><li>Tap the <b>Share</b> button ${SHARE} ${other?'next to the address bar':'at the bottom of Safari'}.</li><li>Scroll down and tap <b>Add to Home Screen</b> ${ADDH}.</li><li>Tap <b>Add</b>. Margin appears on your home screen.</li></ol>`:`<ol class="isteps"><li>Open your browser's menu (<b>⋮</b> in Chrome).</li><li>Tap <b>Install app</b> or <b>Add to Home screen</b>.</li><li>Confirm. Margin appears on your home screen.</li></ol>`}
<p class="note">Your saved ideas stay on this phone, so it works offline too.</p><button class="btn ink" id="done">Got it</button>`)};
const installNow=()=>{if(BIP){BIP.prompt();BIP.userChoice.then(c=>{if(c.outcome==='accepted')lsSet('margin-install-off','1');BIP=null;refresh()}).catch(()=>{})}else installHelp()};

/* ---------- Today ---------- */
const hero=()=>{const h=heroCard();const rd=S.read.filter(id=>byId[id]).length,days=S.days;const ap=activePath(),ab=activeBook(),lr=lastRead();
const wk=[...Array(7)].map((_,k)=>{const d=new Date();d.setDate(d.getDate()-6+k);const key=dkey(d);return`<div><i class="${days.includes(key)?'on':''} ${key===TODAY?'now':''}"></i>${d.toLocaleDateString(undefined,{weekday:'short'})}</div>`}).join('');
return`<section class="hero band"><div class="wrap">
<div><p class="today">Today's idea</p><div class="pile" id="pile">${card(h,{big:true})}</div></div>
<div class="week">
<div class="streak"><b>${streak()}</b><span>day${streak()===1?'':'s'} in a row</span></div>
<div class="days">${wk}</div>
<div><p class="stat"><b>${rd}</b> of ${CARDS.length} ideas read</p><div class="meter" style="margin-top:8px"><i style="width:${Math.min(100,rd/CARDS.length*100)}%"></i></div></div>
${ap?`<a class="cont" href="#path-${ap.id}"><span>Continue your path</span><b>${esc(ap.title)}</b><span>Day ${pathDone(ap)+1} of ${ap.ids.length}</span></a>`:lr?`<a class="cont" href="#read/${lr.b.id}"><span>Continue reading</span><b>${esc(lr.b.title)}</b><span>${esc(lr.where)}</span></a>`:ab?`<a class="cont" href="#book-${ab.id}"><span>Continue reading</span><b>${esc(ab.title)}</b><span>Idea ${bookAt(ab)+1} of ${ab.ids.length}</span></a>`:`<a class="cont" href="#paths"><span>Start a guided path</span><b>${P.length} short courses for life and work</b></a>`}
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
const feed=()=>installBar()+hero()+`<section class="band"><div class="wrap">
<div class="bar"><h2>The feed</h2><label class="search">${I.sr}<input id="q" type="search" placeholder="Search ideas" value="${esc(F.q)}" aria-label="Search ideas"></label><label class="toggle"><input type="checkbox" id="hr" ${F.hideRead?'checked':''}>Hide read</label></div>
<div class="seg" role="group" aria-label="Area">${seg('all','Everything')}${seg('life','Life')}${seg('business','Business')}${seg('mine','My ideas')}</div>
${topicRow()}
<div class="grid" id="grid">${gridHtml()}</div>
</div></section>`;

/* ---------- Paths ---------- */
const pathTile=p=>{const d=pathDone(p),n=p.ids.length,st=pathState(p.id);
return`<a class="tile" href="#path-${p.id}"><span class="area ${p.area}">${p.area==='life'?'Life':'Business'} · ${n} days</span><b>${esc(p.title)}</b><span class="note">${esc(p.blurb)}</span>
<span class="pm"><i style="width:${d/n*100}%"></i></span><span class="note">${!st?'Not started':d>=n?'Completed':`Day ${d+1} of ${n}`}</span></a>`};
const learnSeg=v=>`<div class="seg learn" role="group" aria-label="Learn"><button data-go="paths" aria-pressed="${v==='paths'}">Paths</button><button data-go="library" aria-pressed="${v==='library'}">Library</button></div>`;
const paths=()=>`<section class="band"><div class="wrap sec">
<div>${learnSeg('paths')}<h2 class="h2">Guided paths</h2><p class="lede">Short courses with one idea and one action a day. Do a step each day, or go at your own pace.</p></div>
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

/* ---------- Library ---------- */
const cover=b=>`<span class="cover" style="--bc:${b.col}" aria-hidden="true"><span class="ct">${esc(b.title)}</span><span class="ca">${esc(b.author)}</span></span>`;
const bookTile=b=>{const r=bookRead(b),n=b.ids.length;
return`<a class="book" href="#book-${b.id}">${cover(b)}<span class="bt">${esc(b.title)}</span><span class="note">${esc(b.author)} · ${b.full?'full book + ':''}${n} ideas</span><span class="pm"><i style="width:${r/n*100}%"></i></span><span class="note">${r>=n?'Finished':r?`${r} of ${n} read`:'Not started'}</span></a>`};
const shelf=(kind,area)=>BK.filter(b=>b.kind===kind&&(!area||b.area===area)).map(bookTile).join('');
const library=()=>{const ab=activeBook();
return`<section class="band"><div class="wrap sec">
<div>${learnSeg('library')}<h2 class="h2">Library</h2><p class="lede">Books, one key idea at a time. Save any idea to a stash and it joins your review.</p></div>
${ab?`<a class="cont dark" href="#book-${ab.id}"><span>Continue reading</span><b>${esc(ab.title)}</b><span>Idea ${bookAt(ab)+1} of ${ab.ids.length}</span></a>`:''}
<div><h3 class="h3">Classics, in their own words</h3><p class="note shelfnote">Exact passages from public-domain books, checked against the original texts.</p><div class="shelf">${shelf('classic')}</div></div>
<div><h3 class="h3">Modern books: key ideas for life</h3><p class="note shelfnote">The main ideas of popular books, summarised in Margin's own words. Not quotes: read the book for the author's full argument.</p><div class="shelf">${shelf('summary','life')}</div></div>
<div><h3 class="h3">Modern books: key ideas for business</h3><div class="shelf">${shelf('summary','business')}</div></div>
</div></section>`};
const SHOPS=[['Open Library','Borrow free','https://openlibrary.org/search?q='],['WorldCat','Find in a library','https://search.worldcat.org/search?q='],['Amazon UK','Buy','https://www.amazon.co.uk/s?i=stripbooks&k='],['Audible UK','Audiobook','https://www.audible.co.uk/search?keywords=']];
const getBook=b=>{const q=encodeURIComponent(b.title+' '+b.author.replace(/ & /g,' '));
return`<div class="getbook" id="getbook"><h3 class="h3">Read the book</h3><p class="note">These are Margin's notes on the key ideas. The book has the full argument, stories and evidence. Your local library may also lend the ebook or audiobook free through the Libby app.</p>
<div class="shops">${SHOPS.map(([n,w,u])=>`<a class="shop" href="${u}${q}" target="_blank" rel="noopener noreferrer"><b>${w}</b><span>${n}</span></a>`).join('')}</div></div>`};
const bookView=id=>{const b=bookOf[id];if(!b)return library();const n=b.ids.length,i=bookAt(b),r=bookRead(b),c=byId[b.ids[i]];
return`<section class="band"><div class="wrap sec">
<div class="bhead">${cover(b)}<div><a class="back" href="#library">Library</a><p class="kind">${b.kind==='classic'?'Classic · the author\'s own words':'Key ideas · in Margin\'s words'}</p><h2 class="h2">${esc(b.title)}</h2><p class="lede">${esc(b.author)}, ${esc(b.year)}</p><p class="lede">${esc(b.why)}</p>
<div class="row" style="margin-top:16px">${b.full?`<a class="btn fill" href="#read/${b.id}">${S.reading[b.id]?'Continue reading the book':'Read the full book'}</a>`:`<button class="btn fill" data-getbook="1">Read the book</button>`}</div>
<div class="pm big"><i style="width:${r/n*100}%"></i></div><p class="note">${r>=n?'Finished. Well done.':`${r} of ${n} key ideas read.`} ${i>0?`<button class="link" data-reset-book="${b.id}">Back to the first idea</button>`:''}</p></div></div>
<div class="reader">${card(c,{big:true,tag:`Idea ${i+1} of ${n}`})}
<div class="row"><button class="btn" data-bmove="-1" ${i===0?'disabled':''}>Previous</button><button class="btn ink" data-bmove="1">${i<n-1?'Next idea':b.ids.some((x,k)=>k!==i&&!isRead(x))?'Next unread idea':r>=n?'Back to the library':'Finish book'}</button></div></div>
${b.kind==='summary'?getBook(b):''}
<div><h3 class="h3">All ideas</h3><ol class="toc">${b.ids.map((cid,k)=>`<li${k===i?' class="on"':''}><button data-bat="${k}" ${k===i?'aria-current="true"':''}><span class="num">${isRead(cid)?'✓':k+1}</span>${esc(byId[cid].h)}</button></li>`).join('')}</ol></div>
</div></section>`};

/* ---------- Reader ---------- */
const TX={},TXERR={};
const loadText=id=>{if(TX[id]==='loading')return;TX[id]='loading';delete TXERR[id];
fetch('texts/'+id+'.json',{credentials:'same-origin'}).then(r=>{if(r.status===401){location.href='/login';throw 0}if(!r.ok)throw new Error(r.status);return r.json()}).then(d=>{TX[id]=d}).catch(e=>{delete TX[id];TXERR[id]=navigator.onLine===false?'You are offline. Books you have opened before can be read offline.':'This book could not be opened. Try again in a moment.'}).then(()=>{const r=route();if(r.v==='read'&&r.id===id)openChapter(r)})};
let RS={id:null,ch:-1,t:0};
const fsize=()=>+(lsGet('margin-fs')||0);
const para=x=>typeof x==='string'?`<p>${esc(x)}</p>`:x.h?`<h3>${esc(x.h)}</h3>`:x.pre?`<pre>${esc(x.pre)}</pre>`:'';
const reader=r=>{const b=bookOf[r.id];if(!b||!b.full)return library();const t=TX[b.id];
const head=`<a class="back" href="#book-${b.id}">${esc(b.title)}</a>`;
if(!t||t==='loading'){if(!t&&!TXERR[b.id])loadText(b.id);return`<section class="band"><div class="wrap rd">${head}${empty(TXERR[b.id]?esc(TXERR[b.id]):'Opening the book…',TXERR[b.id]?`<button class="btn ink" data-retry="${b.id}">Try again</button>`:'')}</div></section>`}
const st=S.reading[b.id];const i=r.ch!=null?Math.min(r.ch,t.chapters.length-1):st?Math.min(st.ch,t.chapters.length-1):0;const c=t.chapters[i],n=t.chapters.length;
return`<section class="band"><div class="wrap rd" style="--fs:${fsize()}">
<div class="rbar">${head}<span class="sp"></span><button class="btn sm" data-fs="-1" aria-label="Smaller text">A−</button><button class="btn sm" data-fs="1" aria-label="Larger text">A+</button></div>
<label class="note rsel">Chapter <select id="chsel" class="bsel">${t.chapters.map((x,k)=>`<option value="${k}"${k===i?' selected':''}>${n>1?(k+1)+'. ':''}${esc(x.t)}</option>`).join('')}</select></label>
<article class="prose" data-book="${b.id}" data-ch="${i}"><p class="kind">${esc(b.author)} · ${esc(b.title)}</p><h2>${esc(c.t)}</h2>${c.p.map(para).join('')}</article>
<div class="row rnav"><button class="btn" data-ch="${i-1}" ${i===0?'disabled':''}>Previous</button><span class="note">${i+1} of ${n}</span><button class="btn ink" data-ch="${i+1}" ${i>=n-1?'disabled':''}>Next</button></div>
<p class="note">${esc(t.edition)}. Public-domain text. Select any passage to save it.</p>
</div></section>`};
const openChapter=r=>{render();const t=TX[r.id];if(!t||t==='loading')return;const st=S.reading[r.id];const i=+document.querySelector('.prose').dataset.ch;
RS={id:r.id,ch:i,t:0};const ps=document.querySelectorAll('.prose>*');
if(st&&st.ch===i&&st.p>0&&ps[st.p]){ps[st.p].scrollIntoView({block:'start'});scrollBy(0,-12)}else scrollTo(0,0);
S.reading[r.id]={ch:i,p:st&&st.ch===i?st.p||0:0,last:TODAY};persist()};
const trackRead=()=>{const pr=document.querySelector('.prose');if(!pr||!RS.id)return;const now=Date.now();if(now-RS.t<1500)return;RS.t=now;
const ps=pr.children;let k=0;for(let j=0;j<ps.length;j++){if(ps[j].getBoundingClientRect().bottom>70){k=j;break}}
const st=S.reading[RS.id];if(!st||st.p!==k||st.ch!==RS.ch){S.reading[RS.id]={ch:RS.ch,p:k,last:TODAY};lsSet(KEY,JSON.stringify(S));if(SYNC)queuePush()}};
addEventListener('scroll',()=>{if(RS.id&&route().v==='read'){clearTimeout(RS.to);RS.to=setTimeout(()=>{RS.t=0;trackRead()},400);trackRead()}},{passive:true});
const selBtn=document.createElement('button');selBtn.className='selsave';selBtn.type='button';selBtn.hidden=true;selBtn.textContent='Save passage';document.body.appendChild(selBtn);
let selText='',selCh=null;
document.addEventListener('selectionchange',()=>{const s=getSelection();const pr=document.querySelector('.prose');
const ok=pr&&s&&!s.isCollapsed&&pr.contains(s.anchorNode)&&pr.contains(s.focusNode);const txt=ok?s.toString().replace(/\s+/g,' ').trim():'';
if(txt.length>=12){selText=txt.slice(0,1500);selCh=+pr.dataset.ch;selBtn.hidden=false}else if(!modal.innerHTML)selBtn.hidden=true});
selBtn.addEventListener('mousedown',e=>e.preventDefault());
selBtn.addEventListener('click',()=>{const r=route();const b=bookOf[r.id],t=TX[r.id];if(!b||!t||!selText)return;selBtn.hidden=true;
show(`<h2 id="dt">Save passage</h2><blockquote class="pq">${esc(selText)}</blockquote><p class="note">${esc(b.author)}, ${esc(b.title)}: ${esc(t.chapters[selCh].t)}</p>
<form id="psForm" class="sec" style="gap:12px"><label class="fld" for="psNote">Your note (optional)<textarea id="psNote" maxlength="800" placeholder="Why this matters to you"></textarea></label>
<div class="row"><button class="btn ink" type="submit">Save to my ideas</button><button class="btn" type="button" id="done">Cancel</button></div></form>`);
modal.dataset.id='';modal.dataset.ps=JSON.stringify({text:selText,s:`${b.author}, ${b.title}, ${t.chapters[selCh].t}. ${t.edition}.`})});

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
<div class="figs"><div><b>${streak()}</b><span>day streak</span></div><div><b>${S.days.length}</b><span>days with Margin</span></div><div><b>${rd.length}</b><span>ideas read</span></div><div><b>${pc}</b><span>paths completed</span></div><div><b>${BK.filter(b=>bookRead(b)>=b.ids.length).length}</b><span>books finished</span></div><div><b>${S.journal.length}</b><span>journal entries</span></div></div>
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
${standalone()?'':`<h3 class="h3" style="margin-top:28px">Install on your phone</h3><p class="note" style="margin-bottom:12px">Add Margin to your home screen so it opens like an app.</p><div class="tools"><button class="btn ink" data-install="1">Install Margin</button></div>`}<h3 class="h3" style="margin-top:28px">Back up and restore</h3>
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
if(h.startsWith('book-'))return{v:'book',id:h.slice(5),nav:'paths'};
if(h.startsWith('read/')){const [,id,c]=h.split('/');return{v:'read',id,ch:c==null?null:Math.max(0,(parseInt(c,10)||1)-1),nav:'paths'}}
if(h==='library')return{v:'library',nav:'paths'};
if(h==='learn')return{v:lsGet('margin-learn')==='library'?'library':'paths',nav:'paths'};
if(['paths','help','stash','you','news'].includes(h))return{v:h,nav:h};
if(h==='review')return{v:'review',nav:'stash'};
return{v:'feed',nav:'feed'}};
const fab=document.getElementById('fab');
const render=()=>{const r=route();
if(r.v==='paths'||r.v==='library')lsSet('margin-learn',r.v);
app.innerHTML=r.v==='read'?reader(r):r.v==='library'?library():r.v==='book'?bookView(r.id):r.v==='paths'?paths():r.v==='path'?pathView(r.id):r.v==='help'?help(r.id):r.v==='stash'?stash():r.v==='you'?you():r.v==='review'?review():r.v==='news'?news():feed();
fab.hidden=!['feed','stash'].includes(r.v);document.body.classList.toggle('reading',r.v==='read');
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
if(e.target.id==='psForm'){const ps=JSON.parse(modal.dataset.ps||'null');if(!ps)return;const id='u'+Date.now().toString(36);
S.mine.unshift({id,t:'classics',h:ps.text,b:document.getElementById('psNote').value.trim(),a:'',s:ps.s,at:TODAY});(S.saved['Saved']||(S.saved['Saved']=[])).push(id);persist();rebuild();
getSelection().removeAllRanges();openSave(id);return}
if(e.target.id==='ideaForm'){const g=k=>document.getElementById(k).value.trim();const h=g('fH'),b=g('fB');
if(!h||(!b&&!(modal.dataset.id&&byId[modal.dataset.id]&&byId[modal.dataset.id].t==='classics'))){document.getElementById('fErr').textContent='Add the idea and what it means.';return}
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
if(t.dataset.ch!=null&&route().v==='read'){location.hash='read/'+route().id+'/'+(+t.dataset.ch+1);return}
if(t.dataset.fs){lsSet('margin-fs',String(Math.max(-2,Math.min(4,fsize()+ +t.dataset.fs))));const rd=document.querySelector('.rd');rd&&rd.style.setProperty('--fs',fsize());return}
if(t.dataset.install){installNow();return}
if(t.dataset.installOff){lsSet('margin-install-off','1');refresh();return}
if(t.dataset.getbook){const g=document.getElementById('getbook');g&&g.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});return}
if(t.dataset.retry){delete TXERR[t.dataset.retry];render();return}
if(t.dataset.bmove||t.dataset.bat!=null){const b=bookOf[route().id];if(!b)return;const i=bookAt(b),n=b.ids.length;
let j;if(t.dataset.bat!=null)j=+t.dataset.bat;else{const d=+t.dataset.bmove;if(d>0)markRead(b.ids[i]);if(d>0&&i>=n-1){const u=b.ids.findIndex(x=>!isRead(x));if(u<0){S.books[b.id]={at:i,last:TODAY};persist();location.hash='library';return}j=u}else j=Math.min(Math.max(i+d,0),n-1)}
S.books[b.id]={at:j,last:TODAY};persist();render();const el=document.querySelector('.reader');if(el&&(t.dataset.bat!=null||el.getBoundingClientRect().top<0))el.scrollIntoView({block:'start'});return}
if(t.dataset.resetBook){S.books[t.dataset.resetBook]={at:0,last:TODAY};persist();refresh();return}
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
app.addEventListener('change',e=>{if(e.target.id==='chsel'){location.hash='read/'+route().id+'/'+(+e.target.value+1);return}if(e.target.id==='bsel'){loadBrief(e.target.value===(B.data.list||[])[0]?'':e.target.value);return}if(e.target.id==='hr'){F.hideRead=e.target.checked;F.limit=24;refresh();return}
if(e.target.id==='rs'){const f=e.target.files[0];if(!f)return;f.text().then(txt=>{const j=JSON.parse(txt);const d=j&&j.data;
if(!d||typeof d.saved!=='object'||!Array.isArray(d.read))throw new Error('bad');S=d;norm();persist();rebuild();R=null;render();msg('bkmsg','Backup restored.')}).catch(()=>msg('bkmsg','That file is not a Margin backup.'))}});
app.addEventListener('submit',e=>{if(e.target.id==='outform'){lsSet(KEY,null);lsSet(KEY+':sync',null);lsSet(KEY+':dirty',null);lsSet('margin-user',null);return}e.preventDefault();
if(e.target.id==='newst'){const v=document.getElementById('stName').value.trim();if(v&&!S.saved[v]){S.saved[v]=[];persist();render()}return}
if(e.target.id==='pwform'){const c=document.getElementById('pwc').value,n=document.getElementById('pwn').value;
fetch('/api/password',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({current:c,next:n})}).then(async r=>{const j=await r.json().catch(()=>({}));msg('pwmsg',r.ok?'Password updated.':(j.error||'Could not update password.'));if(r.ok)e.target.reset()}).catch(()=>msg('pwmsg','You need to be online to change your password.'));return}
if(e.target.id==='jform'){const txt=document.getElementById('jtext').value.trim();if(!txt){msg('jmsg','Write something first.');return}
const ex=S.journal.find(j=>j.d===TODAY);if(ex){ex.t=txt}else S.journal.push({id:'j'+Date.now().toString(36),d:TODAY,p:prompt(),t:txt});persist();refresh();msg('jmsg','Saved.')}});
addEventListener('hashchange',()=>{const r=route();selBtn.hidden=true;if(r.v==='review')R=null;if(r.v==='read'){RS={id:null,ch:-1,t:0};openChapter(r);return}RS={id:null,ch:-1,t:0};if(r.v==='news'&&SYNC&&!B.loading)loadBrief();render();if(r.v==='help'&&r.id){const el=document.getElementById('sitres');el&&el.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}else scrollTo(0,0)});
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
const r0=route();if(r0.v==='read')openChapter(r0);else render();
};
addEventListener('online',()=>{if(SYNC&&SYNC.offline){location.reload()}else push()});
document.addEventListener('visibilitychange',async()=>{if(!SYNC||SYNC.offline)return;
if(document.visibilityState==='hidden'){push();return}
if(dirty){push();return}
if(modal.innerHTML||(document.activeElement&&['jtext','fH','fB','pwc','pwn'].includes(document.activeElement.id)))return;
try{const r=await fetch('/api/state',{cache:'no-store',credentials:'same-origin'});if(r.status===401){location.href='/login';return}const j=await r.json();
if(j.state&&j.updatedAt&&j.updatedAt!==lastSync){S=j.state;norm();lastSync=j.updatedAt;lsSet(KEY+':sync',lastSync);lsSet(KEY,JSON.stringify(S));rebuild();R=null;refresh()}}catch(e){}});
boot();
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{scope:'./'}).catch(()=>{}));
}
