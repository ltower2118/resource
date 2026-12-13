(function(){'use strict';
 function syncAnimatedWeather(){
  const toggle=document.getElementById('weatherAnimationEnabled');
  const stage=document.getElementById('v42WeatherPreview');
  if(!toggle||!stage)return;
  if(!toggle.checked)return;  // static color/image paths remain owned by R352.
  stage.dataset.backgroundMode='animated';
  stage.style.removeProperty('background-image');
  // Restore weather's own scene if a previous static background mode removed it.
  if(!stage.querySelector(':scope > #wx50Scene')){
   if(typeof window.wx49PreviewRefresh==='function')window.wx49PreviewRefresh();
   else if(typeof window.v55xR3SyncWeatherPreview==='function')window.v55xR3SyncWeatherPreview();
  }
 }
 document.addEventListener('change',function(e){
  if(e.target&&e.target.id==='weatherAnimationEnabled')queueMicrotask(syncAnimatedWeather);
 });
 document.addEventListener('DOMContentLoaded',syncAnimatedWeather);
 window.r353WeatherState=function(){
  const toggle=document.getElementById('weatherAnimationEnabled');
  const stage=document.getElementById('v42WeatherPreview');
  return {animationSelected:!!toggle?.checked,previewBackgroundMode:stage?.dataset.backgroundMode||'',scene:stage?.querySelector(':scope > #wx50Scene')?.className||'none'};
 };
})();