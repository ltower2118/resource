
(function(){'use strict';
const $=id=>document.getElementById(id);
const OWNER='ltower2118',REPO='resource',BRANCH='main',FOLDERS=['images','videos'];
const valid=p=>/^(?:images|videos)\/[a-zA-Z0-9\uac00-\ud7a3._ -]+\.(?:mp4|webm)$/i.test(String(p||''))&&!String(p||'').includes('..');
let list=[],loaded=false,busy=false,modal,player,dialog,popup,playingPath="",activeThumb=null;
const safeUrl=p=>'https://raw.githubusercontent.com/'+OWNER+'/'+REPO+'/'+BRANCH+'/ds-test/'+p.split('/').map(encodeURIComponent).join('/');
function state(message,kind){const s=$('r420VideoStatus');if(!s)return;s.textContent=message;s.className='r420-status'+(kind?' '+kind:'');}
let videoTarget='clock';
function selectedPath(){return String($(videoTarget==='message'?'messageBackgroundVideo':'clockRainVideo')?.value||'').trim()}
function updateCurrent(){
 const s=selectedPath();const line=$('r420CurrentVideo');if(line){line.textContent=s||'\uc120\ud0dd\ud55c \ub3d9\uc601\uc0c1 \uc5c6\uc74c';}
 const display=$('r420SelectedVideoName');if(display)display.textContent=String($('clockRainVideo')?.value||'').trim()||'\ub3d9\uc601\uc0c1\uc744 \uc120\ud0dd\ud574 \uc8fc\uc138\uc694.';
}
function choose(path){
 if(!valid(path))return;
 if(videoTarget==='message'){window.r5925ChooseMessageVideo(path);updateCurrent();render();state('✓ 선택한 동영상: '+path+' · 문자 LCD 미리보기 재생 요청','ok');return;}
 const input=$('clockRainVideo');if(!input)return;
 const mode=$('clockRainMode'),media=$('clockRainMedia');if(mode)mode.value='always';if(media)media.value='video';
 input.value=path;input.dispatchEvent(new Event('input',{bubbles:true}));
 input.dispatchEvent(new Event('change',{bubbles:true}));window.__r417Admin?.syncNow();window.__r417Admin?.retryVideo();
 updateCurrent();render();state('✓ 선택한 동영상: '+path+' · LCD 미리보기 재생을 요청했습니다. 실제 표출은 저장·반영 후 적용됩니다.','ok');
}
// R593: a single player follows the active card or the enlarged popup.
function thumbFor(path){return [...$('r420VideoList').querySelectorAll('.r420-icon')].find(n=>n.dataset.videoPath===path);}
function markThumb(thumb,on){if(!thumb)return;thumb.classList.toggle('r5923-playing',on);if(!on)thumb.classList.remove('r5923-failed');thumb.setAttribute('aria-label',(on?'동영상 확대: ':'동영상 재생: ')+thumb.dataset.videoPath);}
function playMedia(){try{const promise=player.play();if(promise?.catch)promise.catch(()=>{});}catch(_){}}
function stopPreview(){
 if(popup&&!popup.hidden){popup.hidden=true;popup.setAttribute('aria-hidden','true');dialog.inert=false;R551UI.sync();}
 player.pause();player.hidden=true;player.controls=false;player.removeAttribute('src');player.load();
 markThumb(activeThumb,false);activeThumb=null;playingPath='';$('r5923VideoStage').append(player);$('r5923VideoError').hidden=true;
}
function preview(path){
 if(!valid(path)||!modal||modal.hidden)return;
 const thumb=thumbFor(path);if(!thumb)return;
 if(playingPath!==path){stopPreview();playingPath=path;player.src=safeUrl(path);}
 activeThumb=thumb;markThumb(thumb,true);thumb.append(player);
 player.muted=true;player.loop=true;player.playsInline=true;player.controls=false;player.hidden=false;
 $('r5923VideoError').hidden=true;thumb.classList.remove('r5923-failed');playMedia();
}
function enlarge(path){
 if(path!==playingPath||!activeThumb||player.hidden)return;
 const trigger=activeThumb;const wasPaused=player.paused;
 $('r5923VideoTitle').textContent=path.split('/').pop();
 $('r5923VideoStage').append(player);player.controls=true;
 popup.hidden=false;popup.setAttribute('aria-hidden','false');dialog.inert=true;
 R551UI.opened(popup,trigger,{close:closePopup,dirty:false});
 $('r5923VideoClose').focus({preventScroll:true});
 if(!wasPaused)playMedia();
}
function closePopup(){
 if(!popup||popup.hidden)return;
 const wasPaused=player.paused;popup.hidden=true;popup.setAttribute('aria-hidden','true');dialog.inert=false;
 const thumb=thumbFor(playingPath);
 if(thumb){activeThumb=thumb;markThumb(thumb,true);thumb.append(player);player.controls=false;if(!wasPaused)playMedia();}
 else stopPreview();
 R551UI.sync();
}
function render(){
 const host=$('r420VideoList');if(!host)return;const previous=dialog?.scrollTop||0;
 const resume=playingPath&&!player.paused;if(playingPath&&popup.hidden)$('r5923VideoStage').append(player);host.replaceChildren();const selected=selectedPath();
 for(const item of list){
  const card=document.createElement('article');card.className='r420-item'+(item.path===selected?' selected':'');
  const icon=document.createElement('button');icon.type='button';icon.className='r420-icon';icon.dataset.videoPath=item.path;icon.innerHTML='<span class="r5923-play-symbol" aria-hidden="true">▶</span><span class="r5923-expand-symbol" aria-hidden="true">⛶</span>';markThumb(icon,false);icon.addEventListener('click',()=>{if(playingPath===item.path&&activeThumb===icon){enlarge(item.path);}else preview(item.path);});
  const name=document.createElement('div');name.className='r420-file';name.textContent=item.name;
  const path=document.createElement('small');path.className='r420-path';path.textContent=item.path;
  const actions=document.createElement('div');actions.className='r420-actions';
  const select=document.createElement('button');select.className='r420-choose';select.type='button';select.textContent=item.path===selected?'\u2713 \uc120\ud0dd\ub428':'\uc120\ud0dd';select.setAttribute('aria-pressed',String(item.path===selected));select.addEventListener('click',()=>choose(item.path));
  const play=document.createElement('button');play.className='r420-preview';play.type='button';play.textContent='\ubbf8\ub9ac\ubcf4\uae30';play.addEventListener('click',()=>preview(item.path));
  actions.append(select,play);card.append(icon,name,path,actions);host.append(card);
 }
 if(!list.length)host.textContent='\ub4f1\ub85d\ub41c MP4\u00b7WebM \ud30c\uc77c\uc774 \uc5c6\uc2b5\ub2c8\ub2e4.';
 if(playingPath&&popup.hidden){const thumb=thumbFor(playingPath);if(thumb){activeThumb=thumb;markThumb(thumb,true);thumb.append(player);if(resume)playMedia();}else stopPreview();}
 if(dialog)dialog.scrollTop=previous;
}
async function refresh(){
 if(busy)return;busy=true;state('GitHub images\u00b7videos \ud3f4\ub354\uc758 \ub3d9\uc601\uc0c1 \ubaa9\ub85d\uc744 \ubd88\ub7ec\uc624\ub294 \uc911\uc785\ub2c8\ub2e4...');
 const req=FOLDERS.map(async folder=>{
  const url='https://api.github.com/repos/'+OWNER+'/'+REPO+'/contents/ds-test/'+folder+'?ref='+BRANCH;
  const response=await fetch(url,{headers:{Accept:'application/vnd.github+json'},cache:'no-store'});
  if(response.status===404)return {folder,files:[]};
  if(!response.ok)throw Error('GitHub '+folder+' HTTP '+response.status);
  const data=await response.json();
  if(!Array.isArray(data))throw Error('GitHub '+folder+' \ubaa9\ub85d \ud615\uc2dd \uc624\ub958');
  return {folder,files:data.filter(x=>x.type==='file'&&/\.(mp4|webm)$/i.test(x.name)).map(x=>({name:x.name,path:folder+'/'+x.name}))};
 });
 try{
  const settled=await Promise.allSettled(req);const success=settled.filter(x=>x.status==='fulfilled');
  if(!success.length)throw Error(settled.map(x=>x.reason?.message||'\uc870\ud68c \uc2e4\ud328').join(' / '));
  list=success.flatMap(x=>x.value.files).filter(x=>valid(x.path)).sort((a,b)=>a.name.localeCompare(b.name));
  loaded=true;render();
  const failures=settled.filter(x=>x.status==='rejected');
  state(list.length+'\uac1c \ub3d9\uc601\uc0c1\uc744 \ubd88\ub7ec\uc654\uc2b5\ub2c8\ub2e4.'+(failures.length?' \uc77c\ubd80 \ud3f4\ub354 \uc870\ud68c\ub294 \uc2e4\ud328\ud588\uc2b5\ub2c8\ub2e4.':''), failures.length?'error':'');
 }catch(err){state('GitHub \ubaa9\ub85d \uc870\ud68c \uc2e4\ud328: '+String(err?.message||err)+'. \ud30c\uc77c\uc774 \ube44\uacf5\uac1c\uc774\uac70\ub098 GitHub API \ud55c\ub3c4\uc77c \uc218 \uc788\uc2b5\ub2c8\ub2e4. \ubc11\uc5d0\uc11c \uc9c1\uc811 \uacbd\ub85c\ub97c \uc785\ub825\ud558\uc138\uc694.','error')}
 finally{busy=false}
}
function open(target='clock'){
 videoTarget=target==='message'?'message':'clock';
 if(!modal)return;modal.hidden=false;modal.setAttribute('aria-hidden','false');R551UI.opened(modal);updateCurrent();
 stopPreview();
 if(loaded){render();state('\ub3d9\uc601\uc0c1\uc744 \uc120\ud0dd\ud558\uba74 \ubbf8\ub9ac\ubcf4\uae30\uc5d0 \ubc18\uc601\ub429\ub2c8\ub2e4. \ucd5c\uc885 디스플레이 \uc801\uc6a9\uc740 \uc800\uc7a5\u00b7\ubc18\uc601\uc744 \ub204\ub974\uc138\uc694.');}
 else refresh();
}
function close(){stopPreview();modal.hidden=true;modal.setAttribute('aria-hidden','true');R551UI.sync();if(videoTarget==='message'){window.r5925MessageSync?.(true);}else{window.__r417Admin?.syncNow();window.__r417Admin?.retryVideo();}}
function init(){
 const section=$('r419VideoSettings');if(!section||!$('clockRainVideo'))return;
 const button=document.createElement('button');button.type='button';button.id='r420ChooseVideo';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls','r420VideoModal');button.innerHTML='<svg class="r584-media-icon" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 8 6 4-6 4z"/></svg><span>동영상 선택 · 관리</span><svg class="r584-media-next" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="m9 5 7 7-7 7"/></svg>';
 const current=document.createElement('div');current.className='r420-current-video';current.innerHTML='<strong>\ud604\uc7ac \uc120\ud0dd\ud55c \ub3d9\uc601\uc0c1</strong><span id="r420SelectedVideoName"></span>';
 section.insertAdjacentElement('afterbegin',current);section.insertAdjacentElement('afterbegin',button);
 const label=section.querySelector('label[for="clockRainVideo"]');const openLink=$('r419VideoOpen');
 if(label){const detail=document.createElement('details');detail.className='r420-manual';const summary=document.createElement('summary');summary.textContent='\uacbd\ub85c \uc9c1\uc811 \uc785\ub825 (\ud544\uc694\ud560 \ub54c)';detail.append(summary);section.insertBefore(detail,label);detail.append(label);if(openLink)detail.append(openLink);}
 modal=document.createElement('section');modal.id='r420VideoModal';modal.hidden=true;modal.setAttribute('aria-hidden','true');
 modal.innerHTML='<div class="r420-dialog" role="dialog" aria-modal="true" aria-labelledby="r420ModalTitle">'+
 '<header class="r420-top"><div><strong id="r420ModalTitle">\ub3d9\uc601\uc0c1 \uc120\ud0dd \u00b7 \uad00\ub9ac</strong><p>ds-test GitHub\uc758 images\u00b7videos \ud3f4\ub354</p></div><button type="button" id="r420Close" class="r548-close" aria-label="동영상 선택 닫기">×</button></header>'+
 '<div class="r420-current"><span>\ud604\uc7ac \uc120\ud0dd\ud55c \ub3d9\uc601\uc0c1</span><b id="r420CurrentVideo"></b><span>\uc120\ud0dd\ud558\uba74 \ubbf8\ub9ac\ubcf4\uae30\uc5d0 \ubc18\uc601\ub429\ub2c8\ub2e4. \uc2e4\uc81c 디스플레이\uc5d0\ub294 \uc800\uc7a5\u00b7\ubc18\uc601 \ud6c4 \uc801\uc6a9\ub429\ub2c8\ub2e4.</span></div>'+
 '<div class="r420-head"><strong>\ub4f1\ub85d\ub41c \ub3d9\uc601\uc0c1</strong><button type="button" id="r420Refresh">\ubaa9\ub85d \uc0c8\ub85c\uace0\uce68</button></div>'+
 '<div id="r420VideoList" aria-live="polite"></div><div id="r420VideoStatus" class="r420-status" role="status"></div><p class="r420-note">GitHub \ud3f4\ub354\uc5d0 \uc62c\ub9b0 MP4\u00b7WebM \ud30c\uc77c\uc744 \ubcf4\uc5ec\uc90d\ub2c8\ub2e4. \uc5c5\ub85c\ub4dc\ub294 GitHub\uc5d0\uc11c \uc9c1\uc811 \uc9c4\ud589\ud558\uc138\uc694.</p></div>';
 modal.insertAdjacentHTML('beforeend','<section id="r5923VideoPopup" role="dialog" aria-modal="true" aria-labelledby="r5923VideoTitle" aria-hidden="true" hidden><div class="r5923-popup-panel"><header><button type="button" id="r5923VideoClose" aria-label="동영상 미리보기 닫기"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><div><strong>동영상 미리보기</strong><div id="r5923VideoTitle"></div></div></header><div id="r5923VideoStage"><video id="r420PreviewVideo" muted playsinline loop preload="none" hidden></video></div><p id="r5923VideoError" role="status" hidden>동영상을 재생하지 못했습니다. 파일 또는 연결 상태를 확인하세요.</p></div></section>');
 document.body.appendChild(modal);dialog=modal.querySelector('.r420-dialog');player=$('r420PreviewVideo');popup=$('r5923VideoPopup');
 $('r5923VideoClose').addEventListener('click',closePopup);
 player.addEventListener('error',()=>{if(!playingPath)return;$('r5923VideoError').hidden=false;activeThumb?.classList.add('r5923-failed');state('동영상을 재생하지 못했습니다: '+playingPath,'error');});
 player.addEventListener('playing',()=>{$('r5923VideoError').hidden=true;activeThumb?.classList.remove('r5923-failed');});
 $('r420ChooseVideo')?.addEventListener('click',()=>open('clock'));window.r5925OpenVideoPicker=()=>open('message');$('r420Close')?.addEventListener('click',close);$('r420Refresh')?.addEventListener('click',refresh);
 /* R551: backdrop is delegated to the top-layer manager. */
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden){if(!popup.hidden)closePopup();else close();}});
 $('clockRainVideo')?.addEventListener('input',updateCurrent);
 updateCurrent();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
