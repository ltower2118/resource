
(function(){'use strict';
 const $=id=>document.getElementById(id), modal=$('r322ImageManager'); if(!modal)return;
 const OWNER='ltower2118',REPO='resource',BRANCH='main',FOLDER='ds-test/images';
 let items=[],busy=false;let r324Target='clock';let deletingName='';let selectionEpoch=0;
 let listSource='none',refreshFlight=null;const cacheKey='ds-test:r5924:image-list:'+OWNER+'/'+REPO+'/'+BRANCH+'/'+FOLDER;
 function api(){if(typeof apiUrl!=='function'||!apiUrl())throw Error('Apps Script 주소를 확인하세요.');return apiUrl()}
 function status(text,type){const el=$('r322Status');el.textContent=text;el.className=type||'';el.setAttribute('role','status');el.setAttribute('aria-live','polite');}
 function key(){const v=String($('key')?.value||'').trim();if(!v)throw Error('설정 저장 영역에 관리자 키를 먼저 입력하세요.');return v}
 function callbackGet(params){return new Promise((resolve,reject)=>{const cb='r322cb_'+Math.random().toString(36).slice(2);const s=document.createElement('script');let done=false;const timer=setTimeout(()=>finish(Error('서버 응답 시간 초과')),20000);function finish(err,data){if(done)return;done=true;clearTimeout(timer);delete window[cb];s.remove();err?reject(err):resolve(data)}window[cb]=data=>finish(null,data);s.onerror=()=>finish(Error('Apps Script 연결 실패'));const q=new URLSearchParams({...params,callback:cb,_:String(Date.now())});s.src=r468RouteUrl(api()+'?'+q);document.head.appendChild(s)})}
 function post(payload){return new Promise((resolve,reject)=>{let frame,form;try{frame=document.createElement('iframe');const target='r322post_'+Date.now()+'_'+Math.random().toString(36).slice(2);frame.name=target;frame.style.display='none';form=document.createElement('form');form.method='POST';form.action=r468RouteUrl(api(),true);form.target=target;form.style.display='none';const input=document.createElement('input');input.type='hidden';input.name='payload';input.value=JSON.stringify({...payload,r468Player:r468Context.id});form.appendChild(input);document.body.append(frame,form);form.submit();setTimeout(()=>{form.remove();frame.remove()},90000);resolve(true)}catch(e){form?.remove();frame?.remove();reject(e)}})}
 function reqId(){return 'r289_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,14)}
 async function sendAndWait(payload){const id=payload.requestId;await post(payload);for(let i=0;i<30;i++){await new Promise(r=>setTimeout(r,900));const result=await callbackGet({action:'imageStatus',requestId:id});if(result&&result.state&&result.state!=='pending'){if(!result.ok)throw Error(result.error||'이미지 작업 실패');return result}}throw Error('서버 처리 결과 확인 시간 초과. 목록을 새로고침해 결과를 확인하세요.')}
 function syncAuthUI(){const ok=!!String($('key')?.value||'').trim();const box=$('r322AdminUpload');if(box)box.hidden=!ok;const note=$('r322AdminAuthNote');if(note)note.hidden=ok;}
 function currentPaths(){const ids=['background','messageBackgroundImage','weatherBackgroundImage','clockRainImage'];return ids.map(id=>String($(id)?.value||'').replace(/^images\//,'')).filter(Boolean)}
 function currentSelected(){const id={clock:'background',message:'messageBackgroundImage',weather:'weatherBackgroundImage','clock-rain':'clockRainImage'}[r324Target]||'background';return [String($(id)?.value||'').replace(/^images\//,'')].filter(Boolean)}
 function render(){
  const host=$('r322ImageList'), dialog=modal.querySelector('.r322-dialog');
  const dialogY=dialog?.scrollTop||0;
  host.replaceChildren();
  const selected=currentSelected(), current=$('r322Current');
  current.replaceChildren();
  const label=document.createElement('span');label.className='r412-current-label';label.textContent='\ud604\uc7ac \uc120\ud0dd\ud55c \uc774\ubbf8\uc9c0';
  const filename=document.createElement('strong');filename.className='r412-current-filename';filename.textContent=selected[0]||'\uc120\ud0dd \uc548 \ub428';
  current.append(label,filename);
  if(!items.length){host.textContent='\ub4f1\ub85d\ub41c \uc774\ubbf8\uc9c0\uac00 \uc5c6\uc2b5\ub2c8\ub2e4.';if(dialog)dialog.scrollTop=dialogY;return}
  for(const item of items){
   const card=document.createElement('article');card.className='r322-item';card.dataset.imageName=item.name;
   const isSelected=selected.includes(item.name);
   if(isSelected){card.classList.add('selected');card.setAttribute('aria-current','true')}
   const img=document.createElement('img');img.className='r322-thumb';img.loading='lazy';img.alt=item.name;
   img.src='https://raw.githubusercontent.com/'+OWNER+'/'+REPO+'/'+BRANCH+'/'+FOLDER+'/'+encodeURIComponent(item.name);
   img.onerror=()=>{img.alt='\ubbf8\ub9ac\ubcf4\uae30 \ubd88\ub7ec\uc624\uae30 \uc2e4\ud328';img.style.opacity='.25'};
   const name=document.createElement('div');name.className='r322-name';name.textContent=item.name;
   if(isSelected){const chip=document.createElement('span');chip.className='r412-choice-chip';chip.textContent='\u2713 \uc120\ud0dd\ub428';card.appendChild(chip)}
   const actions=document.createElement('div');actions.className='r322-actions';
   const choose=document.createElement('button');choose.type='button';choose.textContent=isSelected?'\u2713 \uc120\ud0dd\ub428':'\uc120\ud0dd';
   choose.className=isSelected?'r412-already-chosen':'secondary';choose.setAttribute('aria-pressed',String(isSelected));
   choose.onclick=()=>chooseImage(item.name);
   const del=document.createElement('button');del.type='button';del.textContent=deletingName===item.name?'\uc0ad\uc81c \uc911\u2026':(/^weather_/i.test(item.name)?'\uae30\ubcf8 \uc774\ubbf8\uc9c0':'\uc0ad\uc81c');
   del.className='r322-delete';del.disabled=busy||listSource!=='server'||/^weather_/i.test(item.name)||!String($('key')?.value||'').trim();
   del.title=del.disabled?'\uc0ad\uc81c \ucc98\ub9ac \uc911\uc774\uac70\ub098 \uad00\ub9ac\uc790 \uc778\uc99d\uc774 \ud544\uc694\ud569\ub2c8\ub2e4. \uae30\ubcf8 \ub0a0\uc528 \uc774\ubbf8\uc9c0\ub294 \uc0ad\uc81c\ud560 \uc218 \uc5c6\uc2b5\ub2c8\ub2e4.':'';
   del.onclick=()=>deleteImage(item);actions.append(choose,del);card.append(img,name,actions);host.append(card);
  }
  if(dialog)dialog.scrollTop=dialogY;
 }
 function showChoiceStatus(path){
  const el=$('r322Status');el.replaceChildren();el.className='ok r412-choice-alert';
  el.setAttribute('role','status');el.setAttribute('aria-live','polite');
  function line(cls,content){const node=document.createElement('div');node.className=cls;node.textContent=content;el.appendChild(node)}
  line('r412-alert-title','\u2713 \uc774\ubbf8\uc9c0\ub97c \uc120\ud0dd\ud588\uc2b5\ub2c8\ub2e4');
  line('r412-alert-filename',path);
  line('r412-alert-note','\ubbf8\ub9ac\ubcf4\uae30\uc5d0 \ubc18\uc601\ub418\uc5c8\uc2b5\ub2c8\ub2e4');
  line('r412-alert-action','\uc800\uc7a5\u00b7\ubc18\uc601\uc744 \ub204\ub974\uba74 디스플레이\uc5d0 \uc801\uc6a9\ub429\ub2c8\ub2e4');
 }
 function chooseImage(name){
  selectionEpoch++;
  const path='images/'+name;
  const dialog=modal.querySelector('.r322-dialog');
  const dialogY=dialog?.scrollTop||0, windowY=window.scrollY, scrollX=window.scrollX;
  let targets=[{clock:'background',message:'messageBackgroundImage',weather:'weatherBackgroundImage','clock-rain':'clockRainImage'}[r324Target]||'background'];
  let applied=false;
  for(const id of targets){const el=$(id);if(el){el.value=path;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));applied=true}}
  if(!applied){const fallback=['background','messageBackgroundImage','weatherBackgroundImage'].map(id=>$(id)).find(Boolean);if(fallback){fallback.value=path;fallback.dispatchEvent(new Event('input',{bubbles:true}));applied=true}}
  const modeId={clock:'clockBackgroundMode',message:'messageBackgroundMode',weather:'weatherBackgroundMode','clock-rain':null}[r324Target];
  if($(modeId)){$(modeId).value='image';$(modeId).dispatchEvent(new Event('change',{bubbles:true}))}
  window.r324Sync?.();
  render();showChoiceStatus(path);
  // Selecting a thumbnail must not navigate the editor or jump the modal's scroll position.
  const chosenEpoch=selectionEpoch;const restore=()=>{if(chosenEpoch!==selectionEpoch||modal.hidden)return;window.scrollTo({left:scrollX,top:windowY,behavior:'instant'});if(dialog)dialog.scrollTop=dialogY};
  restore();requestAnimationFrame(restore);setTimeout(restore,65);setTimeout(restore,220);
 }
 // R593: retain a verified list, and offer a public read-only fallback on server failure.
 function cleanItems(raw){return Array.isArray(raw)?raw.filter(x=>x&&typeof x.name==='string'&&/\.(?:jpe?g|png|webp)$/i.test(x.name)&&!/[\\/]/.test(x.name)&&!/[\x00-\x1f]/.test(x.name)).map(x=>({name:x.name,sha:typeof x.sha==='string'?x.sha:''})):[];}
 function saveList(){try{localStorage.setItem(cacheKey,JSON.stringify({at:Date.now(),items}));}catch(_){}}
 function restoreList(){try{const c=JSON.parse(localStorage.getItem(cacheKey)||'null');if(c&&Array.isArray(c.items)&&Number.isFinite(c.at)){items=cleanItems(c.items);listSource='cache';return true;}}catch(_){}return false;}
 async function fetchList(){if(typeof window.r468Ensure==='function')await window.r468Ensure();const data=await callbackGet({action:'imageList'});if(!data||!data.ok)throw Error(data?.error||'목록 조회 실패');if(!Array.isArray(data.images))throw Error('이미지 목록 응답 형식 오류');items=cleanItems(data.images);listSource='server';saveList();render();return items;}
 async function publicList(){const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),8000);try{const url='https://api.github.com/repos/'+OWNER+'/'+REPO+'/contents/'+FOLDER+'?ref='+BRANCH;const res=await fetch(url,{headers:{Accept:'application/vnd.github+json'},cache:'default',signal:ctl.signal});if(!res.ok)throw Error('GitHub HTTP '+res.status);const data=await res.json();if(!Array.isArray(data))throw Error('GitHub 목록 형식 오류');items=cleanItems(data.filter(x=>x.type==='file'));listSource='public';saveList();render();}finally{clearTimeout(timer)}}
 async function refresh(){
  if(busy){status('이미지 작업 중입니다. 완료 후 다시 조회하세요.');return}
  if(refreshFlight)return refreshFlight;
  const startedAt=selectionEpoch;
  status('GitHub 이미지 목록 조회 중...');
  refreshFlight=(async()=>{try{await fetchList();if(startedAt===selectionEpoch)status('이미지 '+items.length+'개를 불러왔습니다.','ok')}
  catch(e){const reason=String(e.message||e);if(listSource==='server'||listSource==='public')listSource='cache';render();
   try{await publicList();if(startedAt===selectionEpoch)status('서버 조회 실패 ('+reason+') · 공개 GitHub 목록 '+items.length+'개를 읽기 전용으로 불러왔습니다. 삭제하려면 서버 연결을 복구하세요.');}
   catch(f){if(listSource==='none'&&!restoreList()){items=cleanItems(currentPaths().map(name=>({name})));listSource='known';}render();
    if(startedAt===selectionEpoch)status('이미지 목록 조회 실패: '+reason+' / '+String(f.message||f)+(listSource==='cache'?' · 이전 목록을 표시합니다.':listSource==='known'?' · 현재 설정에 등록된 파일만 표시합니다.':'')+' 삭제는 서버 조회 성공 후 가능합니다. 잠시 후 목록을 새로고침하세요.','error');}
  }finally{refreshFlight=null}})();return refreshFlight;
 }
 async function deleteImage(item){
  if(busy){status('다른 이미지 작업이 진행 중입니다.');return}
  try{
   const adminKey=key();
   if(listSource!=='server')throw Error('서버 목록을 새로고침한 뒤 삭제하세요.');
   if(/^weather_/i.test(item.name))throw Error('기본 날씨 애니메이션 이미지는 삭제할 수 없습니다.');
   if(!confirm('['+item.name+'] 이미지를 GitHub에서 영구 삭제하시겠습니까?\n삭제 후에는 되돌리려면 다시 업로드해야 합니다.'))return;
   const refs=[['날짜·시간','background','clockBackgroundMode'],['문자','messageBackgroundImage','messageBackgroundMode'],['날씨','weatherBackgroundImage','weatherBackgroundMode']];
   if(String($('clockRainImage')?.value||'')==='images/'+item.name && $('clockRainMode')?.value!=='off'){status('비 오는 날 배경으로 사용 중인 이미지입니다. 먼저 다른 파일을 지정하고 저장하세요.','error');return;}
   const used=refs.filter(([label,id,mode])=>String($(id)?.value||'').split('?')[0]==='images/'+item.name && String($(mode)?.value||'image')==='image').map(x=>x[0]);
   if(used.length){
    if(!confirm('주의: ['+item.name+'] 이미지는 현재 편집 중인 '+used.join('·')+' 페이지에서 사용하고 있습니다.\n삭제하면 배경 표시가 깨질 수 있습니다.\n\n계속 삭제를 요청하시겠습니까?'))return;
    status('현재 사용 중인 이미지입니다. 다른 배경을 선택하고 저장·반영한 뒤 삭제하세요.','error');
    return; // 서버도 저장된 설정의 참조를 검사하여 삭제를 차단함
   }
   busy=true;R551UI.busyMark(modal,true);deletingName=item.name;render();$('r322Refresh').disabled=true;$('r322Upload').disabled=true;
   status('삭제 중… '+item.name+'\nGitHub 처리 결과를 확인하고 있습니다.');
   await sendAndWait({action:'imageDelete',adminKey,name:item.name,sha:item.sha,requestId:reqId()});
   status('GitHub 삭제 완료. 이미지 목록을 자동 갱신하고 있습니다…');
   let removed=false;
   for(let attempt=0;attempt<5;attempt++){
    try{await fetchList();if(!items.some(x=>x.name===item.name)){removed=true;break}}catch(e){if(attempt===4)throw e}
    await new Promise(r=>setTimeout(r,1100));
   }
   if(!removed)throw Error('GitHub 삭제 응답은 성공했으나 목록 갱신이 지연되고 있습니다. 잠시 후 목록 새로고침을 눌러 확인하세요.');
   status('삭제 완료: '+item.name+'\n목록 자동 갱신 완료 · 현재 '+items.length+'개','ok');
  }catch(e){status('삭제 실패: '+String(e.message||e),'error')}
  finally{busy=false;R551UI.busyMark(modal,false);deletingName='';$('r322Refresh').disabled=false;$('r322Upload').disabled=false;render()}
 }
 async function upload(){if(busy||modal.dataset.r551Busy==='true')return;busy=true;R551UI.busyMark(modal,true);$('r322Upload').disabled=true;R551UI.busyMark($('r322Upload'),true);try{const adminKey=key(),file=$('r322File').files[0];if(!file)throw Error('업로드할 이미지 파일을 선택하세요.');if(file.size>2*1024*1024)throw Error('이미지는 2MB 이하만 업로드할 수 있습니다.');const ext=(file.name.match(/\.(jpg|jpeg|png|webp)$/i)||[])[1];if(!ext)throw Error('JPG·PNG·WebP 파일만 업로드할 수 있습니다.');let name=String($('r322FileName').value||file.name).trim();if(!/^[a-zA-Z0-9_-]{1,70}\.(png|jpg|jpeg|webp)$/i.test(name))throw Error('파일명은 영문·숫자·밑줄·하이픈과 이미지 확장자만 사용할 수 있습니다.');const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]||'');reader.onerror=()=>reject(Error('파일을 읽지 못했습니다.'));reader.readAsDataURL(file)});busy=true;$('r322Upload').disabled=true;status('GitHub 업로드 중: '+name);await sendAndWait({action:'imageUpload',adminKey,name,content:data,overwrite:$('r322Overwrite').checked,requestId:reqId()});$('r322File').value='';$('r322FileName').value='';try{await fetchList();status('업로드 성공: '+name,'ok')}catch(e){listSource='cache';status('업로드는 완료되었습니다. 목록 갱신 실패: '+String(e.message||e),'error')}}catch(e){status(e.message,'error')}finally{R551UI.busyMark(modal,false);R551UI.busyMark($('r322Upload'),false);busy=false;$('r322Upload').disabled=false}}
 function open(target){r324Target=['clock','message','weather','clock-rain'].includes(target)?target:(document.querySelector('#v42Tabs .v42-tab.active')?.textContent.includes('날씨')?'weather':document.querySelector('#v42Tabs .v42-tab.active')?.textContent.includes('문자')?'message':'clock');$('r322Title').textContent='배경 이미지 선택 · 관리';modal.hidden=false;modal.setAttribute('aria-hidden','false');R551UI.opened(modal);syncAuthUI();if(listSource==='none')restoreList();render();if(listSource==='none')$('r322ImageList').textContent='이미지 목록을 불러오는 중…';refresh()}
 function close(){selectionEpoch++;modal.hidden=true;modal.setAttribute('aria-hidden','true');R551UI.sync()}
 $('r322OpenImageManager')?.addEventListener('click',()=>open('clock'));$('v322WeatherImageManager')?.addEventListener('click',()=>open('weather'));window.r324OpenImageManager=open;$('key')?.addEventListener('input',()=>{syncAuthUI();if(!modal.hidden)render()});$('r322Close').addEventListener('click',close);/* R551: backdrop is delegated to the top-layer manager. */$('r322Refresh').addEventListener('click',refresh);$('r322Upload').addEventListener('click',upload);$('r322File').addEventListener('change',()=>{const f=$('r322File').files[0];if(f&&!$('r322FileName').value)$('r322FileName').value=f.name});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.hidden)close()});
})();
