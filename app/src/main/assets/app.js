let DB,activeSection='All hymns',currentHymn=null;
let favorites=new Set(JSON.parse(localStorage.getItem('elcz-favs')||'[]').map(String)),fontSize=18,showFav=false;
const $=id=>document.getElementById(id);
const hymns=()=>Array.isArray(DB?.hymns)?DB.hymns:[];
const sortedHymns=()=>[...hymns()].sort((a,b)=>a.number-b.number);
const sectionFor=h=>h?.section||DB.sections.find(s=>h.number>=s.from&&h.number<=s.to)?.name||'Hymns';
const hymnByNumber=n=>hymns().find(h=>Number(h.number)===Number(n));
const recentNumber=()=>localStorage.getItem('elcz-recent');
try{
 DB=JSON.parse(AndroidHymns.getHymnsJson());
 if(!Array.isArray(DB.hymns)||!Array.isArray(DB.sections))throw new Error('Invalid hymn data format');
 $('availableCount').textContent=hymns().length;
 $('recentSubtitle').textContent=recentNumber()?'Hymn '+recentNumber():'Continue reading';
 renderHomeSections();renderChips();render();
}catch(error){console.error(error);$('homeSections').textContent='Hymn data could not be loaded.'}
function renderHomeSections(){
 const host=$('homeSections');host.innerHTML='';
 const sections=DB.sections;
 sections.slice(0,3).forEach((s,i)=>{
  const card=document.createElement('button');card.className='section-card';
  const icon=document.createElement('span');icon.className='book-icon';icon.textContent='♧';
  const name=document.createElement('b');name.textContent=s.name;
  const range=document.createElement('small');range.textContent=s.from+' – '+s.to;
  card.append(icon,name,range);card.onclick=()=>showBrowse(s.name);host.append(card);
 });
 $('sectionDots').innerHTML=sections.slice(0,3).map((s,i)=>'<span></span>').join('');
}
function renderChips(){
 const host=$('sectionChips');host.innerHTML='';
 ['All hymns',...DB.sections.map(s=>s.name)].forEach(name=>{
  const b=document.createElement('button');b.className='chip'+(name===activeSection?' active':'');
  b.textContent=name==='All hymns'?'All sections':name;
  b.onclick=()=>{activeSection=name;renderChips();render()};
  host.append(b);
 });
}
function hymnText(h){return (h.verses||[]).map(v=>(v.lines||[]).join(' ')).join(' ').toLowerCase()}
function render(){
 const q=$('search').value.trim().toLowerCase();let items=sortedHymns();
 if(!showFav&&activeSection!=='All hymns')items=items.filter(h=>sectionFor(h)===activeSection);
 if(showFav)items=items.filter(h=>favorites.has(String(h.number)));
 if(q)items=items.filter(h=>String(h.number).includes(q)||String(h.title||'').toLowerCase().includes(q)||hymnText(h).includes(q));
 $('resultTitle').textContent=q?'Search results':(showFav?'Favourites':activeSection==='All hymns'?'All Hymns':activeSection);
 $('resultCount').textContent=items.length+' hymns';
 const out=$('results');out.innerHTML='';
 if(!items.length){out.innerHTML='<div class="empty">No matching hymns found. Try another word or number.</div>';return}
 items.forEach(h=>{
  const excerpt=(h.verses||[]).flatMap(v=>v.lines||[]).join(' ').replace(/\s+/g,' ').slice(0,110);
  const card=document.createElement('button');card.className='result';
  const num=document.createElement('span');num.className='num';num.textContent=h.number;
  const info=document.createElement('span');info.className='rinfo';
  const title=document.createElement('b');title.textContent='Hymn '+h.number+' · '+(h.title||'Untitled');
  const small=document.createElement('small');small.textContent=excerpt+(excerpt.length>=110?'…':'');
  info.append(title,small);const arrow=document.createElement('span');arrow.className='arrow';arrow.textContent=favorites.has(String(h.number))?'♥':'›';
  card.append(num,info,arrow);card.onclick=()=>openHymn(h.number);out.append(card);
 });
}
function showBrowse(section='All hymns',favourites=false){
 showFav=favourites;activeSection=section;$('homeView').classList.remove('hidden');
 $('browseArea').classList.remove('hidden');$('homeSections').scrollIntoView({block:'nearest'});
 $('browseArea').scrollIntoView({behavior:'smooth',block:'start'});
 renderChips();render();setNav(favourites?'navFavourites':section==='All hymns'?'navHymns':'navSections');
}
function showHome(){closeReader();$('browseArea').classList.add('hidden');$('searchPanel').classList.add('hidden');$('homeView').classList.remove('hidden');setNav('navHome');window.scrollTo(0,0)}
function setNav(id){['navHome','navHymns','navFavourites','navSections'].forEach(n=>$(n).classList.toggle('active',n===id))}
function openHymn(number){
 const h=hymnByNumber(number);if(!h)return;currentHymn=Number(h.number);
 localStorage.setItem('elcz-recent',String(h.number));$('recentSubtitle').textContent='Hymn '+h.number;
 $('readerTitle').textContent=h.title||('Hymn '+h.number);$('pageLabel').textContent='Hymn '+h.number+' · '+sectionFor(h);
 $('pageText').textContent=(h.verses||[]).map(v=>' '+v.number+'\n'+(v.lines||[]).join('\n')).join('\n\n');
 $('pageText').style.fontSize=fontSize+'px';$('saveFav').textContent=favorites.has(String(h.number))?'♥ Saved':'♡ Save';
 $('homeView').classList.add('hidden');$('reader').classList.remove('hidden');
 $('prevPage').disabled=!hymnByNumber(h.number-1);$('nextPage').disabled=!hymnByNumber(h.number+1);window.scrollTo(0,0);
}
function closeReader(){$('reader').classList.add('hidden');$('homeView').classList.remove('hidden')}
function adjacentHymn(d){if(currentHymn!==null)openHymn(currentHymn+d)}
function shareCurrentHymn(){
 const h=hymnByNumber(currentHymn);if(!h)return;
 const lyrics=(h.verses||[]).map(v=>'Verse '+v.number+'\n'+(v.lines||[]).join('\n')).join('\n\n');
 const share='Nziyo dzeELCZ\nHymn '+h.number+': '+h.title+'\n\n'+lyrics;
 if(window.AndroidHymns?.shareText)AndroidHymns.shareText('Hymn '+h.number+' - '+h.title,share);
 else if(navigator.share)navigator.share({title:'Hymn '+h.number+' - '+h.title,text:share}).catch(()=>{});
 else{const a=document.createElement('textarea');a.value=share;document.body.append(a);a.select();document.execCommand('copy');a.remove();alert('Hymn copied.')};
}
$('quickAll').onclick=()=>showBrowse();
$('quickSections').onclick=()=>{$('browseArea').classList.remove('hidden');$('sectionChips').scrollIntoView({behavior:'smooth'});setNav('navSections')};
$('quickFavourites').onclick=()=>showBrowse('All hymns',true);
$('quickRecent').onclick=()=>{const n=recentNumber();if(n&&hymnByNumber(n))openHymn(Number(n));else showBrowse()};
$('viewAllSections').onclick=()=>{$('browseArea').classList.remove('hidden');$('sectionChips').scrollIntoView({behavior:'smooth'});setNav('navSections')};
$('navHome').onclick=showHome;$('navHymns').onclick=()=>showBrowse();$('navFavourites').onclick=()=>showBrowse('All hymns',true);
$('navSections').onclick=()=>{$('browseArea').classList.remove('hidden');$('sectionChips').scrollIntoView({behavior:'smooth'});setNav('navSections')};
$('menuBtn').onclick=showHome;
$('searchToggle').onclick=()=>{$('searchPanel').classList.toggle('hidden');if(!$('searchPanel').classList.contains('hidden')){$('search').focus();$('searchPanel').scrollIntoView({behavior:'smooth',block:'start'})}};
$('moreBtn').onclick=()=>showBrowse('All hymns',true);
$('search').addEventListener('input',()=>{showFav=false;activeSection='All hymns';$('browseArea').classList.remove('hidden');renderChips();render()});
$('clearSearch').onclick=()=>{$('search').value='';render()};
$('sectionsBtn').onclick=()=>$('sectionChips').scrollIntoView({behavior:'smooth',block:'center'});
$('shareSong').onclick=shareCurrentHymn;$('backBtn').onclick=closeReader;
$('smaller').onclick=()=>{$('pageText').style.fontSize=(fontSize=Math.max(14,fontSize-1))+'px'};
$('larger').onclick=()=>{$('pageText').style.fontSize=(fontSize=Math.min(26,fontSize+1))+'px'};
$('saveFav').onclick=()=>{
 if(currentHymn===null)return;const n=String(currentHymn);
 favorites.has(n)?favorites.delete(n):favorites.add(n);
 localStorage.setItem('elcz-favs',JSON.stringify([...favorites]));
 $('saveFav').textContent=favorites.has(n)?'♥ Saved':'♡ Save';
};
$('prevPage').onclick=()=>adjacentHymn(-1);$('nextPage').onclick=()=>adjacentHymn(1);
let swipeStartX=0,swipeStartY=0;
$('pageText').addEventListener('touchstart',e=>{if(e.touches.length!==1)return;swipeStartX=e.touches[0].clientX;swipeStartY=e.touches[0].clientY},{passive:true});
$('pageText').addEventListener('touchend',e=>{if(e.changedTouches.length!==1)return;const dx=e.changedTouches[0].clientX-swipeStartX,dy=e.changedTouches[0].clientY-swipeStartY;if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.3)return;adjacentHymn(dx<0?1:-1)},{passive:true});
