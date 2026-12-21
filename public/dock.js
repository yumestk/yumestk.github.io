const $=s=>document.querySelector(s)
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const cat=`<svg class="kit" aria-hidden="true" viewBox="0 0 24 22" shape-rendering="crispEdges">
<path fill="currentColor" d="M2 2h2v1h2v2h2v1h8V5h2V3h2V2h2v8h1v7h-2v2h-4v1H7v-1H3v-2H1v-7h1z"/>
<g fill="var(--cutout)"><path d="M4 5h1v1h1v1H4zM19 5h1v2h-2V6h1zM11 15h2v1h-2z"/>
<path class="shut" d="M5 13h5v1H5zM14 13h5v1h-5z"/>
<path class="look" d="M7 11h2v4H7zM15 11h2v4h-2z"/></g></svg>`
// The resting label stays visible until the capsule has room for another word.
const prompts=['Search my notes…','What am I building?','What’s on Side B?','Say hi to Kirari']
function islandPrompts(dock,find,panel){
  let timer, active=false, pointer=false
  function reset(){
    clearTimeout(timer)
    active=false
    dock.classList.remove('prompting')
    const label=find.querySelector('.island-label')
    if(label){label.textContent='Search';label.classList.remove('hold')}
  }
  function sync(){
    const label=find.querySelector('.island-label')
    if(!label || panel.open || dock.classList.contains('quiet') || document.hidden ||
       !pointer)return reset()
    if(active)return
    active=true
    dock.classList.add('prompting')
    if(motion.matches){label.textContent=prompts[0];return}
    let index=0, length=label.textContent.length
    function step(deleting=false){
      const phrase=prompts[index]
      length+=deleting?-1:1
      label.textContent=phrase.slice(0,length)
      const complete=length===phrase.length
      label.classList.toggle('hold',complete)
      if(complete){
        timer=setTimeout(()=>step(true),2100)
      }else if(length===0){
        index=(index+1)%prompts.length
        timer=setTimeout(step,280)
      }else{
        const next=phrase[length]
        const delay=deleting?38:next===' '?115:next==='?'||next==='…'?150:72
        timer=setTimeout(()=>step(deleting),delay)
      }
    }
    timer=setTimeout(step,145)
  }
  dock.addEventListener('pointerenter',e=>{
    if(e.pointerType!=='mouse'||!matchMedia('(hover:hover) and (pointer:fine)').matches)return
    pointer=true
    sync()
  })
  dock.addEventListener('pointerleave',()=>{pointer=false;reset()})
  motion.addEventListener('change',()=>{reset();sync()})
  document.addEventListener('visibilitychange',sync)
  addEventListener('pagehide',reset)
  return {reset,sync}
}
export function setupDock(){
  const dock=$('#dock'), find=$('#find'), panel=$('#palette')
  const hints=islandPrompts(dock,find,panel)
  const field=$('#q'), results=$('#results'), query=$('#query')
  const echo=document.createElement('div')
  echo.setAttribute('aria-hidden','true')
  echo.className='dock-echo'
  panel.append(echo)
  let closing=false, active=[], sizeAnim
  const searchMark=find.querySelector('svg').outerHTML
  find.setAttribute('aria-label','Search and commands')
  find.innerHTML=cat+'<span class="island-label" aria-hidden="true">Search</span>'+searchMark
  query.querySelector('svg').outerHTML=cat
  field.setAttribute('enterkeyhint','go')
  echo.innerHTML=find.innerHTML
  dock.classList.add('ready')
  dock.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse' && (e.movementX||e.movementY) && dock.classList.contains('quiet')){
      dock.classList.remove('quiet')
      hints.sync()
    }
  })
  // Always interpolate from the current on-screen bounds, even if motion is interrupted.
  function bounds(el){
    const r=el.getBoundingClientRect()
    return {width:r.width+'px',height:r.height+'px',borderRadius:getComputedStyle(el).borderRadius}
  }
  function stop(){
    active.forEach(a=>a.cancel())
    active=[]
    sizeAnim?.cancel()
  }
  function play(el,frames,ms,easing='cubic-bezier(.18,.8,.25,1)'){
    const a=el.animate(frames,{duration:ms,easing})
    active.push(a)
    return a
  }
  function start(){
    const from=bounds(dock)
    hints.reset()
    return from
  }
  function reveal(from){
    closing=false
    panel.classList.remove('closing')
    stop()
    if(motion.matches)return
    const end=bounds(panel)
    const ms=390
    const w=parseFloat(end.width), h=parseFloat(end.height)
    const frames=[from,
      {width:Math.min(w+3,innerWidth-12)+'px',height:h+3+'px',borderRadius:end.borderRadius,offset:.76,easing:'ease-out'},end]
    play(panel,frames,ms,'cubic-bezier(.21,.86,.26,1)')
    play(results,[{opacity:0,transform:'translateY(12px)'},{opacity:0,offset:.15},{opacity:1,transform:'translateY(0)'}],ms,'ease-out')
    play(field,[{opacity:0},{opacity:1}],160)
  }
  function close(immediate=false){
    if(!panel.open)return
    function finish(){
      stop()
      closing=false
      panel.classList.remove('closing')
      dock.classList.add('quiet')
      panel.close()
    }
    if(immediate||motion.matches){finish();return}
    if(closing)return
    closing=true
    const from=bounds(panel)
    stop()
    panel.classList.add('closing')
    const to=bounds(dock)
    {to.width='154px';to.height='46px'}
    const ms=245
    play(results,[{opacity:1},{opacity:0,offset:.58},{opacity:0}],ms)
    play(query,[{opacity:1},{opacity:0,offset:.76},{opacity:0}],ms)
    play(echo,[{opacity:0},{opacity:0,offset:.45},{opacity:1}],ms,'ease-out')
    play(panel,[from,to],ms,'cubic-bezier(.32,.02,.18,1)').onfinish=finish
  }
  function resume(){
    if(closing)reveal(bounds(panel))
    field.focus({preventScroll:true})
  }
  function fit(before){
    if(!before||motion.matches||closing)return
    if(Math.abs(before.list-results.offsetHeight)<1)return
    // When the user types during the entrance, continue from this frame's exact size.
    const moving=active.some(a=>a.playState==='running')
    if(moving)stop()
    sizeAnim?.cancel()
    const end=bounds(panel)
    sizeAnim=panel.animate([before.box,end],{duration:195,easing:'cubic-bezier(.18,.74,.22,1)'})
  }
  panel.addEventListener('cancel',e=>{
    e.preventDefault();close()
  })
  panel.addEventListener('input',()=>{if(closing)resume()})
  return {start,reveal,close,resume,toggle:()=>closing?resume():close(),fit,measure:()=>({list:results.offsetHeight,box:bounds(panel)})}
}
