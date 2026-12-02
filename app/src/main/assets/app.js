let DB,activeSection='All hymns',currentHymn=null;
let favorites=new Set(JSON.parse(localStorage.getItem('elcz-favs')||'[]').map(String)),fontSize=18,showFav=false;
const $=id=>document.getElementById(id);
const hymns=()=>Array.isArray(DB?.hymns)?DB.hymns:[];
const sortedHymns=()=>[...hymns()].sort((a,b)=>a.number-b.number);
const sectionFor=h=>h?.section||DB.sections.find(s=>h.number>=s.from&&h.number<=s.to)?.name||'Hymns';
const hymnByNumber=n=>hymns().find(h=>Number(h.number)===Number(n));
try{
  DB=JSON.parse(AndroidHymns.getHymnsJson());
  if(!Array.isArray(DB.hymns)||!Array.isArray(DB.sections))throw new Error('The hymn data does not use the new hymns format.');
  $('availableCount').textContent=hymns().length;
  $('sectionCount').textContent=DB.sections.length;
  renderChips();render();
}catch(error){
  console.error('Unable to load hymn data:',error);
  $('results').textContent='The hymn data could not be loaded. Please check hymns.json and reinstall the app.';
}
function renderChips(){
  const host=$('sectionChips');host.innerHTML='';
  ['All hymns',...DB.sections.map(s=>s.name)].forEach(name=>{
    const b=document.createElement('button');b.className='chip'+(name===activeSection?' active':'');
    b.textContent=name==='All hymns'?'All sections':name;
    b.onclick=()=>{activeSection=name;renderChips();render()};host.append(b);
  });
  $('allSongsTab').classList.toggle('active',!showFav);
  $('allSongsTab').setAttribute('aria-selected',String(!showFav));
  $('favouritesTab').classList.toggle('active',showFav);
  $('favouritesTab').setAttribute('aria-selected',String(showFav));
  $('favouriteCount').textContent=favorites.size;
  $('sectionChips').classList.toggle('hidden',showFav);
  $('sectionsBtn').classList.toggle('hidden',showFav);
}
function hymnText(h){
  return (h.verses||[]).map(v=>(v.lines||[]).join(' ')).join(' ').toLowerCase();
}
function render(){
  const q=$('search').value.trim().toLowerCase();
  let items=sortedHymns();
  if(!showFav&&activeSection!=='All hymns')items=items.filter(h=>sectionFor(h)===activeSection);
  if(showFav)items=items.filter(h=>favorites.has(String(h.number)));
  if(q)items=items.filter(h=>String(h.number).includes(q)||String(h.title||'').toLowerCase().includes(q)||hymnText(h).includes(q));
  $('resultTitle').textContent=q?'Search results':(showFav?'Favourites':(activeSection==='All hymns'?'All Songs':activeSection));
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
    info.append(title,small);
    const arrow=document.createElement('span');arrow.className='arrow';arrow.textContent=favorites.has(String(h.number))?'♥':'›';
    card.append(num,info,arrow);card.onclick=()=>openHymn(h.number);out.append(card);
  });
}
function openHymn(number){
  const h=hymnByNumber(number);if(!h)return;
  currentHymn=Number(h.number);
  $('readerTitle').textContent=h.title||('Hymn '+h.number);
  $('pageLabel').textContent='Hymn '+h.number+' · '+sectionFor(h);
  const text=(h.verses||[]).map(v=>{
    const lines=(v.lines||[]).join('\n');
    return ' '+v.number+'\n'+lines;
  }).join('\n\n');
  $('pageText').textContent=text;
  $('pageText').style.fontSize=fontSize+'px';
  $('saveFav').textContent=favorites.has(String(h.number))?'♥ Saved':'♡ Save';
  $('reader').classList.remove('hidden');$('results').classList.add('hidden');
  $('sectionChips').classList.add('hidden');$('toolbar').classList.add('hidden');
  $('prevPage').disabled=!hymnByNumber(h.number-1);
  $('nextPage').disabled=!hymnByNumber(h.number+1);
  window.scrollTo(0,0);
}
function closeReader(){
  $('reader').classList.add('hidden');$('results').classList.remove('hidden');
  $('sectionChips').classList.toggle('hidden',showFav);$('toolbar').classList.remove('hidden');
}
function adjacentHymn(direction){if(currentHymn!==null)openHymn(currentHymn+direction)}
function shareCurrentHymn(){
  const h=hymnByNumber(currentHymn);if(!h)return;
  const lyrics=(h.verses||[]).map(v=>'Verse '+v.number+'\n'+(v.lines||[]).join('\n')).join('\n\n');
  const share='Nziyo dzeELCZ\nHymn '+h.number+': '+h.title+'\n\n'+lyrics;
  if(window.AndroidHymns&&AndroidHymns.shareText)AndroidHymns.shareText('Hymn '+h.number+' - '+h.title,share);
  else if(navigator.share)navigator.share({title:'Hymn '+h.number+' - '+h.title,text:share}).catch(()=>{});
  else{const area=document.createElement('textarea');area.value=share;document.body.append(area);area.select();document.execCommand('copy');area.remove();alert('Hymn copied. You can now paste it into another app.')}
}
$('search').addEventListener('input',()=>{activeSection='All hymns';showFav=false;renderChips();render()});
$('clearSearch').onclick=()=>{$('search').value='';render()};
$('sectionsBtn').onclick=()=>$('sectionChips').scrollIntoView({behavior:'smooth',block:'center'});
$('allSongsTab').onclick=()=>{activeSection='All hymns';showFav=false;renderChips();render()};
$('favouritesTab').onclick=()=>{activeSection='All hymns';showFav=true;renderChips();render()};
$('favToggle').onclick=()=>{$('favouritesTab').click();$('results').scrollIntoView({behavior:'smooth'})};
$('shareSong').onclick=shareCurrentHymn;
$('backBtn').onclick=closeReader;
$('smaller').onclick=()=>{$('pageText').style.fontSize=(fontSize=Math.max(14,fontSize-1))+'px'};
$('larger').onclick=()=>{$('pageText').style.fontSize=(fontSize=Math.min(26,fontSize+1))+'px'};
$('saveFav').onclick=()=>{
  if(currentHymn===null)return;const n=String(currentHymn);
  favorites.has(n)?favorites.delete(n):favorites.add(n);
  localStorage.setItem('elcz-favs',JSON.stringify([...favorites]));
  $('saveFav').textContent=favorites.has(n)?'♥ Saved':'♡ Save';
  $('favouriteCount').textContent=favorites.size;
  if(showFav)render();
};
$('prevPage').onclick=()=>adjacentHymn(-1);
$('nextPage').onclick=()=>adjacentHymn(1);
let swipeStartX=0,swipeStartY=0;
$('pageText').addEventListener('touchstart',event=>{
  if(event.touches.length!==1)return;
  swipeStartX=event.touches[0].clientX;swipeStartY=event.touches[0].clientY;
},{passive:true});
$('pageText').addEventListener('touchend',event=>{
  if(event.changedTouches.length!==1)return;
  const dx=event.changedTouches[0].clientX-swipeStartX,dy=event.changedTouches[0].clientY-swipeStartY;
  if(Math.abs(dx)<60||Math.abs(dx)<Math.abs(dy)*1.3)return;
  adjacentHymn(dx<0?1:-1);
},{passive:true});
