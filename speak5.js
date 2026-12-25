/* 말을 해: 상황별 문장, 패턴, 단어 카드, 날짜별 복습, 번역 */
{
const $=i=>document.getElementById(i),D=JSON.parse($('data').textContent),LV=['초급','중급','고급'];
const L={en:{n:'영어',c:'en-US'},zh:{n:'중국어',c:'zh-CN'},ja:{n:'일본어',c:'ja-JP'}},K=Object.keys(L);
const TL={ko:['한국어','ko','ko-KR','ko'],en:['영어','en','en-US','en'],zh:['중국어','zh-CN','zh-CN','zh'],ja:['일본어','ja','ja-JP','ja'],vi:['베트남어','vi','vi-VN','vi']};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
/* 글자 묶음 [[글자, 발음]…]: 중국어는 한 글자, 일본어는 한 단어씩 */
const han=(t,p)=>{const q=p.split(' '),o=[];for(const c of t)/\p{Script=Han}/u.test(c)?o.push([c,q.shift()]):o.length?o.at(-1)[0]+=c:o.push([c,'']);return o};
const mk=a=>({ko:a[0],en:[a[1]],zh:[a[2],'',a[3],han(a[2],a[4])],ja:[a[5],a[6],a[7],a[8].split(' ').map(x=>x.split('^'))]});
/* 상황 24개 × 수준 3개 = 묶음 72개, 묶음마다 20문장 이상 */
const U=D.u.flatMap(([t,p])=>[0,1,2].map(v=>({v,t,p,s:[]}))),X=D.s.map((a,i)=>{const x=mk(a.slice(2));x.u=a[0]*3+a[1];x.i=i;return x});
X.forEach(x=>{if(x.i<D.n)U[x.u].s.push(x.i)});
/* 역할 대화: 상황 24개 × 수준 3개. 줄은 X에 이어 붙어 있어 소리·패턴·검색을 함께 쓴다 */
const G=D.d.map(([a,v,t,p,m,at],i)=>({i,a,v,t,who:[p,m],q:[0,1,2,3,4,5].map(k=>at+k)}));
/* 오늘 할 문장 순서: 상황마다 5문장씩 돌아가며 */
const O=[0,1,2].map(v=>{const c=U.filter(u=>u.v==v),o=[];for(let k=0;k<30;k+=5)c.forEach(u=>o.push(...u.s.slice(k,k+5)));return o});
const WS=D.w.map(([k,t,p,ws])=>({k,t,p,w:[]})),W=[];D.w.forEach(([k,t,p,ws],s)=>ws.forEach(a=>{const x=mk(a);x.i=W.length;x.set=s;W.push(x);WS[s].w.push(x.i)}));
const svg=(p,x='')=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${p}</svg>`;
const SPK=svg('<path d="M4 9.5v5h4l5 4v-13l-5 4zM16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11"/>'),MIC=svg('<path d="M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>'),STAR=svg('<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z"/>','class="star"'),XX=svg('<path d="M5 5l14 14M19 5L5 19"/>');
const face=l=>{const b={en:['#fff','M14 12h72a10 10 0 0110 10v48a10 10 0 01-10 10H42L22 95V80h-8A10 10 0 014 70V22a10 10 0 0110-10z','#17151f'],zh:['#ffd98a','M50 6c28 0 46 16 46 38S78 82 50 82c-3 0-6 0-9-.6L18 95l5-19C11 69 4 58 4 44 4 22 22 6 50 6z','#3a0d05'],ja:['#fff','M50 8c14-8 28 0 31 12 12 4 18 18 12 30 4 14-6 28-21 28-6 6-18 8-26 4L26 96l2-17C12 80 2 66 7 51 0 38 7 23 20 20 23 8 38 2 50 8z','#221a00']}[l];
return `<svg class="face" viewBox="0 0 100 100" aria-hidden="true"><path d="${b[1]}" fill="${b[0]}"/><g fill="${b[2]}"><ellipse cx="34" cy="35" rx="5.500" ry="7.500"/><ellipse cx="66" cy="35" rx="5.500" ry="7.500"/><circle cx="36" cy="32" r="2" fill="#fff"/><circle cx="68" cy="32" r="2" fill="#fff"/></g><g class="m"><path d="M31 50h38c0 15-8 24-19 24s-19-9-19-24z" fill="${b[2]}"/><path d="M39 67c4-6 18-6 22 0-3 4.500-6.500 7-11 7s-8-2.500-11-7z" fill="#ff7d6b"/></g></svg>`};
const day=(o=0)=>{const d=new Date();d.setDate(d.getDate()+o);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const dname=s=>{const[y,m,d]=s.split('-').map(Number);return s==day()?'오늘':s==day(-1)?'어제':`${m}월 ${d}일 ${'일월화수목금토'[new Date(y,m-1,d).getDay()]}`};

/* 패턴: 문장마다 미리 골라 둔 [패턴 번호, 시작, 끝, …]. '~' 자리에 다른 말을 바꿔 넣는다 */
const PC={},same={};
function pat(l,i){const c=l+i;if(PC[c]!==undefined)return PC[c];const m=D.m[l][i];if(!m)return PC[c]=null;const S=new Set;for(let k=1;k<m.length;k+=2)for(let q=m[k];q<m[k+1];q++)S.add(q);const[k,mm,h]=D.p[l][m[0]];return PC[c]={p:{k,m:mm,h,n:m[0]},S}}
const sameOf=(l,p)=>{if(!same[l]){same[l]={};D.m[l].forEach((m,i)=>m&&(same[l][m[0]]??=[]).push(i))}return same[l][p.n]||[]};

/* 기록. p[언어][문장]=[점수,날짜] · log[날짜][언어]={s:[문장],w:[단어]} · w[언어][단어]=[첫날,마지막날,맞힌 수] */
const KEY='speak6';const blank=()=>({dl:{en:{},zh:{},ja:{}},p:{en:{},zh:{},ja:{}},w:{en:{},zh:{},ja:{}},log:{},days:{},star:{},lv:{},goal:{},wn:10});
let S=blank();
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)S={...blank(),...o};else{const v=JSON.parse(localStorage.getItem('speak5'));if(v){ /* 예전 기록 옮기기 */
 for(const l of K)for(const u in v.u?.[l]||{})v.u[l][u].s.forEach((sc,k)=>{if(sc!=null){const i=u*5+k;S.p[l][i]=[sc,v.u[l][u].d||null];const d=v.u[l][u].d;if(d)((S.log[d]??={})[l]??={s:[],w:[]}).s.push(i)}});
 S.days=v.days||{};for(const k in v.star||{}){const m=/^(..)(\d+)-(\d)$/.exec(k);if(m&&v.star[k].on)S.star[m[1]+(m[2]*5+ +m[3])]=1}for(const l in v.lv||{})S.lv[l]=v.lv[l].v}}}catch{}
let full=0;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{full=1}};
const lg=(l,d=day())=>((S.log[d]??={})[l]??={s:[],w:[]});
const goal=l=>S.goal[l]||5,lvOf=l=>S.lv[l]||0,todayN=l=>S.log[day()]?.[l]?.s.length||0;
const queue=(l,n)=>{const o=O[lvOf(l)],a=o.filter(i=>!S.p[l][i]);if(a.length)return a.slice(0,n);return[...o].sort((x,y)=>(S.p[l][x][1]||'')<(S.p[l][y][1]||'')?-1:1).slice(0,n)};

/* 속도와 소리: 중국어·일본어는 음성 파일, 나머지는 기기 음성 */
let spd=1;try{spd=Math.min(1.5,Math.max(.5,+localStorage.getItem('speak5spd')||1))}catch{}
const SPD=[...document.querySelectorAll('.spd')];
SPD.forEach((d,i)=>{d.innerHTML=`<span>속도</span><button data-d="-1" aria-label="느리게">−</button><input type="range" id="spd${i}" min="0.5" max="1.5" step="0.1" aria-label="말하는 속도"><button data-d="1" aria-label="빠르게">+</button><b></b>`;
 d.onclick=e=>{const b=e.target.closest('button');if(b){setSpd(spd+b.dataset.d/10);replay()}};d.querySelector('input').oninput=e=>setSpd(+e.target.value);d.querySelector('input').onchange=()=>replay()});
function setSpd(v){spd=Math.round(Math.min(1.5,Math.max(.5,v))*10)/10;try{localStorage.setItem('speak5spd',spd)}catch{}SPD.forEach(d=>{const i=d.querySelector('input');i.value=spd;i.setAttribute('aria-valuetext',spd.toFixed(1)+'배');d.querySelector('b').textContent=spd.toFixed(1)+'배'})}
const syn=window.speechSynthesis;let vs=[];const lv=()=>{vs=syn?.getVoices()||[]};lv();syn?.addEventListener?.('voiceschanged',lv);
const au=new Audio();au.preload='auto';au.preservesPitch=au.webkitPreservesPitch=true;const pre=new Audio();pre.preload='auto';
let tk=0,done=null,vp=1;const fin=()=>{talk(false);const f=done;done=null;f&&f()};const talk=on=>document.body.classList.toggle('talk',on);
function hush(){tk++;done=null;au.pause();try{syn?.cancel()}catch{}talk(false)}
/* 파일이 있으면 파일, 없거나 실패하면 기기 음성 */
function say(l,t,file,slow,err){hush();const me=tk;if(!file)return dev(l,t,slow,err);talk(true);let out=0;const no=()=>{if(me==tk&&!out){out=1;dev(l,t,slow,err)}};
 au.onended=()=>{if(me==tk)fin()};au.onerror=no;if(!au.src.endsWith(file))au.src=file;else try{au.currentTime=0}catch{}
 au.defaultPlaybackRate=au.playbackRate=slow?.65:spd;au.play().catch(e=>{if(e.name=='NotAllowedError'){if(me==tk)fin()}else if(e.name!='AbortError')no()})}
function dev(l,t,slow,err){const keepD=done;hush();done=keepD;const me=tk,c=TL[l][2],p=c.slice(0,2),vl=vs.filter(v=>v.lang.toLowerCase().startsWith(p)),v=vl.find(v=>v.lang.replace('_','-')==c&&/google|natural|premium|siri/i.test(v.name))||vl.find(v=>v.lang.replace('_','-')==c)||vl[0];
 const bad=()=>{if(me==tk){(err||note)(`이 기기에는 ${TL[l][0]} 음성이 없어요.`+(err?' Google 번역에서 들을 수 있어요.':''));fin()}};if(!syn||(vs.length&&!v))return bad();
 const u=new SpeechSynthesisUtterance(t);u.lang=c;if(v)u.voice=v;u.rate=slow?.6:spd;u.pitch=vp;u.onend=()=>{if(me==tk)fin()};u.onerror=e=>/cancel|interrupt/.test(e.error)?0:bad();talk(true);setTimeout(()=>{if(me==tk)syn.speak(u)},60)}
const sf=(l,i)=>l=='en'?'':`speak5-audio/${l}/${i}.mp3`,wf=(l,i)=>l=='en'?'':`speak5-audio/${l}/w${i}.mp3`;
const sayS=(l,i,slow)=>say(l,X[i][l][0],sf(l,i),slow),sayW=(l,i)=>say(l,W[i][l][0],wf(l,i));
const replay=()=>{if(!$('play').hidden&&!$('q').hidden&&!rec)sayS(l,q[k])};
function note(t){if(!$('play').hidden){$('fb').innerHTML='<p></p>';$('fb').firstChild.textContent=t}else{$('nt')?.remove();const p=document.createElement('p');p.id='nt';p.textContent=t;p.style='position:fixed;left:18px;right:18px;bottom:96px;z-index:9;background:var(--ink);color:var(--bg);border-radius:14px;padding:12px 16px';document.body.append(p);setTimeout(()=>p.remove(),3500)}}

/* 크게 보여 주기: 상대에게 화면을 내밀 때 */
let bigSay=null;function big(l,t,h,ko,f,i){hush();bigSay=f;$('big').hidden=false;$('big').className=l;$('bt').lang=TL[l][2];$('bt').innerHTML=h;$('bt').style.fontSize=t.length>(l=='en'||l=='vi'?60:24)?'clamp(28px,8vw,52px)':'clamp(38px,12vw,84px)';$('bk').textContent=ko;$('bp').hidden=i==null;$('bp').onclick=()=>{$('big').hidden=true;hush();open(l,[i])};$('bx').focus()}
$('bx').onclick=()=>{hush();$('big').hidden=true};$('bs').onclick=()=>bigSay&&bigSay();

/* 채점 */
const CT={"what's":'what is',"it's":'it is',"that's":'that is',"let's":'let us',"can't":'can not',"won't":'will not',"there's":'there is',cannot:'can not','wi-fi':'wifi',ok:'okay',one:'1',two:'2',three:'3',four:'4',five:'5',six:'6',seven:'7',twelve:'12'};
const ew=w=>{w=w.toLowerCase().replace(/[’‘]/g,"'").replace(/[^a-z0-9'-]/g,'');return (CT[w]||w.replace(/n't$/,' not').replace(/'ve$/,' have').replace(/'re$/,' are').replace(/'ll$/,' will').replace(/'d$/,' would').replace(/'m$/,' am')).split(' ').filter(Boolean)};
const N='〇一二三四五六七八九',ch=c=>/\d/.test(c)?N[c]:/[她它]/.test(c)?'他':c=='两'?'二':/[ァ-ヶ]/.test(c)?String.fromCharCode(c.charCodeAt(0)-96):c;
const cs=s=>[...s.normalize('NFKC')].filter(c=>/[\p{L}\p{N}ー]/u.test(c)).map(ch);
const JV='ください 下さい,こと 事,とき 時,ため 為,よう 様,いただ 頂,ほう 方,分か わか,でき 出来,おすすめ お勧め,おすすめ お薦め,おすすめ オススメ,ほか 他,面白 おもしろ,お願い おねがい,一つ ひとつ,一つ 1つ,二つ ふたつ,二つ 2つ,難し むずかし,いい 良い,よい 良い,よければ 良ければ,よく 良く,たくさん 沢山,なくした 無くした,うれし 嬉し,かなえ 叶え,ありがとう 有難う,ありがとう 有り難う,ございます 御座います,よろしく 宜しく,はじめまして 初めまして,はじめまして 始めまして,おいしい 美味しい,あきらめ 諦め,いくら 幾ら,ひき 引き,挨拶 あいさつ,しかた 仕方,あと 後,なし 無し,すべて 全て,大切 たいせつ,お互い おたがい,身近 みぢか,着いたら ついたら,いたし 致し,私 わたし,初め 始め,どうして 何故,ところ 所'.split(',').flatMap(p=>{const[a,b]=p.split(' ');return[[a,b],[b,a]]});
const fitJa=(t,h)=>{h=h.replace(/wi-?\s?fi/gi,'ワイファイ');for(const[a,b]of JV)if(t.includes(a)&&!t.includes(b)&&h.includes(b)&&!h.includes(a))h=h.replaceAll(b,a);return h};
const toks=(l,s)=>l=='en'?s.replace(/wi fi/gi,'wifi').replace(/(\d+):00/g,'$1').split(/\s+/).flatMap(ew):cs(s);
function lcs(a,b){const d=Array.from({length:a.length+1},()=>new Uint16Array(b.length+1));for(let i=a.length;i--;)for(let j=b.length;j--;)d[i][j]=a[i]==b[j]?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);const h=new Set;let i=0,j=0;while(i<a.length&&j<b.length)a[i]==b[j]?(h.add(i),i++,j++):d[i+1][j]>=d[i][j+1]?i++:j++;return h}
function grade(l,x,heard){let best={p:-1};for(const h of heard){const b=toks(l,l=='ja'?fitJa(x[0],h):h);if(!b.length)continue;const a=toks(l,x[0]),m=lcs(a,b);let p=200*m.size/(a.length+b.length);if(l=='ja'){const k=toks(l,x[1]),c=toks(l,h);p=Math.max(p,200*lcs(k,c).size/(k.length+c.length))}p=Math.round(p);if(p>best.p)best={p,m,h}}return best}
/* 문장 그리기: 파란 글자는 패턴, 빨간 밑줄은 틀린 곳 */
function paint(l,x,S,g){let n=0,c=0;const ok=k=>{let r=true;while(k--)r=g.m.has(n++)&&r;return r||g.p>=95};
 const one=t=>[...t].map(ch0=>{const h=S?.has(c);c+=ch0.length;const w=g&&cs(ch0).length&&!ok(1);return h||w?`<span class="${w?'bad':'pt'}">${esc(ch0)}</span>`:esc(ch0)}).join('');
 if(l=='en')return x[0].split(/( )/).map(w=>{if(w==' '){const h=S?.has(c);c++;return ' '}const w0=g&&ew(w).length&&!ok(ew(w).length);const r=[...w].map(z=>{const h=S?.has(c);c++;return h&&!w0?`<span class="pt">${esc(z)}</span>`:esc(z)}).join('');return w0?`<span class="bad">${r}</span>`:r}).join('').replace(/<\/span>( ?)<span class="pt">/g,'$1');
 return x[3].map(([t,p])=>`<span class="rb"><i aria-hidden="true">${p}</i><span>${one(t)}</span></span>`).join('')}
const sent=(l,i,g)=>paint(l,X[i][l],pat(l,i)?.S??(g?null:new Set([...X[i][l][0]].map((_,i)=>i))),g);
const word=(l,i)=>paint(l,W[i][l]);

/* 화면 */
let tab='en',view='today',libS=0,libD=0,wk='상황',rd=null;try{const c=localStorage.getItem('speak5cur');if(L[c])tab=c}catch{}
const setTab=l=>{tab=l;try{localStorage.setItem('speak5cur',l)}catch{}};
const ptx=(l,i)=>{const p=pat(l,i)?.p;return p?`<p class="px"><b lang="${L[l].c}">${esc(p.k)}</b> ${esc(p.m)}<br><span>${esc(p.h)}</span></p>`:'<p class="px"><span>통째로 외워 그대로 쓰는 말이에요.</span></p>'};
const row=(l,i,px=1)=>`<div class="row" data-r="${i}"><div><button class="t" data-big="${i}" lang="${L[l].c}">${sent(l,i)}</button>${X[i][l][2]?`<p class="k">${X[i][l][2]}</p>`:''}<p class="k ko">${X[i].ko}</p>${px?ptx(l,i):''}</div><button class="ic" data-say="${i}" aria-label="듣기">${SPK}</button><button class="ic ${S.star[l+i]?'on':''}" data-star="${i}" aria-pressed="${!!S.star[l+i]}" aria-label="즐겨찾기">${STAR}</button></div>`;
const chips=(el,a,v,k)=>$(el).innerHTML=a.map(([x,n])=>`<button data-${k}="${x}" aria-pressed="${x==v}">${n}</button>`).join('');
function home(){const t=day(),l=tab;let n=0,o=(S.days[t]||0)>=5?0:-1;while((S.days[day(o)]||0)>=5){n++;o--}
 $('streak').textContent=n?`${n}일 연속`:'오늘도 말해 봐요';$('week').innerHTML=[-6,-5,-4,-3,-2,-1,0].map(o=>{const d=new Date();d.setDate(d.getDate()+o);const y=(S.days[day(o)]||0)>=5;return`<li class="${y?'on':''}" aria-label="${d.getMonth()+1}월 ${d.getDate()}일 ${y?'완료':'미완료'}">${'일월화수목금토'[d.getDay()]}</li>`}).join('');
 $('home').className=l;$('lang').hidden=view=='tr';
 $('lang').innerHTML=K.map(x=>`<button class="${x}" data-l="${x}" aria-pressed="${x==l}"><span class="j">${L[x].n}</span><small>${todayN(x)>=goal(x)?'오늘 완료':`오늘 ${todayN(x)}/${goal(x)}`}</small></button>`).join('');
 $('nav').innerHTML=[['today','오늘','<path d="M12 3a3 3 0 013 3v5a3 3 0 01-6 0V6a3 3 0 013-3zM5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>'],['lib','상황','<path d="M4 5h16v11H11l-5 4v-4H4z"/>'],['word','단어','<path d="M7 7h13v13H7zM4 16V4h12"/>'],['rev','복습','<path d="M4 6h16v14H4zM4 10.500h16M8.500 3v4M15.500 3v4"/>'],['tr','번역','<path d="M4 6h9M8.500 4v2M11 6c-1 4-3.500 6.500-7 8M6 9c1.500 2.500 3.500 4 6 5M12.500 20l4-10 4 10M14 17h5"/>']].map(([v,n,p])=>`<button data-w="${v}" aria-pressed="${v==view}">${svg(p)}${n}</button>`).join('');
 for(const v of['today','lib','word','rev','tr'])$('v-'+v).hidden=v!=view;({today,lib,word:words2,rev,tr:trHome})[view]()}
function today(){const l=tab,g=goal(l),c=todayN(l),v=lvOf(l),ql=queue(l,c<g?g-c:g),u=U[X[ql[0]].u],dn=O[v].filter(i=>S.p[l][i]).length;
 $('bands').innerHTML=`<section class="band ${l}"><div class="w">${face(l)}<div><small>${c>=g?'오늘 목표 완료! 다음 상황':'오늘의 상황'}</small><h2>${u.t}</h2><small>${u.p}</small><div class="bar" role="img" aria-label="오늘 ${c}문장, 목표 ${g}문장"><i style="width:${Math.min(100,c/g*100)}%"></i></div><div class="lvs" role="group" aria-label="수준">${LV.map((n,k)=>`<button data-v="${k}" aria-pressed="${k==v}">${n}</button>`).join('')}</div><button class="go j" data-go="1">${c>=g?`${ql.length}문장 더`:`${ql.length}문장 말하기`}</button></div></div></section>`;
 $('gn').textContent=g+'문장';$('goal').value=g;
 {const g=G.filter(g=>g.v==v),n=g.find(g=>!S.dl[l][g.i])||[...g].sort((a,b)=>S.dl[l][a.i][1]<S.dl[l][b.i][1]?-1:1)[0];$('dlc').innerHTML=`<h2>오늘의 역할 대화</h2><button class="dlc" data-dl="${n.i}"><span class="j">${n.t}</span><span class="mute">상대: ${n.who[0]} · ${D.u[n.a][0]}</span></button>`}
 $('five').innerHTML=`<h2>미리 듣기</h2><p class="mute">파란 글자가 외워 두면 좋은 표현이에요. 문장을 누르면 크게 보여 줍니다. ${LV[v]} ${O[v].length}문장 가운데 ${dn}문장을 익혔어요.</p><div>${ql.slice(0,5).map(i=>row(l,i)).join('')}</div>`}
const norm=t=>t.toLowerCase().replace(/[\s.,!?'’。、？！，·]/g,'');
function find(){const l=tab,t=norm($('fq').value);$('lbody').hidden=!!t;if(!t){$('fr').innerHTML='';return}const hit=x=>norm(x.ko).includes(t)||norm(x[l][0]).includes(t)||(l=='ja'&&norm(x.ja[1]).includes(t));const a=X.filter(hit),w=W.filter(hit);
 $('fr').innerHTML=a.length+w.length?`<p class="mute">문장 ${a.length}개, 단어 ${w.length}개를 찾았어요.${a.length>40?' 문장은 40개까지 보여 줍니다.':''}</p>${w.slice(0,20).map(x=>`<div class="ck" style="grid-template-columns:minmax(0,1fr) 44px"><span><b lang="${L[l].c}" style="font-size:20px">${word(l,x.i)}</b> <span class="mute">${x.ko}</span></span><button class="ic" data-sw="${x.i}" aria-label="듣기">${SPK}</button></div>`).join('')}${a.slice(0,40).map(x=>row(l,x.i)).join('')}`:'<p>찾는 표현이 없어요. 아래 번역 메뉴에서 바로 만들어 보세요.</p>'}
$('fq').oninput=find;
function lib(){const l=tab,op=new Set([...$('list').querySelectorAll('details[open]')].map(d=>d.dataset.i));find();$('lh').textContent=libS?`${L[l].n} 즐겨찾기`:`${L[l].n} 상황별 표현`;chips('lvt',[...LV.map((n,k)=>[k,n]),['s','즐겨찾기']],libS?'s':lvOf(l),'v');
 if(libS){const a=X.filter(x=>S.star[l+x.i]);$('list').innerHTML=a.length?a.map(x=>row(l,x.i)).join('')+`<button class="main j" data-stars="1">즐겨찾기 ${a.length}문장 말하기</button>`:'<p>문장 옆의 별을 누르면 여기에 모입니다.</p>';return}
 chips('lk',[['s','문장'],['d','역할 대화']],libD?'d':'s','k');if(libD){$('list').innerHTML=`<p class="mute">앱이 상대역을 말하면 내 차례에 대답하세요. 역할도 바꿀 수 있어요.</p><div class="sets" style="margin-top:10px">${G.filter(g=>g.v==lvOf(l)).map(g=>{const r=S.dl[l][g.i];return`<button data-dl="${g.i}"><small>${D.u[g.a][0]}</small><span class="j">${g.t}</span><small>${r?`${r[2]}번 함${r[0]>=0?`, 최고 ${r[0]}점`:''}`:`상대: ${g.who[0]}`}</small></button>`}).join('')}</div>`;return}
 $('list').innerHTML=U.map((u,i)=>u.v!=lvOf(l)?'':`<details data-i="${i}" ${op.has(''+i)?'open':''}><summary><span><span class="j">${u.t}</span><span class="mute">${u.p}</span></span><span class="mute">${u.s.filter(i=>S.p[l][i]).length}/${u.s.length}</span></summary>${op.has(''+i)?unitBody(l,i):''}</details>`).join('')}
const dlOf=u=>G.findIndex(g=>g.a*3+g.v==u);
const unitBody=(l,i)=>`<div class="r ub"><button class="main j" data-u="${i}">${U[i].s.length}문장 말하기</button><button data-play="${i}">쭉 듣기</button><button data-dl="${dlOf(i)}" style="flex:1 0 100%">역할 대화: ${G[dlOf(i)].t}</button></div>`+U[i].s.map(i=>row(l,i)).join('');
/* 쭉 듣기: 문장을 차례로 들려주고 지금 문장을 표시 */
function playAll(b,ids){if(b.dataset.on){hush();return stopAll()}stopAll();b.dataset.on=1;b.textContent='멈추기';const l=tab;let k=0;const go=()=>{document.querySelectorAll('.now').forEach(x=>x.classList.remove('now'));if(!b.isConnected||!b.dataset.on||k>=ids.length)return stopAll();const i=ids[k++],r=$('list').querySelector(`[data-r="${i}"]`);r?.classList.add('now');r?.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});sayS(l,i);const me=tk;done=()=>setTimeout(()=>{if(me==tk)go()},1400)};go()}
function stopAll(){document.querySelectorAll('.now').forEach(x=>x.classList.remove('now'));document.querySelectorAll('[data-on]').forEach(x=>{delete x.dataset.on;x.textContent='쭉 듣기'})}
$('list').addEventListener('toggle',e=>{const d=e.target;if(d.open&&!d.querySelector('.row'))d.insertAdjacentHTML('beforeend',unitBody(tab,+d.dataset.i))},true);
function words2(){const l=tab;$('wh').textContent=`${L[l].n} 단어 카드`;$('wn').textContent=S.wn+'개';$('wc').value=S.wn;chips('wk',['상황','장소','용도'].map(x=>[x,x]),wk,'k');
 $('sets').innerHTML=WS.map((s,i)=>{if(s.k!=wk)return'';const n=s.w.filter(i=>S.w[l][i]).length;return`<button data-set="${i}"><span class="j">${s.t}</span><small>${s.p}</small><small>${n}/${s.w.length} 익힘</small><span class="p"><i style="width:${n/s.w.length*100}%"></i></span></button>`}).join('')}
/* 간격 복습: 맞힌 횟수가 늘수록 1, 3, 7, 14, 30일 뒤에 다시 */
const GAP=[1,3,7,14,30],ago=d=>Math.round((new Date(day())-new Date(d))/864e5);
const due=l=>({s:Object.entries(S.p[l]).filter(([,v])=>v[1]&&ago(v[1])>=(v[0]<70?1:GAP[Math.min(4,(v[2]||1)-1)])).sort((a,b)=>a[1][1]<b[1][1]?-1:1).map(a=>+a[0]),w:Object.entries(S.w[l]).filter(([,v])=>ago(v[1])>=GAP[Math.min(4,v[2])]).sort((a,b)=>a[1][1]<b[1][1]?-1:1).map(a=>+a[0])});
function rev(){const l=tab,u=due(l);$('due').innerHTML=u.s.length+u.w.length?`<h3>오늘 다시 볼 때가 된 것</h3><p class="mute">잊기 쉬운 때에 맞춰 1일, 3일, 7일, 14일, 30일 간격으로 골라 줍니다.</p><div class="r">${u.s.length?`<button class="main j" data-due="s">문장 ${Math.min(20,u.s.length)}개</button>`:''}${u.w.length?`<button class="main j" data-due="w">단어 ${Math.min(20,u.w.length)}개</button>`:''}</div>`:'';const ds=Object.keys(S.log).filter(d=>S.log[d][l]&&(S.log[d][l].w.length||S.log[d][l].s.length)).sort().reverse();
 if(!ds.length){$('dates').innerHTML='';$('rl').innerHTML=`<p>아직 ${L[l].n} 기록이 없어요. 문장을 말하거나 단어 카드를 넘기면 날짜별로 모입니다.</p>`;return}
 if(!ds.includes(rd))rd=ds[0];$('dates').innerHTML=ds.map(d=>`<button data-d="${d}" aria-pressed="${d==rd}">${dname(d)}<small>단어 ${S.log[d][l].w.length} · 문장 ${S.log[d][l].s.length}</small></button>`).join('');
 const g=S.log[rd][l];$('rl').innerHTML=`${g.w.length?`<h3 style="margin:8px 0">단어 ${g.w.length}개</h3><div class="r"><button data-all="1">모두 고르기</button><button data-all="">모두 풀기</button></div>${g.w.map(i=>`<div class="ck"><label><input type="checkbox" id="ck${i}" value="${i}" checked><span><b lang="${L[l].c}" style="font-size:20px">${word(l,i)}</b> <span class="mute">${W[i].ko}</span></span></label><button class="ic" data-sw="${i}" aria-label="듣기">${SPK}</button></div>`).join('')}<div class="r" style="margin-top:12px"><button class="main j" data-m="card" style="flex:1;width:auto">카드로 복습</button><button class="main j" data-m="quiz" style="flex:1;width:auto">퀴즈로 복습</button></div>`:''}${g.s.length?`<h3 style="margin:22px 0 4px">문장 ${g.s.length}개</h3>${g.s.map(i=>row(l,i)).join('')}<button class="main j" data-m="sent">이 문장들 다시 말하기</button>`:''}`}
const setLv=v=>{S.lv[tab]=v;save();$('list').innerHTML='';home()},setGoal=n=>{S.goal[tab]=Math.min(20,Math.max(5,n));save();home()},setWn=n=>{S.wn=Math.min(20,Math.max(10,n));save();words2()};
$('lang').onclick=e=>{const b=e.target.closest('[data-l]');if(b){hush();setTab(b.dataset.l);$('list').innerHTML='';home()}};
const go=v=>{hush();stopAll();view=v;$('list').innerHTML='';home();scrollTo(0,0)};
$('nav').onclick=e=>{const b=e.target.closest('[data-w]');if(b)go(b.dataset.w)};
$('bands').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.v!=null)return setLv(+b.dataset.v);const c=todayN(tab),g=goal(tab);open(tab,queue(tab,c<g?g-c:g))};
$('v-today').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)setGoal(goal(tab)+ +b.dataset.g)});$('goal').oninput=e=>{$('gn').textContent=e.target.value+'문장'};$('goal').onchange=e=>setGoal(+e.target.value);
$('lk').onclick=e=>{const b=e.target.closest('[data-k]');if(b){libD=b.dataset.k=='d'?1:0;libS=0;stopAll();$('list').innerHTML='';lib()}};
$('lvt').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;libS=b.dataset.v=='s'?1:0;libS?($('list').innerHTML='',lib()):setLv(+b.dataset.v)};
const rowClick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.big)return big(tab,X[+d.big][tab][0],sent(tab,+d.big),X[+d.big].ko,()=>sayS(tab,+d.big),+d.big);if(d.play)return playAll(b,U[d.play].s);if(d.wq)return;
 if(d.say)sayS(tab,+d.say);else if(d.star){const k=tab+d.star;S.star[k]?delete S.star[k]:S.star[k]=1;save();b.classList.toggle('on',!!S.star[k]);b.setAttribute('aria-pressed',!!S.star[k])}
 else if(d.dl)role(tab,+d.dl);else if(d.u)open(tab,U[d.u].s);else if(d.stars)open(tab,X.filter(x=>S.star[tab+x.i]).map(x=>x.i).slice(0,20));
 else if(d.sw)sayW(tab,+d.sw);else if(d.all!=null)$('rl').querySelectorAll('input').forEach(c=>c.checked=!!d.all);
 else if(d.m=='sent')open(tab,S.log[rd][tab].s);else if(d.m){const a=[...$('rl').querySelectorAll('input:checked')].map(c=>+c.value);a.length?cards(tab,a,d.m,1):note('복습할 단어를 하나 이상 골라 주세요.')}};
$('dlc').onclick=$('fr').onclick=$('five').onclick=$('list').onclick=$('rl').onclick=rowClick;
$('due').onclick=e=>{const b=e.target.closest('[data-due]');if(!b)return;const u=due(tab);b.dataset.due=='s'?open(tab,u.s.slice(0,20)):cards(tab,u.w.slice(0,20),'card',1)};
$('dates').onclick=e=>{const b=e.target.closest('[data-d]');if(b){rd=b.dataset.d;rev()}};
$('wk').onclick=e=>{const b=e.target.closest('[data-k]');if(b){wk=b.dataset.k;words2()}};
$('v-word').addEventListener('click',e=>{const b=e.target.closest('[data-n]');if(b)setWn(S.wn+ +b.dataset.n)});$('wc').oninput=e=>{$('wn').textContent=e.target.value+'개'};$('wc').onchange=e=>setWn(+e.target.value);
$('sets').onclick=e=>{const b=e.target.closest('[data-set]');if(!b)return;const a=WS[b.dataset.set].w,l=tab,nw=a.filter(i=>!S.w[l][i]),old=a.filter(i=>S.w[l][i]).sort((x,y)=>S.w[l][x][1]<S.w[l][y][1]?-1:1);cards(l,[...nw,...old].slice(0,S.wn),'card')};

/* 문장 연습 */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
let l='en',q=[],k=0,run=[],self=!SR,rec=null,hid=false,zc=0,why=SR?'':'이 화면에서는 음성 채점이 안 돼요. Chrome에서 열면 점수가 나옵니다.';
const pos=v=>{try{v?localStorage.setItem(KEY+'pos',JSON.stringify(v)):localStorage.removeItem(KEY+'pos')}catch{}},keep=()=>pos({l,q,k,run,t:Date.now()});
const only=v=>{for(const m of['home','play','cards','role'])$(m).hidden=m!=v;scrollTo(0,0)};
function open(a,b,at,r){if(!b.length)return;setTab(l=a);q=[...b];run=r||q.map(()=>null);k=at||0;only('play');$('play').className=l;$('q').hidden=false;$('end').hidden=true;$('pf').innerHTML=face(l);show(true)}
function bar(){const n=run.filter(v=>v!=null).length;$('pi').style.width=n/q.length*100+'%';$('pc').textContent=`${k+1}/${q.length}`}
function draw(g){const i=q[k],x=X[i][l];$('tx').lang=L[l].c;$('tx').innerHTML=sent(l,i,g?.p>=0?g:null);$('rd').textContent=l=='ja'?x[1]:'';$('rd').hidden=l!='ja'||x[1]==x[0];$('hg').textContent=x[2]||'';$('hg').hidden=!x[2]}
function pbox(){const i=q[k],p=pat(l,i);if(!p){$('pb2').innerHTML=`<p class="j">통째로 외우는 문장</p><p>자주 쓰는 말이라 나누지 말고 그대로 외워 두면 바로 쓸 수 있어요.</p>`;return}
 const o=sameOf(l,p.p).filter(j=>j!=i).sort((a,b)=>X[a][l][0].length-X[b][l][0].length).slice(0,4);
 $('pb2').innerHTML=`<p class="j" lang="${L[l].c}">${esc(p.p.k)}</p><p><b>${esc(p.p.m)}</b></p><p>${esc(p.p.h)}</p>${o.length?`<details><summary>같은 패턴 문장 ${o.length}개 보기</summary>${o.map(j=>row(l,j,0)).join('')}</details>`:''}`}
function cover(){$('words').className=hid?'hid':'';$('words').setAttribute('aria-hidden',hid);$('pb2').hidden=hid;$('hide').textContent=hid?'문장 보기':'가리고 말하기';$('hide').setAttribute('aria-pressed',hid)}
function mode(){$('self').hidden=!self;$('mic').hidden=self;$('why').textContent=(why?why+' ':'')+'듣고 소리 내어 말한 뒤 골라 주세요.';$('noscore').textContent=self?'마이크로 채점하기':'채점 없이 따라 말하기';$('noscore').hidden=!SR}
const nx=()=>{const d=run[k]!=null;$('next').className='main j'+(d?'':' skip');$('next').textContent=k<q.length-1?(d?'다음 문장':'건너뛰기'):'결과 보기'};
const pst=()=>{const on=!!S.star[l+q[k]];$('pstar').innerHTML=STAR;$('pstar').classList.toggle('on',on);$('pstar').setAttribute('aria-pressed',on)};
function show(auto){stop();const i=q[k];$('un').textContent=`${LV[U[X[i].u].v]} · ${U[X[i].u].t}`;$('ko').textContent=X[i].ko;draw();pbox();$('fb').innerHTML='';nx();$('prev').hidden=!k;$('pl').innerHTML=K.map(x=>`<button data-l="${x}" aria-pressed="${x==l}">${L[x].n}</button>`).join('');bar();cover();mode();pst();micUI();keep();
 if(auto&&!hid)sayS(l,i);const n=q[k+1];if(n!=null&&l!='en'&&!pre.src.endsWith(sf(l,n)))pre.src=sf(l,n)}
function micUI(){$('mic').classList.toggle('live',!!rec);$('mic').innerHTML=MIC+(rec?'듣고 있어요 (누르면 끝)':'눌러서 말하기')}
function put(p){const i=q[k],t=day(),o=S.p[l][i];run[k]=run[k]==null?p:Math.max(run[k],p);S.p[l][i]=[o?Math.max(o[0],p):p,t,(o?.[2]||(o?1:0))+(o?.[1]==t?0:1)];const g=lg(l);if(!g.s.includes(i)){g.s.push(i);S.days[t]=(S.days[t]||0)+1}save();bar();nx();keep()}
function stop(){if(rec){const r=rec;rec=null;r.onend=r.onresult=r.onerror=null;try{r.abort()}catch{}}}
const help=()=>{$('self').hidden=false;$('why').textContent='채점이 잘 안 되면, 듣고 따라 말한 뒤 직접 골라도 다음으로 갈 수 있어요.'};
$('mic').onclick=()=>{if(rec){try{rec.stop()}catch{}return}hush();const r=new SR;let heard=[],err='';r.lang=l=='zh'&&zc?'cmn-Hans-CN':L[l].c;r.interimResults=true;r.maxAlternatives=5;r.continuous=false;
 r.onresult=e=>{const R=[...e.results];heard=[R.map(x=>x[0].transcript).join(' '),...R.flatMap(x=>[...x].map(a=>a.transcript))];if(!hid)note(heard[0])};r.onerror=e=>{err=e.error};
 r.onend=()=>{rec=null;micUI();if(/not-allowed|service|audio-capture/.test(err)){self=true;why='마이크를 쓸 수 없어요. 주소창 옆 설정에서 마이크를 허용해 주세요.';$('fb').innerHTML='';return mode()}
  if(!heard.length){help();if(l=='zh'&&err&&!/no-speech|network|aborted/.test(err))zc^=1;return note(err=='network'?'인터넷 연결을 확인하고 다시 눌러 주세요.':err=='language-not-supported'?'이 기기는 이 언어의 음성 인식을 지원하지 않아요.':'소리를 듣지 못했어요. 조금 더 크게 말해 보세요.')}
  const g=grade(l,X[q[k]][l],heard);if(g.p<0)return help(),note('소리를 듣지 못했어요. 다시 말해 보세요.');draw(g);put(g.p);if(hid){hid=false;cover()}
  $('fb').innerHTML=`<p class="j">${g.p}점 · ${g.p>=90?'아주 정확해요':g.p>=70?'잘했어요':'한 번 더 해 볼까요?'}</p><p>들린 말: <span lang="${L[l].c}">${esc(g.h)}</span></p>`};
 rec=r;try{r.start()}catch{rec=null}micUI();if(rec){note('지금 말해 보세요.');setTimeout(()=>{if(rec==r){try{r.stop()}catch{}setTimeout(()=>{if(rec==r){const f=r.onend;stop();f()}},1500)}},12000)}};
$('self').onclick=e=>{const b=e.target.closest('[data-s]');if(!b)return;hush();if(b.dataset.s=='so')S.star[l+q[k]]=1;put(-1);pst();if(hid){hid=false;cover()}note(b.dataset.s=='so'?'즐겨찾기에 담았어요. 나중에 다시 연습해요.':'좋아요!')};
$('hear').innerHTML=SPK+'듣기';$('hear').onclick=()=>{stop();micUI();sayS(l,q[k])};$('slow').onclick=()=>{stop();micUI();sayS(l,q[k],1)};
$('hide').onclick=()=>{hid=!hid;if(hid)draw();cover()};$('noscore').onclick=()=>{stop();hush();self=!self;why='';mode();micUI()};
$('pbig').onclick=()=>big(l,X[q[k]][l][0],sent(l,q[k]),X[q[k]].ko,()=>sayS(l,q[k]));$('pstar').onclick=()=>{const c=l+q[k];S.star[c]?delete S.star[c]:S.star[c]=1;save();pst()};$('pb2').onclick=rowClick;
$('prev').onclick=()=>{hush();if(k){k--;show(true)}};$('next').onclick=()=>{hush();stop();if(k<q.length-1){k++;show(true)}else finish()};
$('pl').onclick=e=>{const b=e.target.closest('[data-l]');if(!b||b.dataset.l==l)return;hush();stop();const n=b.dataset.l,t=day();open(n,q,$('q').hidden?0:k,q.map(i=>S.p[n][i]?.[1]==t?S.p[n][i][0]:null))};
function finish(){pos();$('q').hidden=true;$('end').hidden=false;const s=run.filter(v=>v!=null&&v>=0),a=s.length?Math.round(s.reduce((x,y)=>x+y)/s.length):null,n=run.filter(v=>v!=null).length,nl=K.find(x=>x!=l&&todayN(x)<goal(x));$('un').textContent=`${L[l].n} 오늘 ${todayN(l)}/${goal(l)}문장`;$('ko').textContent=`${n}문장을 말했어요`;
 $('end').innerHTML=`${n?`<p class="j num">${a==null?'완료':a+'점'}</p>`:''}<ul class="res">${q.map((i,j)=>`<li><span lang="${L[l].c}">${X[i][l][0]}</span><b>${run[j]==null?'건너뜀':run[j]<0?'직접 확인':run[j]+'점'}</b></li>`).join('')}</ul>${nl?`<button class="main j" data-n="${nl}">${L[nl].n}도 말하기</button>`:''}<div class="r"><button data-a="1">다시 연습</button><button data-w="1">단어 카드 넘기기</button><button data-h="1">처음으로</button></div>`;scrollTo(0,0)}
$('end').onclick=e=>{const d=e.target.closest('button')?.dataset;if(!d)return;if(d.n){const c=todayN(d.n),g=goal(d.n);open(d.n,queue(d.n,c<g?g-c:g))}else if(d.a)open(l,q);else{if(d.w)view='word';close()}};
function close(){hush();stop();pos();only('home');home()}
$('quit').innerHTML=$('cq').innerHTML=XX;$('quit').onclick=$('cq').onclick=close;addEventListener('pagehide',()=>{hush();stop()});

/* 단어 카드와 퀴즈 */
let C={};
function cards(a,ids,m,re){C={l:a,all:ids,q:[...ids],m,re,n:ids.length,ok:0,miss:new Set,flip:false};if(m=='quiz')C.q.sort(()=>Math.random()-.5);only('cards');$('cards').className=a;card(true)}
const learn=(l,i,ok)=>{const t=day(),o=S.w[l][i];S.w[l][i]=[o?.[0]||t,t,(o?.[2]||0)+(ok?1:0)];const g=lg(l);if(!C.re&&!g.w.includes(i))g.w.push(i);save()};
function card(auto){const{l,q}=C;$('ci').style.width=(C.n-q.length)/C.n*100+'%';$('cc').textContent=`${Math.min(C.n,C.n-q.length+1)}/${C.n}`;if(!q.length)return cend();const i=q[0],x=W[i];
 if(C.m=='card'){$('cw').innerHTML=`<button id="card" aria-label="카드 뒤집기">${C.flip?`<span class="k j">${x.ko}</span><span lang="${L[l].c}" style="font-size:26px">${word(l,i)}</span>${x[l][1]&&x[l][1]!=x[l][0]?`<span class="mute">${x[l][1]}</span>`:''}${x[l][2]?`<span class="mute">${x[l][2]}</span>`:''}`:`<span class="f" lang="${L[l].c}">${word(l,i)}</span><span class="mute">눌러서 뜻 보기</span>`}</button><button data-c="say" style="min-height:52px">${SPK}듣기</button><div class="r"><button data-c="no">아직 몰라요</button><button data-c="ok">외웠어요</button></div>`}
 else{const o=[i];const pool=W.filter(w=>w.set==x.set&&w.ko!=x.ko).map(w=>w.i);while(o.length<4&&pool.length){const p=pool.splice(Math.random()*pool.length|0,1)[0];o.push(p)}o.sort(()=>Math.random()-.5);C.lock=0;$('cw').innerHTML=`<button id="card" data-c="say" style="max-height:260px;min-height:200px" aria-label="다시 듣기"><span class="f" lang="${L[l].c}">${word(l,i)}</span>${SPK.replace('<svg','<svg style="width:28px"')}</button><div class="op">${o.map(j=>`<button data-o="${j}">${W[j].ko}</button>`).join('')}</div>`}
 if(auto)sayW(l,i)}
$('cw').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{l,q}=C,i=q[0],d=b.dataset;
 if(d.e){d.e=='quiz'?cards(l,C.all,'quiz',C.re):d.e=='miss'?cards(l,[...C.miss],'card',C.re):d.e=='again'?cards(l,C.all,'card',C.re):close();return}
 if(d.c=='say')return sayW(l,i);if(b.id=='card'){C.flip=!C.flip;return card()}
 if(d.c=='ok'){learn(l,i,1);q.shift();C.ok++;C.flip=false;return card(true)}if(d.c=='no'){C.miss.add(i);q.push(q.shift());C.flip=false;if(q.length==1){C.flip=true}return card(true)}
 if(d.o!=null&&!C.lock){C.lock=1;const r=+d.o==i;$('cw').querySelectorAll('[data-o]').forEach(z=>{if(+z.dataset.o==i)z.classList.add('good');else if(z==b)z.classList.add('wrong')});learn(l,i,r);if(r)C.ok++;else C.miss.add(i);const me=C;setTimeout(()=>{if(C!=me)return;q.shift();card(true)},r?700:1700)}};
function cend(){const m=[...C.miss];hush();$('cc').textContent=`${C.n}/${C.n}`;$('cw').innerHTML=`<div class="sheet" style="border-radius:28px;padding:22px"><h2>${C.m=='quiz'?`${C.n}개 가운데 ${C.ok}개를 맞혔어요`:`단어 ${C.n}개를 넘겼어요`}</h2><p class="mute">${m.length?`헷갈린 단어 ${m.length}개`:'모두 잘 알고 있어요!'}</p>${m.map(i=>`<div class="ck" style="grid-template-columns:minmax(0,1fr)"><span><b lang="${L[C.l].c}">${word(C.l,i)}</b> <span class="mute">${W[i].ko}</span></span></div>`).join('')}</div><div class="op">${C.m=='card'?'<button data-e="quiz">퀴즈로 확인하기</button>':'<button data-e="again">카드로 다시 보기</button>'}${m.length?'<button data-e="miss">헷갈린 단어만 다시</button>':''}<button data-e="home">끝내기</button></div>`}

/* 역할 대화. me: 내가 맡은 쪽(0/1), hint: 외국어 문장을 보고 말하기 */
let T={};
function role(l,i,me=1,hint=1){hush();stop();setTab(l);T={l,g:G[i],me,hint,k:-1,sc:[],id:Math.random()};only('role');$('role').className=l;$('rt').textContent=G[i].t;$('ru').textContent=`${LV[G[i].v]} · ${D.u[G[i].a][0]}`;
 $('rl0').innerHTML=K.map(x=>`<button data-l="${x}" aria-pressed="${x==l}">${L[x].n}</button>`).join('');setup()}
function setup(){const g=T.g;$('ri').style.width='0';$('rc').textContent=`0/6`;$('rb').innerHTML='';$('ra').innerHTML=`<p class="mute">내 역할을 고르세요</p><div class="seg">${g.who.map((w,k)=>`<button data-me="${k}" aria-pressed="${k==T.me}">${esc(w)}</button>`).join('')}</div><p class="mute">어떻게 할까요?</p><div class="seg"><button data-h="1" aria-pressed="${T.hint==1}">문장 보고 말하기</button><button data-h="0" aria-pressed="${T.hint==0}">뜻만 보고 말하기</button></div><button class="main j" data-r="go">시작하기</button><button data-r="all">먼저 대화 전체 듣기</button>`}
const bub=(i,k,o={})=>{const{l}=T,x=X[i],mine=k%2==T.me;return`<div class="bub ${mine?'mine':''}" data-b="${k}"><small>${esc(T.g.who[k%2])}</small>${o.hide?`<p class="t">${x.ko}</p><p class="k">뜻을 보고 ${L[l].n}로 말해 보세요.</p>`:`<p class="t" lang="${L[l].c}">${sent(l,i,o.g)}</p>${x[l][2]?`<p class="k">${x[l][2]}</p>`:''}<p class="k">${x.ko}</p>`}${o.note||''}</div>`};
const addB=h=>{$('rb').insertAdjacentHTML('beforeend',h);$('rb').lastElementChild.scrollIntoView({block:'nearest'})};
const sayR=(k,f)=>{const i=T.g.q[k];vp=k%2?1.05:.8;sayS(T.l,i);vp=1;done=f};
function nextL(){hush();stop();T.k++;const{g,k,l}=T;$('ri').style.width=k/6*100+'%';$('rc').textContent=`${Math.min(6,k+1)}/6`;if(k>=6)return endR();const id=T.id;
 if(k%2!=T.me){addB(bub(g.q[k],k));$('ra').innerHTML=`<p class="mute">${esc(g.who[k%2])}의 말을 들어 보세요.</p><div class="r"><button data-r="rep">${SPK}다시 듣기</button><button class="main j" data-r="next" style="flex:1;width:auto">계속</button></div>`;sayR(k,()=>setTimeout(()=>{if(T.id==id&&T.k==k)nextL()},700))}
 else{addB(bub(g.q[k],k,{hide:!T.hint}));mine()}}
function mine(m=''){$('ra').innerHTML=`<p id="rm" role="status">${m||'내 차례예요. 대답해 보세요.'}</p>${SR?`<button id="rmic" class="j" data-r="mic">${MIC}눌러서 말하기</button>`:''}<div class="r"><button data-r="rep">${SPK}듣기</button>${T.hint||T.shown?'':'<button data-r="show">문장 보기</button>'}<button data-r="skip" style="flex:1">${SR?'채점 없이 넘어가기':'말했어요, 다음'}</button></div>`}
function redraw(o){const{k,g}=T;$('rb').querySelector(`[data-b="${k}"]`).outerHTML=bub(g.q[k],k,o);$('rb').lastElementChild.scrollIntoView({block:'nearest'})}
function gotL(p){const{l,g,k}=T,i=g.q[k],t=day(),o=S.p[l][i];T.sc[k]=p;T.shown=0;S.p[l][i]=[o?Math.max(o[0],p):p,t,(o?.[2]||0)+(o?.[1]==t?0:1)];const a=lg(l);if(!a.s.includes(i)){a.s.push(i);S.days[t]=(S.days[t]||0)+1}save()}
function micR(){if(rec){try{rec.stop()}catch{}return}hush();const r=new SR,{id,k,l,g}=T;let H=[],er='';r.lang=L[l].c;r.interimResults=true;r.maxAlternatives=5;r.onresult=e=>{const Q=[...e.results];H=[Q.map(x=>x[0].transcript).join(' '),...Q.flatMap(x=>[...x].map(a=>a.transcript))];if($('rm'))$('rm').textContent=H[0]};r.onerror=e=>{er=e.error};
 r.onend=()=>{if(rec==r)rec=null;if(T.id!=id||T.k!=k)return;if(!H.length)return mine(/not-allowed|service|audio/.test(er)?'마이크를 쓸 수 없어요. 주소창 옆 설정에서 허용하거나 채점 없이 넘어가세요.':er=='network'?'인터넷 연결을 확인하고 다시 눌러 주세요.':'소리를 듣지 못했어요. 다시 말해 보세요.');
  const s=grade(l,X[g.q[k]][l],H);if(s.p<0)return mine('소리를 듣지 못했어요. 다시 말해 보세요.');T.shown=1;redraw({g:s,note:`<p class="k"><b>${s.p}점</b> 들린 말: ${esc(s.h)}</p>`});if(s.p>=70){gotL(s.p);$('ra').innerHTML=`<p role="status" class="j" style="font-size:22px">${s.p>=90?'아주 정확해요!':'잘했어요!'}</p><button class="main j" data-r="next">계속</button>`;setTimeout(()=>{if(T.id==id&&T.k==k)nextL()},1600)}else mine(`${s.p}점이에요. 빨간 부분을 듣고 한 번 더 해 볼까요?`)};
 rec=r;try{r.start();$('rmic').innerHTML=MIC+'듣고 있어요 (누르면 끝)';$('rmic').classList.add('live');$('rm').textContent='지금 말해 보세요.';setTimeout(()=>{if(rec==r)try{r.stop()}catch{}},12000)}catch{rec=null}}
function endR(){const{l,g}=T,s=T.sc.filter(v=>v>=0),a=s.length?Math.round(s.reduce((x,y)=>x+y)/s.length):-1,o=S.dl[l][g.i];S.dl[l][g.i]=[Math.max(a,o?.[0]??-1),day(),(o?.[2]||0)+1];save();const n=G[(g.i+1)%G.length]&&G.filter(x=>x.v==g.v),nx=n[(n.indexOf(g)+1)%n.length];
 $('ra').innerHTML=`<p class="j" style="font-size:24px">대화를 끝냈어요${a>=0?`. 평균 ${a}점`:''}</p>${T.hint?'<button class="main j" data-r="hard">이번엔 뜻만 보고 하기</button>':'<button class="main j" data-r="swap">역할 바꿔서 하기</button>'}<div class="r">${T.hint?'<button data-r="swap" style="flex:1">역할 바꾸기</button>':'<button data-r="again" style="flex:1">다시 하기</button>'}<button data-n="${nx.i}" style="flex:1">다음 대화</button></div><details><summary>표현 살펴보기</summary>${g.q.map(i=>row(l,i)).join('')}</details>`}
function hearAll(){hush();$('rb').innerHTML='';const id=T.id;let k=0;$('ra').innerHTML='<p class="mute">대화 전체를 들려주고 있어요.</p><button class="main j" data-r="set">멈추고 시작하기</button>';const go=()=>{if(T.id!=id||T.hear!=1)return;if(k>=6){T.hear=0;$('ra').innerHTML='<button class="main j" data-r="set">이제 내가 해 보기</button><button data-r="all">다시 듣기</button>';return}const c=k++;addB(bub(T.g.q[c],c));sayR(c,()=>setTimeout(go,600))};T.hear=1;go()}
$('ra').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.say||d.star||d.big)return rowClick(e);if(d.me!=null){T.me=+d.me;return setup()}if(d.h!=null){T.hint=+d.h;return setup()}if(d.n)return role(T.l,+d.n,T.me,T.hint);
 switch(d.r){case'go':T.hear=0;$('rb').innerHTML='';T.k=-1;T.sc=[];return nextL();case'all':return hearAll();case'set':hush();T.hear=0;return setup();case'next':return nextL();case'rep':return sayR(T.k,null);case'show':T.shown=1;redraw({});return mine();case'skip':gotL(-1);redraw({});return nextL();case'mic':return micR();case'hard':return role(T.l,T.g.i,T.me,0);case'swap':return role(T.l,T.g.i,1-T.me,T.hint);case'again':return role(T.l,T.g.i,T.me,T.hint)}};
$('rl0').onclick=e=>{const b=e.target.closest('[data-l]');if(b&&b.dataset.l!=T.l)role(b.dataset.l,T.g.i,T.me,T.hint)};
new ResizeObserver(()=>{$('rb').scrollTop=1e6}).observe($('ra'));$('rq').innerHTML=XX;$('rq').onclick=()=>{T={};close()};

/* 번역: 쓴 언어를 알아내 나머지 언어로. MyMemory가 안 되면 Chrome의 내장 번역, 그래도 안 되면 Google 번역 링크 */
const VI=/[ăâđêôơưàảãáạằẳẵắặầẩẫấậèẻẽéẹềểễếệìỉĩíịòỏõóọồổỗốộờởỡớợùủũúụừửữứựỳỷỹýỵ]/i;
const VW=/\b(toi|ban|khong|cam on|xin|muon|duoc|nha|bao nhieu|o dau|anh|chi)\b/i;
const detect=t=>/[가-힣ㄱ-ㅎ]/.test(t)?'ko':/[ぁ-ヶ]/.test(t)?'ja':/\p{Script=Han}/u.test(t)?'zh':VI.test(t)||VW.test(t)?'vi':/[a-z]/i.test(t)?'en':null;
const glink=(s,t,x)=>`https://translate.google.com/?sl=${s=='zh'?'zh-CN':s}&tl=${TL[t][1]}&text=${encodeURIComponent(x)}&op=translate`;
const dec=s=>new DOMParser().parseFromString(s,'text/html').documentElement.textContent;
async function online(x,s,t){const c=new AbortController,h=setTimeout(()=>c.abort(),9000);try{const r=await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(x)}&langpair=${encodeURIComponent(TL[s][1]+'|'+TL[t][1])}`,{signal:c.signal}),j=await r.json(),o=j?.responseData?.translatedText;if(+j.responseStatus!=200||!o||/MYMEMORY WARNING|INVALID|QUERY LENGTH/i.test(o))throw 0;return dec(o)}finally{clearTimeout(h)}}
async function local(x,s,t){if(!window.Translator)throw 0;const o={sourceLanguage:TL[s][3],targetLanguage:TL[t][3]};if(await Translator.availability(o)=='unavailable')throw 0;return(await Translator.create(o)).translate(x)}
const js=u=>new Promise((r,f)=>{const s=document.createElement('script');s.src=u;s.onload=r;s.onerror=f;document.head.append(s)});
let pyP=null,kuP=null;
const rbs=a=>a.map(([t,p])=>`<span class="rb"><i aria-hidden="true">${esc(p)}</i><span>${esc(t)}</span></span>`).join('');
async function pinyin(t){pyP??=js('speak5-dict/pinyin-pro.js').catch(e=>{pyP=null;throw e});await pyP;const a=pinyinPro.pinyin(t,{type:'all'}),o=[];for(const x of a)x.isZh?o.push([x.origin,x.pinyin]):o.length?o.at(-1)[0]+=x.origin:o.push([x.origin,'']);return rbs(o)}
/* 가타카나 발음 → 로마자 */
const KA={};'a i u e o|ka ki ku ke ko|sa shi su se so|ta chi tsu te to|na ni nu ne no|ha hi fu he ho|ma mi mu me mo|ra ri ru re ro|ga gi gu ge go|za ji zu ze zo|da ji zu de do|ba bi bu be bo|pa pi pu pe po|ya yu yo wa o n'.split('|').join(' ').split(' ').forEach((r,i)=>KA[[...'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモラリルレロガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポヤユヨワヲン'][i]]=r);KA['ヴ']='vu';
function rom(s){let o='',d=0;for(let i=0;i<s.length;i++){const c=s[i],n=s[i+1];if(c=='ッ'){d=1;continue}if(c=='ー'){o=o.replace(/[aeiou]$/,v=>({a:'ā',i:'ī',u:'ū',e:'ē',o:'ō'})[v]);continue}let r=KA[c];if(!r){o+=/[ァ-ヶ]/.test(c)?'':c;continue}const sm={'ャ':'ya','ュ':'yu','ョ':'yo','ァ':'a','ィ':'i','ェ':'e','ォ':'o'}[n];if(sm){r=sm[0]=='y'?(/^(sh|ch|j)/.test(r)?r.slice(0,-1)+sm[1]:r.slice(0,-1)+sm):r.slice(0,-1)+sm;i++}if(d){r=(r.startsWith('ch')?'t':r[0])+r;d=0}if(c=='ン'&&/[アイウエオヤユヨ]/.test(n||''))r="n'";o+=r}return o.replace(/ou|oo/g,'ō').replace(/uu/g,'ū')}
async function romaji(t){kuP??=js('speak5-dict/kuromoji.js').then(()=>new Promise((r,f)=>kuromoji.builder({dicPath:'speak5-dict/'}).build((e,k)=>e?f(e):r(k)))).catch(e=>{kuP=null;throw e});const k=await kuP,o=[];for(const w of k.tokenize(t)){if(w.pos=='記号'&&o.length){o.at(-1)[0]+=w.surface_form;o.cut=1;continue}const p=w.pronunciation||w.reading||w.surface_form.replace(/[ぁ-ゖ]/g,c=>String.fromCharCode(c.charCodeAt(0)+96));const j=o.length&&!o.cut&&(w.pos=='助動詞'&&!/^(です|だ)$/.test(w.surface_form)||w.pos_detail_1=='接続助詞'&&/^[てで]$/.test(w.surface_form)||w.pos_detail_1=='接尾');if(j){o.at(-1)[0]+=w.surface_form;o.at(-1)[2]+=p}else o.push([w.surface_form,'',p]);o.cut=0}return rbs(o.map(([a,,p])=>[a,rom(p)]))}
let TR=0,hist=[];try{hist=JSON.parse(localStorage.getItem(KEY+'hist'))||[]}catch{}
const bi=s=>{s=s.replace(/[^가-힣a-z0-9\p{Script=Han}ぁ-ヶ]/giu,'').toLowerCase();const o=new Set;for(let i=0;i<s.length-1;i++)o.add(s.slice(i,i+2));return o};
const near=(t,s)=>{const a=bi(t),f=s=='ko'?x=>x.ko:K.includes(s)?x=>x[s][0]:null;if(!f||!a.size)return[];return X.map(x=>{const b=bi(f(x));let n=0;a.forEach(z=>b.has(z)&&n++);return[2*n/(a.size+b.size||1),x.i]}).filter(z=>z[0]>=.42).sort((p,q)=>q[0]-p[0]).slice(0,2).map(z=>z[1])};
const det=()=>{const t=$('ti').value.trim(),s=t&&detect(t);$('td').textContent=s?`${TL[s][0]}로 쓰셨어요 → ${Object.keys(TL).filter(x=>x!=s&&(s=='ko'||x=='ko')).map(x=>TL[x][0]).join('·')}`:''};
$('ti').oninput=det;$('tx0').onclick=()=>{$('ti').value='';$('to').innerHTML=$('tb').innerHTML='';det();$('ti').focus()};
function trHome(){$('tm').hidden=!SR;$('th').innerHTML=hist.length?`<h3 style="margin:14px 0 4px">최근 번역</h3><div class="seg">${hist.map((t,i)=>`<button data-hi="${i}">${esc(t)}</button>`).join('')}</div>`:''}
$('th').onclick=e=>{const b=e.target.closest('[data-hi]');if(b){$('ti').value=hist[b.dataset.hi];det();trGo();scrollTo(0,0)}};
async function trGo(){const x=$('ti').value.trim();if(!x)return $('ti').focus();const s=detect(x);if(!s)return note('번역할 문장을 써 주세요.');det();const me=++TR,ts=s=='ko'?['en','zh','ja','vi']:['ko',...['en','zh','ja','vi'].filter(t=>t!=s)];hist=[x,...hist.filter(h=>h!=x)].slice(0,8);try{localStorage.setItem(KEY+'hist',JSON.stringify(hist))}catch{}
 const nr=near(x,s);$('tb').innerHTML=nr.length?`<h3 style="margin-top:10px">앱에 있는 비슷한 표현</h3>${nr.map(i=>`<div style="padding-block:6px"><p>${X[i].ko}</p>${K.map(a=>`<div class="r" style="flex-wrap:nowrap"><button class="ic" data-ns="${a},${i}" aria-label="${L[a].n} 듣기">${SPK}</button><span lang="${L[a].c}" style="font-weight:600;line-height:1.6">${sent(a,i)}</span></div>`).join('')}</div>`).join('')}`:'';
 $('to').innerHTML=ts.map(t=>`<div class="tr" id="tr-${t}"><p class="h">${TL[t][0]}</p><p class="t" lang="${TL[t][2]}">번역하는 중…</p><div class="r"><button data-ts="${t}">${SPK}듣기</button><button data-tc="${t}">복사</button><button data-tg="${t}">크게 보기</button>${t=='ja'?'<button data-tj="1">발음 보기 (처음 한 번 17MB)</button>':''}<a class="btn" target="_blank" rel="noopener" href="${esc(glink(s,t,x))}">Google 번역에서 보기</a></div></div>`).join('');trHome();
 const long=new TextEncoder().encode(x).length>480;
 await Promise.all(ts.map(async t=>{let r=null;try{if(long)throw 0;r=await online(x,s,t)}catch{try{r=await local(x,s,t)}catch{}}if(me!=TR)return;const p=$('tr-'+t).querySelector('.t');p.dataset.v=r||'';p.textContent=r||(long?'문장이 길어요. 나눠 쓰거나 Google 번역에서 봐 주세요.':'지금은 번역하지 못했어요. Google 번역에서 봐 주세요.');
  if(r&&t=='zh')try{const h=await pinyin(r);if(me==TR)p.innerHTML=h}catch{}if(r&&t=='ja'&&kuP)roma(p,r)}))}
const roma=async(p,r)=>{const me=TR;try{const h=await romaji(r);if(me==TR){p.innerHTML=h;p.closest('.tr').querySelector('[data-tj]')?.remove()}}catch{note('발음을 불러오지 못했어요. 잠시 뒤 다시 눌러 주세요.')}};
$('tg').onclick=trGo;$('tb').onclick=e=>{const b=e.target.closest('[data-ns]');if(b){const[a,i]=b.dataset.ns.split(',');sayS(a,+i)}};
$('to').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const p=b.closest('.tr').querySelector('.t'),v=p.dataset.v;if(!v)return;const d=b.dataset;if(d.ts)say(d.ts,v,'',0,note);else if(d.tg)big(d.tg,v,p.innerHTML,$('ti').value.trim(),()=>say(d.tg,v,'',0,note));else if(d.tc){try{await navigator.clipboard.writeText(v);b.textContent='복사했어요';setTimeout(()=>b.textContent='복사',1500)}catch{note('복사하지 못했어요. 글자를 길게 눌러 복사해 주세요.')}}else if(d.tj){b.textContent='발음 준비 중…';await roma(p,v);if(b.isConnected)b.textContent='발음 보기'}};
let tr=null;$('tm').onclick=()=>{if(tr){tr.stop();return}hush();const r=new SR;r.lang='ko-KR';r.interimResults=true;r.onresult=e=>{$('ti').value=[...e.results].map(x=>x[0].transcript).join(' ');det()};r.onerror=e=>{if(e.error!='aborted')note(/not-allowed/.test(e.error)?'마이크를 허용해 주세요.':'소리를 듣지 못했어요. 다시 눌러 주세요.')};r.onend=()=>{tr=null;$('tm').textContent='말로 쓰기';if($('ti').value.trim())trGo()};tr=r;try{r.start();$('tm').textContent='한국어로 말하세요 (누르면 끝)'}catch{tr=null}};

/* 오프라인 저장: 앱과 지금 언어의 음성을 기기에 담아 둔다 */
if('serviceWorker'in navigator&&'caches'in window){navigator.serviceWorker.register('speak5-sw.js').then(()=>{$('off').hidden=false}).catch(()=>{});let busy=0;
 $('offb').onclick=async()=>{if(busy){busy=2;return}const l=tab;busy=1;$('offb').textContent='멈추기';try{const c=await caches.open('speak5-v8'),u=['speak5.html','speak5.js?v=8','speak5-icon.png'];if(l!='en'){X.forEach(x=>u.push(sf(l,x.i)));W.forEach(x=>u.push(wf(l,x.i)))}
  let n=0,bad=0;const one=async()=>{while(u.length&&busy==1){const f=u.shift();try{if(!await c.match(f)){const r=await fetch(f);if(!r.ok)throw 0;await c.put(f,r)}}catch{bad++}n++;if(n%10==0||!u.length)$('offs').textContent=`${L[l].n} 저장 중 ${n}개, 남은 파일 ${u.length}개`}};await Promise.all([1,2,3,4,5,6].map(one));
  $('offs').textContent=busy==2?'저장을 멈췄어요. 다시 누르면 이어서 저장합니다.':bad?`${bad}개를 저장하지 못했어요. 다시 누르면 이어서 저장합니다.`:`${L[l].n} 저장 완료. 인터넷 없이도 듣고 볼 수 있어요.`}catch{$('offs').textContent='이 기기에는 저장하지 못했어요. 저장 공간을 확인해 주세요.'}busy=0;$('offb').textContent='이 언어 저장하기'}}
setSpd(spd);home();save();
/* 홈 화면에 추가, 카카오톡 안에서는 Chrome으로 */
{const ua=navigator.userAgent,app=matchMedia('(display-mode:standalone)').matches||navigator.standalone;let ask=null;
 if(/KAKAOTALK/i.test(ua)){$('kko').hidden=false;$('add').hidden=true;$('ext').href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href.split('#')[0])}else if(app)$('add').hidden=true;
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});addEventListener('appinstalled',()=>{$('add').hidden=true});
 $('inst').onclick=async()=>{if(ask){const a=ask;ask=null;a.prompt();const c=await a.userChoice;if(c.outcome=='accepted')$('add').hidden=true;return}
  $('how').textContent=/iPhone|iPad/.test(ua)?'아래쪽 공유 버튼을 누르고 "홈 화면에 추가"를 고르세요.':/Android/.test(ua)?'오른쪽 위 메뉴(⋮)를 누르고 "홈 화면에 추가" 또는 "앱 설치"를 고르세요.':'휴대폰 Chrome에서 이 주소를 열고 다시 눌러 주세요.'}}
/* 마이크 허용 뒤 새로고침되어도 하던 문장으로 복귀 */
try{const p=JSON.parse(localStorage.getItem(KEY+'pos'));if(p&&L[p.l]&&p.q?.every(i=>X[i])&&Date.now()-p.t<6e5){open(p.l,p.q,p.k,p.run);hush()}}catch{}
/* 아이콘을 길게 눌러 나오는 바로가기 */
const jump=()=>{const h=location.hash.slice(1);if(!h)return;history.replaceState(null,'',location.pathname);if(L[h]){setTab(h);close();const c=todayN(h),g=goal(h);open(h,queue(h,c<g?g-c:g))}else if(h=='word'||h=='tr'||h=='rev'){close();go(h)}};addEventListener('hashchange',jump);jump();

}
