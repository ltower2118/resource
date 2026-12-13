(function(){'use strict';
 function paint(){
  const weatherPanel=document.getElementById('v42WeatherPanel');if(!weatherPanel)return;
  let el=document.getElementById('r358WeatherPreviewStatus');
  if(!el){el=document.createElement('div');el.id='r358WeatherPreviewStatus';const target=document.getElementById('r354WeatherLinkStatus');(target||weatherPanel).insertAdjacentElement('afterend',el);}
  const on=!!document.getElementById('weatherAnimationEnabled')?.checked;
  if(!on){el.hidden=true;return;}
  el.hidden=false;
  const photo=document.querySelector('#v42WeatherPreview #wx50Scene .v55f-photo');
  const asset=photo?.dataset.asset||'날씨 자료 대기 중';const state=photo?.dataset.status||'대기';
  el.dataset.status=state;
  el.textContent='날씨 배경 이미지: '+asset+' · '+(state==='ok'?'불러오기 성공':state==='failed'?'불러오기 실패 — 웹사이트의 images 폴더 확인':'불러오는 중');
 }
 window.r358WeatherPreviewImageStatus=paint;
 document.addEventListener('DOMContentLoaded',()=>{paint();document.getElementById('weatherAnimationEnabled')?.addEventListener('change',()=>setTimeout(paint,20));});
})();