import {describe,expect,it} from 'vitest'
import {useExplorer} from './store'
import {atlasFrame,getAtlasPart} from './catalog'
import {FULL_BODY_FRAME} from './framing'

describe('body focus navigation',()=>{
 it('requests a new focus even when two atlas organs share a lesson structure',()=>{
  const before=useExplorer.getState().frameRevision
  useExplorer.getState().select('heart',true)
  useExplorer.getState().select('heart',true)
  expect(useExplorer.getState().isFocused).toBe(true)
  expect(useExplorer.getState().frameRevision).toBe(before+2)
  useExplorer.getState().reset()
  expect(useExplorer.getState().isFocused).toBe(false)
 })
 it('uses local organ bounds instead of the full-body frame',()=>{
  for(const name of ['heart','lung-left','brain','spleen','eye-right','femur-left']){
   const part=getAtlasPart(name)
   expect(part).toBeDefined()
   expect(atlasFrame(part!).size[1]).toBeLessThan(FULL_BODY_FRAME.size[1])
  }
 })
})
