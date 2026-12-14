export type InstallStatus='idle'|'preparing'|'ready'|'failed'
export function isPackagedDesktop(){
 return location.protocol==='tauri:'||location.hostname==='tauri.localhost'||new URLSearchParams(location.search).get('desktop')==='1'
}
export function isStandalone(){
 return isPackagedDesktop()||window.matchMedia('(display-mode: standalone)').matches
}
export async function checkOfflineReady(){
 if(!('serviceWorker' in navigator)||!('caches' in window))return false
 const registration=await navigator.serviceWorker.getRegistration('/')
 if(!registration?.active)return false
 const keys=await caches.keys()
 return keys.some(key=>key.startsWith('anatomylab-static-'))
}
export async function prepareOffline(){
 if(!('serviceWorker' in navigator)||!('caches' in window))throw new Error('Offline installation is not supported by this browser.')
 const registration=await navigator.serviceWorker.register('/sw.js',{scope:'/'})
 if(await checkOfflineReady())return
 await new Promise<void>((resolve,reject)=>{
  let worker:ServiceWorker|null=registration.installing??registration.waiting??registration.active
  const cleanup=()=>{window.clearTimeout(timer);registration.removeEventListener('updatefound',onUpdate);worker?.removeEventListener('statechange',onState)}
  const onState=()=>{
   if(worker?.state==='activated'){cleanup();resolve()}
   else if(worker?.state==='redundant'){cleanup();reject(new Error('Could not download all offline assets. Retry while online.'))}
  }
  const onUpdate=()=>{worker?.removeEventListener('statechange',onState);worker=registration.installing??registration.waiting??registration.active;worker?.addEventListener('statechange',onState);onState()}
  const timer=window.setTimeout(()=>{cleanup();reject(new Error('Offline setup is taking longer than expected. Try again once the download finishes.'))},60000)
  registration.addEventListener('updatefound',onUpdate)
  worker?.addEventListener('statechange',onState);onState()
 })
 if(!await checkOfflineReady())throw new Error('Offline files are not ready. Please retry.')
}
