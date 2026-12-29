(() => {
  'use strict';
  const $ = (q,el=document) => el.querySelector(q);
  const $$ = (q,el=document) => [...el.querySelectorAll(q)];
  const zh = () => document.documentElement.classList.contains('lang-zh');
  const grid = $('#book-grid'), search = $('#book-search'), sort = $('#book-sort'), filters = $('.bb-filters'), count = $('#result-count');
  const dialog = $('#book-dialog'), art = $('#dialog-image'), num = $('#dialog-number'), title = $('#dialog-title'), category = $('#dialog-cat'), prev = $('#previous'), next = $('#next'), numbers = $('#page-numbers'), official = $('#official-source');
  const modeButtons = $$('.bb-dialog-switch [data-view]');
  let catalog = [], byId = new Map(), active = 'All', current = null, page = 0, returnFocus = null;
  const translations={All:'全部',Featured:'精选',featured:'精选优先',latest:'最新优先',sequence:'01–100',az:'A–Z'};
  function span(cls,txt){let e=document.createElement('span');e.className=cls;e.textContent=txt;return e}
  function bilingual(e,z){const f=document.createDocumentFragment();f.append(span('en',e),span('zh',z));return f}
  function card(b){
    const button=document.createElement('button');button.type='button';button.className='bb-card';button.dataset.book=b.id;button.dataset.category=b.category;button.dataset.featured=String(b.featured);
    button.setAttribute('aria-label',(zh()?'预览 ':'Preview ')+b.name);
    const frame=span('bb-card-art',''),img=document.createElement('img');img.src=b.cover;img.alt=b.name+' brand system cover';img.width=1200;img.height=900;img.loading='lazy';img.decoding='async';frame.append(img);
    const meta=span('bb-card-meta',''),name=span('',''),strong=document.createElement('strong');strong.textContent=b.name;
    const cat=span('bb-cat','');cat.append(bilingual(b.category,b.categoryZh));name.append(strong,cat);
    const id=span('bb-index',String(b.id).padStart(3,'0')+' '),arrow=span('','↗');arrow.setAttribute('aria-hidden','true');id.append(arrow);meta.append(name,id);button.append(frame,meta);return button;
  }
  function getVisible(){
    const q=search.value.trim().toLowerCase();
    return catalog.filter(b=>(active==='All'||active==='Featured'&&b.featured||active===b.category)&&(!q||[b.name,b.category,b.categoryZh,String(b.id),String(b.id).padStart(3,'0')].join(' ').toLowerCase().includes(q))).sort((a,b)=>{
      if(sort.value==='latest')return b.id-a.id;if(sort.value==='sequence')return a.id-b.id;if(sort.value==='az')return a.name.localeCompare(b.name);
      return (a.featuredRank??999)-(b.featuredRank??999)||a.id-b.id;
    });
  }
  function render(){
    if(!catalog.length)return;
    const shown=getVisible();
    grid.replaceChildren(...shown.map(card));
    $('#empty').hidden=shown.length>0;
    count.textContent=zh()?shown.length+' 张封面 · '+translations[sort.value]:shown.length+' '+(shown.length===1?'cover':'covers')+' · '+({featured:'Featured first',latest:'Newest first',sequence:'Series order',az:'A–Z'}[sort.value]);
    $$('.bb-filters button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===active)));
  }
  function updateLanguage(){
    search.placeholder=zh()?'搜索品牌':'Search brands';
    [...sort.options].forEach((o,i)=>o.textContent=zh()?['精选优先','最新优先','01–100','A–Z'][i]:['Featured first','Newest first','01–100','A–Z'][i]);
    if(current)category.textContent=zh()?current.categoryZh:current.category;
    if(catalog.length)render();
  }
  filters.addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;active=b.dataset.filter;render()});
  search.addEventListener('input',render);sort.addEventListener('change',render);
  $('#lang')?.addEventListener('click',()=>queueMicrotask(updateLanguage));
  function toPage(p){
    if(!current)return;
    page=Math.max(0,Math.min(current.pages.length,p));
    art.src=page?current.pages[page-1]:current.cover;
    art.alt=current.name+(page?' — page '+page:' brand system cover');
    art.width=page?1280:1200;art.height=page?720:900;
    $('#open-art').href=art.src;
    modeButtons.forEach(b=>{b.hidden=b.dataset.view==='pages'&&!current.pages.length;b.setAttribute('aria-pressed',String(b.dataset.view===(page?'pages':'cover')))});
    [prev,next,numbers].forEach(b=>b.hidden=page===0);
    prev.disabled=page<=1;next.disabled=page>=current.pages.length;
    numbers.replaceChildren(...current.pages.map((_,i)=>{
      const b=document.createElement('button');b.type='button';b.textContent=String(i+1).padStart(2,'0');b.dataset.page=i+1;b.setAttribute('aria-label','Page '+(i+1));b.setAttribute('aria-current',String(i+1===page));return b;
    }));
  }
  function openBook(id,startPage,button){
    const b=byId.get(+id);if(!b)return;
    current=b;returnFocus=button;num.textContent='BB100 / '+String(b.id).padStart(3,'0');title.textContent=b.name;category.textContent=zh()?b.categoryZh:b.category;
    official.hidden=b.id!==26;toPage(startPage&&b.pages.length?1:0);
    if(!dialog.open)dialog.showModal();
    document.body.style.overflow='hidden';$('#close-dialog').focus();
    dialog.scrollTop=0;
  }
  document.addEventListener('click',e=>{const b=e.target.closest('[data-book]');if(b)openBook(b.dataset.book,b.dataset.read==='true',b)});
  $('#close-dialog').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{document.body.style.overflow='';returnFocus?.focus();current=null;});
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
  modeButtons.forEach(b=>b.addEventListener('click',()=>toPage(b.dataset.view==='cover'?0:1)));
  prev.addEventListener('click',()=>toPage(Math.max(1,page-1)));next.addEventListener('click',()=>toPage(page+1));
  numbers.addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)toPage(+b.dataset.page)});
  dialog.addEventListener('keydown',e=>{if(!page||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'){e.preventDefault();toPage(Math.max(1,page-1))}else if(e.key==='ArrowRight'){e.preventDefault();toPage(Math.min(current.pages.length,page+1))}});
  let startX=0,startY=0;art.addEventListener('pointerdown',e=>{startX=e.clientX;startY=e.clientY});art.addEventListener('pointerup',e=>{if(page&&Math.abs(e.clientY-startY)<50&&Math.abs(e.clientX-startX)>65)toPage(Math.min(current.pages.length,Math.max(1,page+(e.clientX<startX?1:-1))))});
  async function init(){
    try{
      const r=await fetch('catalog.json',{cache:'no-cache'});if(!r.ok)throw Error('catalog '+r.status);
      const data=await r.json();catalog=data.books||[];byId=new Map(catalog.map(b=>[b.id,b]));
      const bookCount=catalog.length;$('#book-count').textContent=bookCount;$('.bb-progress-track').setAttribute('aria-valuemax',data.target);$('.bb-progress-track').setAttribute('aria-valuenow',bookCount);$('.bb-progress-track i').style.width=(bookCount/data.target*100)+'%';
      if(data.updated){const v=new Date(data.updated+'T00:00:00Z');if(!isNaN(v))$('.bb-progress small').replaceChildren(bilingual('Updated '+new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(v),'更新于 '+data.updated.replaceAll('-','/')))}
      const cats=new Map(catalog.map(b=>[b.category,b.categoryZh]));
      cats.forEach((z,c)=>{if($$('.bb-filters button').some(b=>b.dataset.filter===c))return;const f=document.createElement('button');f.type='button';f.dataset.filter=c;f.setAttribute('aria-pressed','false');f.append(bilingual(c,z));filters.append(f)});
      updateLanguage()
    }catch(err){console.error('Brand catalog failed',err);count.replaceChildren(bilingual('Catalog temporarily unavailable. Static covers are shown.','目录暂时不可用，已显示静态封面。'))}
  }
  init();
})();
