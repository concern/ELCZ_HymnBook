let DB,activeSection='All hymns',currentPdfPage=null,currentHymn=null,favorites=new Set(JSON.parse(localStorage.getItem('elcz-favs')||'[]')),fontSize=18,showFav=false;
const $=id=>document.getElementById(id);const sectionFor=n=>DB.sections.find(s=>n>=s.from&&n<=s.to)?.name||'Hymns';
try {
  DB = JSON.parse(AndroidHymns.getHymnsJson());
  renderChips();
  render();
} catch (error) {
  console.error('Unable to load hymn data:', error);
  document.getElementById('results').textContent =
    'The hymn data could not be loaded. Please reinstall the app or check the hymn data file.';
}
function renderChips(){let host=$('sectionChips');host.innerHTML='';['All hymns',...DB.sections.map(s=>s.name)].forEach(name=>{let b=document.createElement('button');b.className='chip'+(name===activeSection?' active':'');b.textContent=name==='All hymns'?'All sections':name;b.onclick=()=>{activeSection=name;renderChips();render()};host.append(b)});$('allSongsTab').classList.toggle('active',!showFav);$('allSongsTab').setAttribute('aria-selected',String(!showFav));$('favouritesTab').classList.toggle('active',showFav);$('favouritesTab').setAttribute('aria-selected',String(showFav));$('favouriteCount').textContent=favorites.size;$('sectionChips').classList.toggle('hidden',showFav);$('sectionsBtn').classList.toggle('hidden',showFav)}
function render(){let q=$('search').value.trim().toLowerCase(),numbers=Array.from({length:294},(_,i)=>i+1);if(!showFav&&activeSection!=='All hymns'){let s=DB.sections.find(x=>x.name===activeSection);numbers=numbers.filter(n=>n>=s.from&&n<=s.to)}if(showFav)numbers=numbers.filter(n=>favorites.has(String(n)));if(q){if(/^\d+$/.test(q)){numbers=numbers.filter(n=>String(n).includes(q))}else{numbers=numbers.filter(n=>{let pg=DB.hymnPages[String(n)],p=DB.pages.find(x=>x.pdfPage===pg);return p&&p.text.toLowerCase().includes(q)})}}
$('resultTitle').textContent=q?'Search results':(showFav?'Favourites':(activeSection==='All hymns'?'All Songs':activeSection));$('resultCount').textContent=numbers.length+' hymns';let out=$('results');out.innerHTML='';if(!numbers.length){out.innerHTML='<div class="empty">No matching hymns found. Try another word or number.</div>';return}
for(let n of numbers.slice(0,160)){let pg=DB.hymnPages[String(n)],p=DB.pages.find(x=>x.pdfPage===pg),excerpt=p?p.text.replace(/\s+/g,' ').slice(0,110):'';let card=document.createElement('button');card.className='result';card.innerHTML='<span class="num">'+n+'</span><span class="rinfo"><b>Hymn '+n+' · '+sectionFor(n)+'</b><small>'+escapeHtml(excerpt)+(excerpt.length>=110?'…':'')+'</small></span><span class="arrow">'+(favorites.has(String(n))?'♥':'›')+'</span>';card.onclick=()=>openPage(pg,n);out.append(card)}}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function openPage(pdfPage,hymn){currentPdfPage=pdfPage;currentHymn=hymn;$('readerTitle').textContent='Hymn '+hymn;$('reader').classList.remove('hidden');$('results').classList.add('hidden');$('sectionChips').classList.add('hidden');$('toolbar').classList.add('hidden');let p=DB.pages.find(x=>x.pdfPage===pdfPage);$('pageLabel').textContent='Hymn '+hymn+' · '+sectionFor(hymn)+' · Book page '+(p.bookPage||'');$('pageText').textContent=p.text;$('pageText').style.fontSize=fontSize+'px';$('saveFav').textContent=favorites.has(String(hymn))?'♥ Saved':'♡ Save';window.scrollTo(0,0)}
function closeReader(){$('reader').classList.add('hidden');$('results').classList.remove('hidden');$('sectionChips').classList.remove('hidden');$('toolbar').classList.remove('hidden')}
$('search').addEventListener('input',()=>{activeSection='All hymns';showFav=false;renderChips();render()});$('clearSearch').onclick=()=>{$('search').value='';render()};$('sectionsBtn').onclick=()=>{$('sectionChips').scrollIntoView({behavior:'smooth',block:'center'})};$('allSongsTab').onclick=()=>{activeSection='All hymns';showFav=false;renderChips();render()};$('favouritesTab').onclick=()=>{activeSection='All hymns';showFav=true;renderChips();render()};$('favToggle').onclick=()=>{$('favouritesTab').click();$('results').scrollIntoView({behavior:'smooth'})};$('shareSong').onclick=()=>{if(!currentHymn)return;const p=DB.pages.find(x=>x.pdfPage===currentPdfPage);const lyrics=p?p.text:'';const shareText='Nziyo dzeELCZ\nHymn '+currentHymn+'\n\n'+lyrics;if(window.AndroidHymns&&AndroidHymns.shareText){AndroidHymns.shareText('Hymn '+currentHymn+' - Nziyo dzeELCZ',shareText)}else if(navigator.share){navigator.share({title:'Hymn '+currentHymn+' - Nziyo dzeELCZ',text:shareText}).catch(()=>{})}else{const area=document.createElement('textarea');area.value=shareText;document.body.append(area);area.select();document.execCommand('copy');area.remove();alert('Lyrics copied. You can now paste them into WhatsApp, SMS or another app.')}};$('backBtn').onclick=closeReader;$('smaller').onclick=()=>{$('pageText').style.fontSize=(fontSize=Math.max(14,fontSize-1))+'px'};$('larger').onclick=()=>{$('pageText').style.fontSize=(fontSize=Math.min(26,fontSize+1))+'px'};$('saveFav').onclick=()=>{let n=String(currentHymn);favorites.has(n)?favorites.delete(n):favorites.add(n);localStorage.setItem('elcz-favs',JSON.stringify([...favorites]));$('saveFav').textContent=favorites.has(n)?'♥ Saved':'♡ Save';$('favouriteCount').textContent=favorites.size;if(showFav){render()}};
$('prevPage').onclick=()=>{let p=DB.pages.find(x=>x.pdfPage===currentPdfPage-1);if(p)openPage(p.pdfPage,currentHymn)};$('nextPage').onclick=()=>{let p=DB.pages.find(x=>x.pdfPage===currentPdfPage+1);if(p)openPage(p.pdfPage,currentHymn)};
function openAdjacentHymn(direction){
  const nextHymn=currentHymn+direction;
  if(nextHymn<1||nextHymn>DB.totalHymns)return;
  const nextPdfPage=DB.hymnPages[String(nextHymn)];
  if(nextPdfPage==null)return;
  openPage(nextPdfPage,nextHymn);
}
let swipeStartX=0,swipeStartY=0;
$('pageText').addEventListener('touchstart',event=>{
  if(event.touches.length!==1)return;
  swipeStartX=event.touches[0].clientX;
  swipeStartY=event.touches[0].clientY;
},{passive:true});
$('pageText').addEventListener('touchend',event=>{
  if(event.changedTouches.length!==1)return;
  const deltaX=event.changedTouches[0].clientX-swipeStartX;
  const deltaY=event.changedTouches[0].clientY-swipeStartY;
  if(Math.abs(deltaX)<60||Math.abs(deltaX)<Math.abs(deltaY)*1.3)return;
  if(deltaX<0)openAdjacentHymn(1);
  else openAdjacentHymn(-1);
},{passive:true});
