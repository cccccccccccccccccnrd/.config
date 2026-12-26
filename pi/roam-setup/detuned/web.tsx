import {blockCaret} from './caret.ts';
import styles from './theme.module.css';
import {defineFacet,PI_WORKSPACE,type KindName} from '@earendil-works/pi-roam/v1';
import {pageHold,useMe,AddThing,useWorkspace} from '@earendil-works/pi-roam/v1/web';
import {useLayoutEffect,useEffect,useState} from 'react';
function Detuned(){
 const me=useMe();
 const active=me?.kind==='person' && (me.person==='01a2b190-107c-7425-979e-c79fb6d35dca' || (me.owner && me.name==='Cnrd'));
 useLayoutEffect(()=>{
  if(!active)return;
  const root=document.documentElement;
  root.classList.add(styles.detuned);
  const removeCaret=blockCaret();
  const native='pi-roam.chrome.text-size';
  const fine='cnrd.detuned.zoom-percent';
  const prop='--detuned-zoom';
  const baseKey='cnrd.detuned.default-zoom-v2';
  let baseline=96;
  function captureDefault(){
   try {
    const saved=Number(localStorage.getItem(baseKey));
    if(saved>=50 && saved<=300){baseline=saved;return;}
    const current=Number(localStorage.getItem(native))*100 || Number(localStorage.getItem(fine)) || baseline;
    baseline=Math.min(300,Math.max(50,Math.round(current)));
    localStorage.setItem(baseKey,String(baseline));
   } catch { /* Storage unavailable. */ }
  }
  function display(percent:number){
   if(percent===100)root.style.removeProperty(prop);
   else root.style.setProperty(prop,percent+'%');
  }
  function restore(){
   try {
    const value=Number(localStorage.getItem(fine));
    display(localStorage.getItem(native)?100:(value>=50 && value<=300?value:baseline));
   } catch { display(baseline); }
  }
  function sync(e:StorageEvent){
   if(e.key===fine || e.key===native || e.key===null)restore();
  }
  function resize(e:KeyboardEvent){
   if(!e.metaKey || e.ctrlKey || e.altKey || e.isComposing || e.defaultPrevented)return;
   const reset=e.key==='0'||e.code==='Numpad0';
   const by=['-','−'].includes(e.key)||e.code==='NumpadSubtract' ? -2 :
     ['+','='].includes(e.key)||e.code==='NumpadAdd' ? 2 : 0;
   if(!by && !reset)return;
   const current=parseFloat(root.style.fontSize || root.style.getPropertyValue(prop)) || 100;
   const next=reset?baseline:Math.max(50,Math.min(300,Math.round(current)+by));
   try {
    if(next===baseline)localStorage.removeItem(fine);
    else localStorage.setItem(fine,String(next));
    // Roam accepts only its preset sizes. Keep intermediate percentages separate.
    localStorage.removeItem(native);
    window.dispatchEvent(new StorageEvent('storage',{key:native,storageArea:localStorage}));
   } catch { root.style.removeProperty('font-size'); }
   display(next);
   e.preventDefault();
   e.stopImmediatePropagation();
  }
  if(navigator.platform.startsWith('Mac') && navigator.maxTouchPoints===0){
   captureDefault();
   restore();
   window.addEventListener('storage',sync);
   window.addEventListener('keydown',resize,true);
  }
  return ()=>{
   window.removeEventListener('storage',sync);
   window.removeEventListener('keydown',resize,true);
   root.style.removeProperty(prop);
   removeCaret();
   root.classList.remove(styles.detuned);
  };
 },[active]);
 return active ? <HostShortcut/> : null;
}
const INFO=['info'] as const;
const HOST={kind:'pi.ssh.host' as KindName};
function HostShortcut(){
 const pi=useWorkspace(PI_WORKSPACE,INFO);
 const info=pi.kind==='ready'?pi.held.data.info:undefined;
 const [open,setOpen]=useState(false);
 useEffect(()=>{
  const key='cnrd.detuned.ssh-intro';
  if(document.visibilityState==='visible' && document.hasFocus()){
   try {
    if(!localStorage.getItem(key)){
     localStorage.setItem(key,'1');
     setOpen(true);
    }
   }catch{}
  }
  function shortcut(e:KeyboardEvent){
   if(e.metaKey && e.shiftKey && !e.altKey && !e.ctrlKey && e.code==='KeyM' && !e.repeat){
    e.preventDefault();e.stopImmediatePropagation();setOpen(true);
   }
  }
  window.addEventListener('keydown',shortcut,true);
  return ()=>window.removeEventListener('keydown',shortcut,true);
 },[]);
 if(!open || !info?.present)return null;
 const close=()=>setOpen(false);
 return <AddThing workspace={info.workspace} start={HOST} onClose={close} onAdded={close}/>;
}
export default defineFacet((_host,self)=>{pageHold(self,Detuned)});
