'use strict';
const $ = s => document.querySelector(s);
const {studio,games} = window.CATALOG;
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let lang = navigator.language.toLowerCase().startsWith('zh')?'zh':'en';
try { lang=localStorage.getItem('studio-lang')||lang; } catch {}
const choose = (zh,en) => lang==='zh'? zh : en;
const tr = (o,key) => esc(choose(o[key],o[key+'En'])||o[key]||o[key+'En']);
const icons = {
  play:'<circle cx="12" cy="12" r="10"/><path d="M10 7.5 17 12l-7 4.5Z" stroke="none" fill="currentColor"/>',
  windows:'<path fill="currentColor" stroke="none" d="M2 5 10.5 3.8V11H2zm10-1.4L22 2v9H12zM2 12.5h8.5V20L2 18.8zm10 0h10V22l-10-1.7z"/>',
  android:'<path d="m7 7-2-3m12 3 2-3"/><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M1 18a11 11 0 1 1 22 0ZM6 13a1.15 1.15 0 1 0 2.3 0A1.15 1.15 0 1 0 6 13m9.7 0a1.15 1.15 0 1 0 2.3 0 1.15 1.15 0 1 0-2.3 0"/>',
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4.5" ry="9.5"/><path d="M3 12h18"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M3 15v5h18v-5"/>',
  left:'<path d="m15 5-7 7 7 7"/>', right:'<path d="m9 5 7 7-7 7"/>',
  down:'<path d="m5 9 7 7 7-7"/>', up:'<path d="m5 12 7-7 7 7m-7-6v15"/>',
  arrow:'<path d="M3 12h18m-7-7 7 7-7 7"/>',
  close:'<path d="m5 5 14 14M19 5 5 19"/>', menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  star:'<path fill="currentColor" stroke="none" d="M12 0c1.5 9 3 10.5 12 12-9 1.5-10.5 3-12 12C10.5 15 9 13.5 0 12 9 10.5 10.5 9 12 0"/>',
  mail:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>',
  external:'<path d="M5 19 19 5M6 5h13v13"/>',
  grid:'<path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/>'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">${icons[name]}</svg>`;
const platforms = {windows:'Windows',android:'Android'};
const supported = game => Object.keys(platforms).filter(p=>game[p]);
const badge = p=> `<span>${icon(p)}${platforms[p]}</span>`;
let active=0,filter='all';
const version = g=>g.version?'v'+esc(g.version.replace(/^v/i,'')):'';
const info=$('#info');
const word = ()=>choose('下载游戏','Download');
const details = ()=>choose('游戏详情','Game details');
const hasTrailer = g=>g.trailer||g.trailerCn;
const trailerButton=i=>`<button class="secondary trailer-cta" data-trailer="${i}">${icon('play')}${choose('观看预告片','Watch trailer')}</button>`;
function downloadLabel(g) {
  return g.demo?choose('查看平台','Platforms'):supported(g).length? word():details();
}
function feature() {
  const g=games[active];
  if(!g) return;
  const img=$('.scene');
  img.src=g.art||'mark.svg';
  img.classList.toggle('blank',!g.art);
  $('#feature').innerHTML=`
    ${g.genre||g.genreEn?`<div class="genre">${icon('star')}${tr(g,'genre')}</div>`:''}
    <h1 class="${tr(g,'name').length>13?'long':''}">${tr(g,'name')}</h1>
    <p>${tr(g,'intro')}</p>
    <div class="actions">
      <button class="primary" data-open="${active}" data-platforms>${icon(g.demo?'grid':'download')}${downloadLabel(g)}</button>
      ${hasTrailer(g)?trailerButton(active):supported(g).length?`<button class="secondary" data-open="${active}">${details()}${icon('arrow')}</button>`:''}
    </div>
    <div class="platforms">${supported(g).map(badge).join('')}
      ${hasTrailer(g)&&supported(g).length?`<button class="details-link" data-open="${active}">${details()}${icon('arrow')}</button>`:''}
    </div>`;
  if(games.length<2) return;
  const pad=n=>String(n).padStart(2,'0');
  $('#switcher').innerHTML=`<div class="sequence">
    <button class="round" data-shift="-1" aria-label="${choose('上一款','Previous game')}">${icon('left')}</button>
    <button class="round" data-shift="1" aria-label="${choose('下一款','Next game')}">${icon('right')}</button>
    <span>${pad(active+1)}</span><i style="--progress:${(active+1)*100/games.length}%"></i>${pad(games.length)}</div>
    <div class="thumbs">${games.map((item,i)=>`<button data-slide="${i}" aria-label="${tr(item,'name')}" aria-pressed="${i===active}"><img alt="" src="${esc(item.art||'mark.svg')}"></button>`).join('')}</div>`;
  const current=$('[data-slide][aria-pressed=true]');
  const box=current.parentElement;
  box.scrollLeft=current.offsetLeft-box.offsetLeft-(box.clientWidth-current.clientWidth)/2;
}
function grid(){
  $('#filters').innerHTML=Object.keys({all:1,...platforms}).map(p=>`<button data-filter="${p}" aria-pressed="${filter===p}">${p==='all'?choose('全部','All games'):badge(p)}</button>`).join('');
  $('#grid').innerHTML=games.map((g,i)=>filter==='all'||g[filter]?`
    <button class="card" data-open="${i}" aria-label="${tr(g,'name')}">
      <div class="cover"><img src="${esc(g.art||'mark.svg')}" alt="" loading="lazy"></div>
      <div class="card-body"><div><h3>${tr(g,'name')}</h3><span>${tr(g,'genre')}</span></div>
      <div class="symbols">${supported(g).map(p=>`<span title="${platforms[p]}">${icon(p)}</span>`).join('')}</div></div>
    </button>`:'').join('')||`<p>${choose('这个平台暂时没有作品。','No games for this platform yet.')}</p>`;
}
const isQuark=url=>/^https:\/\/pan\.quark\.cn\/s\//i.test(url);
function downloadOptions(g,p){
  const build=g[p];
  const routes=choose(['cn','global'],['global','cn']);
  const options=routes.map(route=>{
    const domestic=route==='cn';
    const url=domestic?build.urlCn:build.url;
    if(!url)return '';
    const label=domestic?choose('国内下载','Mainland China'):choose('国际下载','International');
    const host=isQuark(url)?choose('夸克网盘','Quark'):new URL(url).hostname.replace(/^www\./,'');
    const provider=!domestic&&build.itch?'itch.io':host;
    return `<a target="_blank" rel="noopener noreferrer" href="${esc(url)}" data-game-id="${esc(g.id)}" data-download="${p}" data-route="${route}">
      <span>${label}<small>${esc(provider)}</small></span>${icon('external')}</a>`;
  }).join('');
  return `<section class="build" aria-label="${platforms[p]}">
    <div class="build-info">${badge(p)}<small>${esc(build.size)}</small></div>
    ${options?`<div class="routes">${options}</div>`:`<small>${choose('预览','Preview')}</small>`}
  </section>`;
}
function openGame(i,download=false) {
  const g=games[i];
  const links=supported(g).map(p=>downloadOptions(g,p)).join('');
  const quark=supported(g).some(p=>isQuark(g[p].urlCn)||isQuark(g[p].url));
  const media=[g.art,...g.gallery||[]].filter(Boolean);
  $('#detail').innerHTML=`
    ${!download?`<div class="detail-art">
      ${media.length?`<img id="large" src="${esc(media[0])}" alt="${tr(g,'name')}">`:''}
      ${hasTrailer(g)?trailerButton(i):''}
    </div>`:''}
    <div class="inside">
      ${!download&&media.length>1?`<div class="thumbs">${media.map((url,j)=>`<button data-shot="${esc(url)}" aria-label="${choose('图片','Image')} ${j+1}" aria-pressed="${!j}"><img src="${esc(url)}" alt=""></button>`).join('')}</div>`:''}
      <h2>${tr(g,'name')} <small>${version(g)}</small></h2>
      ${!download?`<p>${tr(g,'intro')}</p><p>${tr(g,'description')}</p>`:''}
      ${g.demo?`<p class="notice">${choose('官网示例，暂未提供真实安装包。','Preview title. No game files are available.')}</p>`:''}
      ${links||`<p>${choose('敬请期待','Coming soon')}</p>`}
      ${quark?`<p class="route-note">${choose('夸克网盘下载需登录。','Sign in to Quark to download.')}</p>`:''}
      ${supported(g).some(p=>g[p].itch)?`<p class="route-note">${choose('在 itch.io 页面选择与你设备对应的免费安装包。','On itch.io, choose the free download for your device.')}</p>`:''}
      ${!download&&(g.news||g.newsEn)?`<article><time>${esc(g.date)}</time><h3>${tr(g,'news')}</h3><p>${tr(g,'notes')}</p></article>`:''}
    </div>`;
  if(!info.open) info.showModal();
  info.scrollTop=0;
}
function render(){
  document.documentElement.lang=choose('zh-CN','en');
  $('#brand').innerHTML=`<b>${tr(studio,'name')}</b>`+(lang==='zh'&&studio.nameEn?`<small>${esc(studio.nameEn)}</small>`:'');
  document.title=$('#brand b').textContent;
  const news=games.map((g,i)=>({...g,i})).filter(g=>g.news||g.newsEn).sort((a,b)=>b.date.localeCompare(a.date));
  const sections={home:choose('首页','Home'),games:choose('游戏作品','Games'),news:choose('最新动态','News'),studio:choose('关于我们','Studio')};
  $('#news').hidden=!news.length;
  if(!news.length)delete sections.news;
  $('#nav').innerHTML=Object.entries(sections).map(([id,name])=>`<a href="#${id}">${name}</a>`).join('');
  $('#locale').innerHTML=icon('globe')+choose('简体中文','English')+icon('down');
  $('#menu').innerHTML=icon('menu');
  $('#menu').ariaLabel=choose('导航','Menu');
  $('#games-title').innerHTML=icon('star')+sections.games;
  $('#news h2').innerHTML=icon('star')+(sections.news||'');
  $('#updates').innerHTML=news.map(g=>`<button data-open="${g.i}"><time>${esc(g.date)}</time><span>${tr(g,'name')}</span><b>${tr(g,'news')}</b>${icon('arrow')}</button>`).join('');
  $('#studio h2').innerHTML=tr(studio,'name');
  $('#studio p').innerHTML=tr(studio,'about');
  $('#contact').innerHTML=studio.email?`<a class="secondary" href="mailto:${esc(studio.email)}">${icon('mail')}${esc(studio.email)}</a>`:'';
  $('footer small').innerHTML='© '+new Date().getFullYear()+' '+tr(studio,'name');
  $('footer a').innerHTML=choose('回到顶部','Back to top')+icon('up');
  $('.dismiss').innerHTML=icon('close');
  $('.dismiss').ariaLabel=choose('关闭','Close');
  feature();grid();track();
}
function track(){
  $('header').classList.toggle('scrolled',scrollY>40);
  let current='home';
  for(const a of document.querySelectorAll('nav a'))if($(a.hash).getBoundingClientRect().top<innerHeight*.35)current=a.hash.slice(1);
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-3)current='studio';
  for(const a of document.querySelectorAll('nav a'))a.classList.toggle('selected',a.hash==='#'+current);
}
function menus(language=false,navigation=false){
  $('#languages').hidden=!language;
  $('#locale').ariaExpanded=String(language);
  $('#menu').ariaExpanded=String(navigation);
  $('#nav').classList.toggle('show',navigation);
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  menus(b?.id==='locale'&&$('#languages').hidden,b?.id==='menu'&&!$('#nav').classList.contains('show'));
  if(e.target===info||b?.matches('.dismiss'))info.close();
  if(!b)return;
  const d=b.dataset;
  if(d.lang){
    lang=d.lang;try{localStorage.setItem('studio-lang',lang)}catch{}
    render();
  }
  if(d.slide||d.shift){
    active=d.slide?+d.slide:(active+Number(d.shift)+games.length)%games.length;
    feature();
    if(!e.detail)$(d.slide?`[data-slide="${active}"]`:`[data-shift="${d.shift}"]`).focus({preventScroll:true});
  }
  if(d.filter){filter=d.filter;grid();if(!e.detail)$(`[data-filter="${filter}"]`).focus({preventScroll:true});}
  if(d.open) openGame(+d.open,d.platforms!==undefined&&supported(games[+d.open]).length>0);
  if(d.trailer!==undefined){
    const game=games[Number(d.trailer)];
    showTrailer(game,choose(game.name,game.nameEn)||game.name||game.nameEn,lang==='en');
  }
  if(d.shot){
    $('#large').src=d.shot;
    for (const shot of document.querySelectorAll('[data-shot]')) shot.ariaPressed=String(shot===b);
  }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menus();});
window.addEventListener('scroll',track,{passive:true});
render();
