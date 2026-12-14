import { useEffect, useState } from 'react'
import { Download, Monitor, CheckCircle2, X } from 'lucide-react'
import { checkOfflineReady, isStandalone, prepareOffline, type InstallStatus } from '../core/desktop'
type InstallPrompt=Event & {prompt:()=>Promise<void>;userChoice:Promise<{outcome:'accepted'|'dismissed'}>}
export function DesktopAccess(){
 const [open,setOpen]=useState(false),[status,setStatus]=useState<InstallStatus>('idle'),[error,setError]=useState(''),[prompt,setPrompt]=useState<InstallPrompt|null>(null),[standalone,setStandalone]=useState(isStandalone)
 useEffect(()=>{
  if(standalone)return
  void checkOfflineReady().then(ready=>{if(ready)setStatus('ready')}).catch(()=>{})
  const before=(e:Event)=>{e.preventDefault();setPrompt(e as InstallPrompt)}
  const installed=()=>{setStandalone(true);setPrompt(null)}
  window.addEventListener('beforeinstallprompt',before);window.addEventListener('appinstalled',installed)
  return()=>{window.removeEventListener('beforeinstallprompt',before);window.removeEventListener('appinstalled',installed)}
 },[standalone])
 const prepare=async()=>{setStatus('preparing');setError('');try{await prepareOffline();setStatus('ready')}catch(e){setError(e instanceof Error?e.message:'Offline preparation failed.');setStatus('failed')}}
 const install=async()=>{if(!prompt)return;try{await prompt.prompt();await prompt.userChoice;setPrompt(null)}catch(e){setError(e instanceof Error?e.message:'Use your browser menu to install.')}}
 if(standalone)return <span className="desktop-edition"><Monitor size={15}/> Desktop edition</span>
 return <div className="desktop-access"><button className="outline-button" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><Monitor size={17}/><span>Desktop app</span></button>{open&&<div className="desktop-popover" role="dialog" aria-label="Install AnatomyLab desktop app"><div className="desktop-popover-heading"><div><h3>Install AnatomyLab</h3><p>Study offline on this computer.</p></div><button aria-label="Close desktop options" onClick={()=>setOpen(false)}><X size={18}/></button></div>{status==='ready'?<div className="offline-ready"><CheckCircle2 size={18}/><span><strong>Offline assets ready</strong><small>The atlas, lessons and simulations are saved on this device.</small></span></div>:<button className="primary-button" disabled={status==='preparing'} onClick={()=>void prepare()}><Download size={16}/>{status==='preparing'?'Downloading anatomy assets…':'Prepare offline copy'}</button>}{error&&<p className="desktop-error" role="alert">{error}</p>}{status==='ready'&&<>{prompt?<button className="primary-button" onClick={()=>void install()}><Monitor size={16}/> Install desktop app</button>:<p className="desktop-instructions">Open the Edge or Chrome menu and choose <strong>Install AnatomyLab</strong> or <strong>Install page as app</strong>.</p>}<p className="desktop-instructions">The installed app uses the same 3D viewer. External reference links still need internet.</p></>}</div>}</div>
}
