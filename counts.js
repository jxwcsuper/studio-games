'use strict';
(() => {
  const {root,prefix}=document.currentScript.dataset;
  if(location.origin+location.pathname!==root && location.origin+location.pathname!==root+'index.html')return;
  const url='https://countapi.mileshilliard.com/';
  const preference=prefix+'-off';
  const blocked=navigator.doNotTrack==='1'||navigator.globalPrivacyControl===true;
  let disabled=blocked;
  try {disabled=blocked||localStorage.getItem(preference)==='1'} catch {}

  function record(metric){
    if(disabled)return;
    const day=new Date(Date.now()+8*3600000).toISOString().slice(0,10).replaceAll('-','');
    for(const ending of ['', '_'+day]){
      fetch(url+'api/v1/hit/'+prefix+'_'+metric+ending,{
        credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,cache:'no-store',redirect:'error'
      }).catch(()=>{});
    }
  }
  if(document.prerendering)document.addEventListener('prerenderingchange',()=>record('views'),{once:true});
  else record('views');

  const last=new Map();
  function download(event){
    if(!event.isTrusted || event.defaultPrevented || (event.type==='auxclick'&&event.button!==1))return;
    const link=event.target.closest?.('#detail a[data-download][data-game-id]');
    if(!link)return;
    const {gameId,download,route='global'}=link.dataset;
    const game=window.CATALOG?.games.find(g=>g.id===gameId);
    if(!game || game.demo || !['windows','android'].includes(download) ||
       !['cn','global'].includes(route))return;
    const url=game[download]?.[route==='cn'?'urlCn':'url'];
    if(!url || link.getAttribute('href')!==url)return;
    const key=download+(route==='cn'?'_cn':'')+'_'+gameId;
    if(performance.now()-last.get(key)<1800)return;
    last.set(key,performance.now());
    record(key);
  }
  document.addEventListener('click',download);
  document.addEventListener('auxclick',download);

  const button=document.createElement('button');
  const info=document.createElement('dialog');
  button.type='button';
  button.id='count-settings';
  button.setAttribute('aria-haspopup','dialog');
  info.id='count-info';
  info.setAttribute('aria-labelledby','count-title');
  info.innerHTML=`<form method="dialog">
    <h2 id="count-title"></h2><p></p>
    <label><input type="checkbox"> <span></span></label>
    <button autofocus></button></form>`;
  const style=document.createElement('style');
  style.textContent=`
    footer:has(#count-settings){flex-wrap:wrap;row-gap:2px}
    #count-settings{background:none;border:0;color:inherit;cursor:pointer;font:inherit;padding:10px 0}
    #count-settings:hover{color:var(--gold)}
    #count-info{margin:auto;width:min(92vw,460px);height:fit-content;max-height:90vh;padding:24px;
      background:#0b1c32;color:#fff;border:1px solid #375069;border-radius:14px;font:15px/1.7 "Segoe UI","Microsoft YaHei",sans-serif}
    #count-info::backdrop{background:#010817bb}
    #count-info h2{font-size:20px;font-weight:600;line-height:1.5;margin:0}
    #count-info p{margin:16px 0;color:#d5e2f3}
    #count-info label{display:flex;align-items:center;gap:8px;cursor:pointer}
    #count-info input{accent-color:#ffda93;width:18px;height:18px;flex:none}
    #count-info button{display:block;margin:20px 0 0 auto;padding:8px 20px;background:#ffda93;
      color:#071525;border:0;border-radius:6px;cursor:pointer;font:inherit}
    @media(max-width:490px){#count-settings{order:3;flex-basis:100%;text-align:left;padding:2px 0 10px}}
  `;
  document.head.append(style);
  document.querySelector('footer small').after(button);
  document.body.append(info);
  const toggle=info.querySelector('input');
  toggle.checked=!disabled;
  toggle.disabled=blocked;
  toggle.onchange=()=>{
    disabled=!toggle.checked;
    try{localStorage.setItem(preference,disabled?'1':'0')}catch{}
  };
  function translate(){
    const en=document.documentElement.lang==='en';
    button.textContent=en?'Site stats':'统计说明';
    info.querySelector('h2').textContent=en?'Site statistics':'网站统计说明';
    info.querySelector('p').textContent=en?
      'We count page loads and download clicks by day. Count API (countapi.mileshilliard.com) receives the event, game ID, platform and selected download route where relevant, and your network request including your IP address. Counts are public. We do not assign you a visitor ID.':
      '我们按日统计页面访问和下载链接点击。Count API（countapi.mileshilliard.com）会收到事件类型、相关游戏编号、平台、所选下载线路及包括 IP 地址在内的网络请求信息。汇总数字公开，本站不会为你分配访客编号。';
    info.querySelector('span').textContent=blocked?
      (en?'Disabled by your browser’s privacy settings':'已按浏览器隐私设置关闭'):
      (en?'Allow future counts in this browser':'允许此浏览器后续参与统计');
    info.querySelector('button').textContent=en?'Done':'完成';
  }
  translate();
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  button.onclick=()=>info.showModal();
})();
