{
const $=i=>document.getElementById(i),LIST=document.body.dataset.list,posts=JSON.parse($('index').textContent),PER=10;
const esc=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const norm=t=>String(t).toLowerCase().replace(/\s/g,'');

// ---- 글 목록과 찾기. 어느 화면에서든 입력하면 그 자리에서 목록으로 바뀐다 ----
const start=location.pathname,own=[...document.querySelector('main').children].filter(x=>x!==$('list')&&x!==$('listrail'));
const reading=document.body.classList.contains('reading'),links=[...$('menu').children],title=document.title;
const tally=new Map();
for(const p of posts){p.tags=p.tags.map(String);for(const t of p.tags)tally.set(t,(tally.get(t)||0)+1)}
let cat='',page=1;
const last=c=>c.split('/').pop(),under=(c,top)=>norm(c)===norm(top)||norm(c).startsWith(norm(top)+'/');
const words=()=>$('find').value.trim().split(/\s+/).filter(Boolean),exact=w=>[...tally.keys()].find(t=>norm(t)===norm(w.slice(1)));
const url=(c,q,n)=>{const u=new URLSearchParams();if(c)u.set('c',c);if(q)u.set('q',q);if(n>1)u.set('p',n);return LIST+(String(u)?'?'+u:'')};
// "#go nginx": #이 붙은 말은 태그, 나머지는 제목과 소개, 카테고리, 태그에서 찾고, 모두 맞는 글만 보여 준다
const match=(p,w)=>w[0]==='#'?p.tags.some(t=>exact(w)?t===exact(w):norm(t).startsWith(norm(w.slice(1)))):[p.title,p.about,p.cat,...p.tags].join(' ').toLowerCase().includes(w.toLowerCase());
function draw(){
 const ws=words(),q=$('find').value.trim(),top=cat.split('/')[0],mine=posts.filter(p=>!cat||under(p.cat,cat)),hit=mine.filter(p=>ws.every(w=>match(p,w)));
 const on=ws.filter(w=>w[0]==='#').map(exact),end=Math.max(1,Math.ceil(hit.length/PER));page=Math.min(Math.max(1,page),end);
 const name=ws.length?(cat?last(cat)+'에서 ':'')+'찾은 글':cat?last(cat):'모든 글';
 document.title=name+' | '+document.body.dataset.title;
 $('head').innerHTML=esc(name)+`<span>${hit.length}</span>`;
 const subs=links.filter(a=>cat&&a.dataset.c.startsWith(top+'/')).map(a=>a.dataset.c);
 $('topics').innerHTML=subs.length?[top,...subs].map(c=>`<a href="${esc(url(c))}"${c===cat?' class="on" aria-current="page"':''}>${c===top?'전체':esc(last(c))}</a>`).join(''):'';
 $('tags').innerHTML=[...tally].map(([t,n])=>`<button data-g="${esc(t)}" aria-pressed="${on.includes(t)}">#${esc(t)}<sup>${n}</sup></button>`).join('')||'아직 태그가 없어요.';
 $('items').innerHTML=hit.slice((page-1)*PER,page*PER).map(p=>`<li><a href="${esc(p.url)}"><h2>${esc(p.title)}</h2><p>${esc(p.about)}</p></a><small>${p.cat?`<b>${esc(last(p.cat))}</b>`:''}<span>${p.date}</span>${p.tags.map(t=>`<button data-g="${esc(t)}">#${esc(t)}</button>`).join('')}</small></li>`).join('')||`<li class="none">${ws.length?'찾는 글이 없어요.':'아직 글이 없어요.'}</li>`;
 $('pages').hidden=end<2;
 $('pages').innerHTML=Array.from({length:end},(_,i)=>`<a href="${esc(url(cat,q,i+1))}"${i+1===page?' class="on" aria-current="page"':''}>${i+1}</a>`).join('')}
function route(){
 const list=location.pathname===LIST,u=new URLSearchParams(list?location.search:'');
 cat=u.get('c')||'';page=+u.get('p')||1;if($('find').value.trim()!==(u.get('q')||''))$('find').value=u.get('q')||'';
 for(const x of own)x.hidden=list;$('list').hidden=$('listrail').hidden=!list;document.body.classList.toggle('reading',reading&&!list);
 const at=list?cat:$('menu').dataset.at;
 for(const a of links){const c=a.dataset.c;a.classList.toggle('on',!!at&&c===at);a.classList.toggle('in',!!at&&under(at,c));if(at&&c===at)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
 if(list)draw();else{document.title=title;contents()}}
// 검색어를 주소에 남긴다. 다른 화면에서 처음 찾을 때만 뒤로 가기 기록을 하나 만든다
function search(){const there=location.pathname===LIST,to=url(there?cat:'',$('find').value.trim());
 if(there)history.replaceState(null,'',to);else{history.pushState(null,'',to);scrollTo(0,0)}route()}
// 이 문서에 없는 화면으로 돌아가면(글을 열었다가 두 번 뒤로 간 경우) 새로 불러온다
addEventListener('popstate',()=>[start,LIST].includes(location.pathname)?route():location.reload());
// 태그를 누르면 검색어에 넣고, 다시 누르면 뺀다
document.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;
 const t=b.dataset.g,ws=words(),is=w=>w[0]==='#'&&exact(w)===t,rail=b.closest('#tags');cat='';
 $('find').value=(ws.some(is)?ws.filter(w=>!is(w)):[...ws,'#'+t.replace(/\s/g,'')]).join(' ');search();
 if(rail)[...$('tags').children].find(x=>x.dataset.g===t).focus()});

// ---- 태그 추천 ----
let pick=-1;
function hint(){const v=$('find').value,w=v.split(/\s/).pop(),open=document.activeElement===$('find')&&(!v||w[0]==='#'&&!exact(w));
 const list=open?[...tally].filter(([t])=>norm(t).startsWith(norm(w.slice(1)))):[];pick=Math.min(pick,list.length-1);
 $('hints').hidden=!list.length;$('find').setAttribute('aria-expanded',!!list.length);
 $('hints').innerHTML=list.map(([t,n],i)=>`<div role="option" id="hint-${i}" aria-selected="${i===pick}" data-h="${esc(t)}">#${esc(t)}<span>${n}</span></div>`).join('');
 if(pick<0)$('find').removeAttribute('aria-activedescendant');else{$('find').setAttribute('aria-activedescendant','hint-'+pick);$('hint-'+pick).scrollIntoView({block:'nearest'})}}
function take(t){$('find').value=$('find').value.replace(/\S*$/,'')+'#'+t.replace(/\s/g,'')+' ';pick=-1;search();hint()}
$('hints').onpointerdown=e=>e.preventDefault();
$('hints').onclick=e=>{const d=e.target.closest('[data-h]');if(d)take(d.dataset.h)};
$('find').onfocus=$('find').onblur=()=>{pick=-1;hint()};
$('find').oninput=()=>{pick=-1;search();hint()};
$('find').onkeydown=e=>{const o=$('hints').children;if(e.isComposing||$('hints').hidden)return;
 if(e.key==='Escape'){e.preventDefault();$('hints').hidden=true;$('find').setAttribute('aria-expanded','false')}
 else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();pick=e.key==='ArrowDown'?(pick+1)%o.length:(pick<1?o.length:pick)-1;hint()}
 else if(e.key==='Enter'&&(pick>=0||$('find').value)){e.preventDefault();take(o[Math.max(pick,0)].dataset.h)}};

