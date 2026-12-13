(function(){'use strict';
 const enabled=v=>v===true||v===1||/^(true|1|on|yes)$/i.test(String(v??'').trim());
 function paint(){
  const target=document.querySelector('.r324-bg[data-page="weather"]');if(!target)return;
  let box=document.getElementById('r354WeatherLinkStatus');
  if(!box){box=document.createElement('div');box.id='r354WeatherLinkStatus';const current=target.querySelector('.r324-current');(current||target).insertAdjacentElement('afterend',box)}
  const currentFlag=!!document.getElementById('weatherAnimationEnabled')?.checked;
  const snapshot=typeof window.v55nWeatherDiagnostic==='function'?window.v55nWeatherDiagnostic():{};
  const server=snapshot?.server||{};
  const serverReceived=Object.prototype.hasOwnProperty.call(server,'weatherAnimationEnabled');
  const serverOn=enabled(server.weatherAnimationEnabled)||server.weatherBackgroundMode==='animated';
  const warn=currentFlag&&(!serverReceived||!serverOn);
  box.dataset.health=warn?'warn':'ok';
  box.textContent=currentFlag?(warn?'⚠ 애니메이션 선택됨 · 서버 저장값이 OFF 또는 미확인입니다. 저장·반영 후에도 같으면 Code.gs에 weatherAnimationEnabled 저장/조회 연결이 필요합니다.':'애니메이션 선택됨 · 서버 저장값도 ON입니다. 실제 날씨 코드는 디스플레이에서 확인 가능합니다.'):'단색/이미지 배경 모드입니다.';
  const b=document.createElement('button');b.type='button';b.textContent='연동 상태 다시 확인';b.onclick=paint;box.appendChild(document.createElement('br'));box.appendChild(b);
 }
 document.addEventListener('DOMContentLoaded',()=>{paint();document.getElementById('weatherAnimationEnabled')?.addEventListener('change',paint);document.getElementById('v42QuickSave')?.addEventListener('click',()=>setTimeout(paint,1300));document.getElementById('v42QuickLoad')?.addEventListener('click',()=>setTimeout(paint,1300));});
 window.r354WeatherAdminStatus=paint;
})();