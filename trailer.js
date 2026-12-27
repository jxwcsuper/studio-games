'use strict';
// Used by both the static site and the loopback editor. No third-party requests before a click.
function showTrailer(game, title, english=false, base='') {
  const text=(zh,en)=>english?en:zh;
  const popup=document.createElement('dialog');
  popup.className='trailer-player';
  const name=text('宣传视频','Trailer');
  popup.setAttribute('aria-label',title+' · '+name);
  popup.innerHTML=`<div class="film-shell">
    <div class="film-bar"><strong></strong><button type="button" aria-label="${text('关闭视频','Close video')}" autofocus>×</button></div>
    <div class="film-screen"></div><div class="film-foot"></div></div>`;
  const heading=popup.querySelector('strong');
  heading.textContent=title+' · '+(game.demo?text('示例短片','Sample clip'):name);
  const close=popup.querySelector('button');
  const foot=popup.querySelector('.film-foot');
  let player;
  const source=game.trailer.startsWith('https://')?game.trailer:base+game.trailer;
  if(game.embed){
    const host=new URL(game.embed).origin;
    if(!['https://www.youtube-nocookie.com','https://player.bilibili.com'].includes(host))return;
    player=document.createElement('iframe');
    player.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
    player.allowFullscreen=true;
    player.referrerPolicy='strict-origin-when-cross-origin';
  }else{
    player=document.createElement('video');
    player.controls=true;
    player.playsInline=true;
    player.autoplay=true;
    player.addEventListener('error',()=>{
      const error=document.createElement('span');
      error.textContent=text('无法播放，请检查视频链接或编码格式。','Unable to play. Check the link or video format.');
      foot.prepend(error);
    },{once:true});
  }
  if(source.startsWith('https://')){
    const link=document.createElement('a');
    link.href=source;
    link.target='_blank';
    link.rel='noopener noreferrer';
    link.textContent=text('在新窗口打开原视频 ↗','Open original video ↗');
    foot.append(link);
  }
  player.title=heading.textContent;
  player.src=game.embed||source;
  popup.querySelector('.film-screen').append(player);
  close.onclick=()=>popup.close();
  popup.addEventListener('click',e=>{if(e.target===popup)popup.close()});
  popup.addEventListener('close',()=>{
    if(player instanceof HTMLVideoElement){
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    popup.remove();
  },{once:true});
  document.body.append(popup);
  popup.showModal();
}
