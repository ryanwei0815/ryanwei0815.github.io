(() => {
  'use strict';
  const $ = (q,el=document) => el.querySelector(q);
  const $$ = (q,el=document) => [...el.querySelectorAll(q)];
  const zh = () => document.documentElement.classList.contains('lang-zh');
  const grid = $('#book-grid'), search = $('#book-search'), sort = $('#book-sort'), filters = $('.bb-filters'), count = $('#result-count');
  let catalog = [], active = 'All';
  const translations={All:'全部',Featured:'精选',featured:'精选优先',latest:'最新优先',sequence:'01–100',az:'A–Z'};
  function span(cls,txt){let e=document.createElement('span');e.className=cls;e.textContent=txt;return e}
  function bilingual(e,z){const f=document.createDocumentFragment();f.append(span('en',e),span('zh',z));return f}
  function card(b){
    const button=document.createElement('a');button.className='bb-card';button.dataset.book=b.id;button.dataset.category=b.category;button.dataset.featured=String(b.featured);button.href=b.site;button.target='_blank';button.rel='noopener';
    button.setAttribute('aria-label',(zh()?'打开完整品牌手册 ':'Open Brand Book: ')+b.name+(b.access==='private'?(zh()?'（需要访问权限）':' (access required)'):''));
    const frame=span('bb-card-art',''),img=document.createElement('img');img.src=new URL(b.cover,location.origin+'/products/brand-studio/').href;img.alt=b.name+' brand system cover';img.width=1200;img.height=900;img.loading='lazy';img.decoding='async';frame.append(img);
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
    if(catalog.length)render();
  }
  filters.addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;active=b.dataset.filter;render()});
  search.addEventListener('input',render);sort.addEventListener('change',render);
  $('#lang')?.addEventListener('click',()=>queueMicrotask(updateLanguage));
  async function init(){
    try{
      const r=await fetch('/products/brand-studio/catalog.json',{cache:'no-cache'});if(!r.ok)throw Error('catalog '+r.status);
      const data=await r.json();catalog=(data.books||[]).filter(b=>typeof b.site==='string' && /^https:\/\/[^/]+\.chatgpt\.site(?:\/.*)?$/.test(b.site));
      const bookCount=catalog.length;$('#book-count').textContent=bookCount;$('.bb-progress-track').setAttribute('aria-valuemax',data.target);$('.bb-progress-track').setAttribute('aria-valuenow',bookCount);$('.bb-progress-track i').style.width=(bookCount/data.target*100)+'%';
      if(data.updated){const v=new Date(data.updated+'T00:00:00Z');if(!isNaN(v))$('.bb-progress small').replaceChildren(bilingual('Updated '+new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(v),'更新于 '+data.updated.replaceAll('-','/')))}
      const cats=new Map(catalog.map(b=>[b.category,b.categoryZh]));
      cats.forEach((z,c)=>{if($$('.bb-filters button').some(b=>b.dataset.filter===c))return;const f=document.createElement('button');f.type='button';f.dataset.filter=c;f.setAttribute('aria-pressed','false');f.append(bilingual(c,z));filters.append(f)});
      updateLanguage()
    }catch(err){console.error('Brand catalog failed',err);count.replaceChildren(bilingual('Catalog temporarily unavailable. Static covers are shown.','目录暂时不可用，已显示静态封面。'))}
  }
  init();
})();
