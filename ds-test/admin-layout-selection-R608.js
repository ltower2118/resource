/* DS-TEST R608 - isolated layout-editor text selection bookmark engine.
 * Stores selection offsets rather than DOM Range so toolbar focus does not
 * invalidate the selected text. Does not read or write layout/save data.
 */
(function(global){
  'use strict';
  let bookmark = null;
  function editorRoot(){ return document.querySelector('#pvMessage .message-content'); }
  function offsets(root, range){
    const startRange=range.cloneRange(), endRange=range.cloneRange();
    startRange.selectNodeContents(root);
    startRange.setEnd(range.startContainer,range.startOffset);
    endRange.selectNodeContents(root);
    endRange.setEnd(range.endContainer,range.endOffset);
    return {start:startRange.toString().length,end:endRange.toString().length};
  }
  function remember(){
    const root=editorRoot(),selection=global.getSelection();
    if(!root||!selection||!selection.rangeCount||selection.isCollapsed)return false;
    const range=selection.getRangeAt(0);
    if(!root.contains(range.commonAncestorContainer))return false;
    bookmark=offsets(root,range);
    return true;
  }
  function range(){
    const root=editorRoot();
    if(!root||!bookmark||bookmark.end<=bookmark.start)return null;
    const walker=document.createTreeWalker(root,global.NodeFilter.SHOW_TEXT);
    let node,position=0,start=null,end=null;
    while((node=walker.nextNode())){
      const length=node.textContent.length;
      if(!start&&bookmark.start<=position+length)
        start={node,offset:Math.max(0,bookmark.start-position)};
      if(bookmark.end<=position+length){
        end={node,offset:Math.max(0,bookmark.end-position)};
        break;
      }
      position+=length;
    }
    if(!start||!end)return null;
    const result=document.createRange();
    result.setStart(start.node,start.offset);
    result.setEnd(end.node,end.offset);
    return result;
  }
  function clear(){bookmark=null;}
  function has(){return !!bookmark&&bookmark.end>bookmark.start;}
  global.DSLayoutSelectionR608=Object.freeze({remember,range,clear,has});
})(window);
