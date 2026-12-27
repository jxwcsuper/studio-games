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
    <div class="film-sources" role="group" aria-label="${text('播放线路','Video source')}"></div>
    <div class="film-screen"></div><div class="film-foot"></div></div>`;
  const heading=popup.querySelector('strong');
  heading.textContent=title+' · '+(game.demo?text('示例短片','Sample clip'):name);
  const close=popup.querySelector('button');
  const foot=popup.querySelector('.film-foot');
  const choices=popup.querySelector('.film-sources');
  const screen=popup.querySelector('.film-screen');
  const sources=[
    {url:game.trailerCn,embed:game.embedCn},
    {url:game.trailer,embed:game.embed}
  ].filter(s=>s.url);
  if(!sources.length)return;
  if(english)sources.reverse();
  function stop(){
    const player=screen.querySelector('video');
    if(player){
      player.onerror=null;
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    screen.replaceChildren();
    foot.replaceChildren();
  }
  function play(index){
    const {url,embed}=sources[index];
    const host=embed?new URL(embed).origin:'';
    if(host&&!['https://www.youtube-nocookie.com','https://player.bilibili.com'].includes(host))return;
    stop();
    Array.from(choices.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
    const player=document.createElement(embed?'iframe':'video');
    if(embed){
      player.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
      player.allowFullscreen=true;
      player.referrerPolicy='strict-origin-when-cross-origin';
    }else{
      player.controls=true;
      player.playsInline=true;
      player.autoplay=true;
      player.onerror=()=>{
        const error=document.createElement('span');
        error.textContent=text('无法播放，请检查视频链接或编码格式。','Unable to play. Check the link or video format.');
        foot.prepend(error);
      };
    }
    const external=url.startsWith('https://');
    if(sources.length>1){
      const hint=document.createElement('span');
      hint.textContent=text('播放受限时，可切换上方线路。','If playback is blocked, switch sources above.');
      foot.append(hint);
    }
    if(external){
      const link=document.createElement('a');
      link.href=url;
      link.target='_blank';
      link.rel='noopener noreferrer';
      link.textContent=text('在新窗口打开原视频 ↗','Open original video ↗');
      foot.append(link);
    }
    player.title=heading.textContent;
    player.src=embed||(external?url:base+url);
    screen.append(player);
  }
  if(sources.length>1)sources.forEach(({embed},index)=>{
    const button=document.createElement('button');
    button.type='button';
    button.textContent=embed?.startsWith('https://player.bilibili.com/')?text('哔哩哔哩','Bilibili'):
      embed?'YouTube':text('视频直连','Direct video');
    button.onclick=()=>{if(button.getAttribute('aria-pressed')!=='true')play(index)};
    choices.append(button);
  });
  close.onclick=()=>popup.close();
  popup.addEventListener('click',e=>{if(e.target===popup)popup.close()});
  popup.addEventListener('close',()=>{stop();popup.remove()},{once:true});
  document.body.append(popup);
  popup.showModal();
  play(0);
}