// ---- 글: 코드 블록의 언어 이름과 복사 단추, 목차 ----
for(const pre of document.querySelectorAll('.body pre')){
 const box=document.createElement('div'),bar=document.createElement('div'),b=document.createElement('button');
 const lang=/language-(\S+)/.exec(pre.closest('[class*=language-]')?.className||'')?.[1]||'';
 box.className='code';bar.append(lang==='plaintext'?'':lang,b);b.textContent='복사';pre.replaceWith(box);box.append(bar,pre);
 b.onclick=()=>navigator.clipboard.writeText(pre.textContent).then(()=>{b.textContent='복사됨';setTimeout(()=>b.textContent='복사',1500)},()=>b.textContent='복사 실패')}
const heads=[...document.querySelectorAll('.body h2[id]')];
if(heads.length)$('toc').innerHTML=heads.map(h=>`<a href="#${esc(h.id)}">${esc(h.textContent)}</a>`).join('');
function contents(){if(!$('tocrail'))return;$('tocrail').hidden=!heads.length;if(!heads.length)return;
 let on=0;heads.forEach((h,i)=>{if(h.getBoundingClientRect().top<innerHeight*.4)on=i});[...$('toc').children].forEach((a,i)=>a.classList.toggle('on',i===on))}
addEventListener('scroll',()=>{if(location.pathname!==LIST)contents()},{passive:true});
route();

