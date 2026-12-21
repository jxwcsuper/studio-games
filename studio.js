'use strict';
const languages=document.querySelectorAll('[data-language]');
const art=document.querySelector('dialog');
const closeArt=document.querySelector('#close-art');
function selectLanguage(lang) {
  const english=lang==='en';
  document.documentElement.lang=english?'en':'zh-CN';
  for(const button of languages)button.setAttribute('aria-pressed',String(button.dataset.language===lang));
  document.querySelector('nav').ariaLabel=english?'Language':'语言';
  closeArt.ariaLabel=english?'Close artwork':'关闭原画';
}
let initial=navigator.language.toLowerCase().startsWith('zh')?'zh':'en';
try{
  const stored=localStorage.getItem('studio-lang');
  if(['zh','en'].includes(stored))initial=stored;
}catch{}
selectLanguage(initial);
for(const button of languages){
  button.onclick=()=>{
    selectLanguage(button.dataset.language);
    try{localStorage.setItem('studio-lang',button.dataset.language)}catch{}
  };
}
document.querySelector('#open-art').onclick=()=>art.showModal();
art.onclick=()=>art.close();
