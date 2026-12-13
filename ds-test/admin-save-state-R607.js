/* R607: base settings save/load state adapter.
   Extracted from the original inline adapter without changing its lock key,
   button set, wrapper order, arguments, context, or click behavior. */
(function(){'use strict';
 const $=id=>document.getElementById(id);
 // Capture final wrappers, so every preflight remains inside the same lock.
 const prevSave=save,prevLoad=load;
 save=function(){const args=arguments,ctx=this;return R551UI.run('base-settings',['save','load','v42QuickSave','v42QuickLoad'],()=>prevSave.apply(ctx,args));};
 load=function(){const args=arguments,ctx=this;return R551UI.run('base-settings',['save','load','v42QuickSave','v42QuickLoad'],()=>prevLoad.apply(ctx,args));};
 $('save').onclick=()=>save();$('load').onclick=()=>load();
 // Read-only status hook for diagnostics and future modules; no save behavior is changed.
 window.R607SaveState=Object.freeze({isBusy:()=>R551UI.pending('base-settings')});
})();