// ---- 첫 화면: 프로젝트 넘기기 ----
const reel=$('works');
if(reel){
 const ends=()=>{$('prev').disabled=reel.scrollLeft<8;$('next').disabled=reel.scrollLeft+reel.clientWidth>reel.scrollWidth-8};
 const turn=d=>{if(reel.children.length<2)return;const w=reel.children[1].offsetLeft-reel.children[0].offsetLeft,n=Math.max(1,Math.floor((reel.clientWidth+30)/w));
  reel.scrollBy({left:d*n*w,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
 $('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
 reel.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();turn(d)}};
 reel.addEventListener('scroll',ends,{passive:true});new ResizeObserver(ends).observe(reel)}

// ---- 첫 화면: 공개 저장소를 GitHub에서 불러온다. 요청 한도가 있어 10분 동안은 받아 둔 것을 쓴다 ----
const box=$('repos');
// 태그는 what, how, from 순서로 한 줄씩. 없는 종류는 건너뛴다
const rows=tags=>['what','how','from'].filter(k=>tags[k]?.length).map(k=>`<p class="hash ${k}">${tags[k].map(t=>`<b>#${esc(t)}</b>`).join(" ")}</p>`).join('');
if(box)(async()=>{
 const{user,show}=box.dataset,hide=JSON.parse(box.dataset.hide)||[],tags=JSON.parse(box.dataset.tags)||{},key='repos-'+user;let all;
 try{const s=JSON.parse(sessionStorage.getItem(key));if(s&&Date.now()-s.at<6e5)all=s.all}catch{}
 try{
  if(!all){const r=await fetch(`https://api.github.com/users/${user}/repos?sort=pushed&per_page=100`);if(!r.ok)throw r.status;
   all=(await r.json()).map(p=>({name:p.name,about:p.description||'',url:p.html_url,at:p.pushed_at}));
   try{sessionStorage.setItem(key,JSON.stringify({at:Date.now(),all}))}catch{}}
  const day=new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'numeric',day:'numeric'});
  box.innerHTML=all.filter(p=>!hide.includes(p.name)).slice(0,+show||6).map(p=>`<a href="${esc(p.url)}"><h3>${esc(p.name)}</h3><p>${p.about?esc(p.about)+' · ':''}${day.format(new Date(p.at))} 업데이트</p>${rows(tags[p.name]||{})}</a>`).join('')||'<p class="empty">아직 공개 저장소가 없어요.</p>';
 }catch{box.innerHTML='<p class="empty">저장소를 불러오지 못했어요. 위의 "GitHub에서 모두 보기"로 볼 수 있어요.</p>'}})();

// ---- 먼지: 사이드바 사진 속에서만 ----
const c=$('dust'),x=c.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let P=[],W,H;
function size(){const d=Math.min(devicePixelRatio,2);W=c.clientWidth;H=c.clientHeight;c.width=W*d;c.height=H*d;x.setTransform(d,0,0,d,0,0);
 P=Array.from({length:Math.min(110,W*H/3000|0)},()=>({x:Math.random()*W,y:Math.random()*H,vx:0,vy:0,r:.4+Math.random()*.8,p:Math.random()*6.3}));if(still)frame(0)}
function frame(t){x.clearRect(0,0,W,H);x.fillStyle='#fff0d2';
 for(const p of P){p.vx=(p.vx+(Math.random()-.5)*.03)*.98;p.vy=(p.vy+(Math.random()-.5)*.03+.0006)*.98;p.x=(p.x+p.vx+W)%W;p.y=(p.y+p.vy+H)%H;x.globalAlpha=.6*(.55+.45*Math.sin(t/900+p.p));x.beginPath();x.arc(p.x,p.y,p.r,0,7);x.fill()}
 if(!still)requestAnimationFrame(frame)}
new ResizeObserver(size).observe(c);if(!still)requestAnimationFrame(frame);
}
