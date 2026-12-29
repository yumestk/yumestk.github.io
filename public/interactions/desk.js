import { posts, read, plain } from '/site-data.js?v=3'
const presets=[
  [4,'galgame-remote-streaming','本来只是想在图书馆摸鱼推个 Galgame'],
  [20,'weekly-002','我的第一反应是：我也是别人吗？'],
  [36,'weekly-001','但我现在打完这一串字，又感觉能打字了']
].map(([step,id,line])=>{
  const p=posts.find(p=>p.slug===id)
  return p&&{step,p,line:plain(p.html).includes(line)?line:p.description}
}).filter(Boolean)

const freq=i=>(88+i*.5).toFixed(1)
const marks='╳⠿⠇⠋⢹⡽·⠯'
const reduced=matchMedia('(prefers-reduced-motion:reduce)')
// Text only. The "stations" are local excerpts from the visitor's copy of the site.
function receiver(el,position){
  el.innerHTML=`<div class="d-radio">
    <div class="d-hud"><span></span><small></small></div>
    <div class="d-scale" aria-hidden="true">${Array.from({length:41},(_,i)=>`<i class="${presets.some(p=>p.step===i)?'station':i%4===0?'major':''}"></i>`).join('')}</div>
    <input class="d-dial" type="range" min="0" step="1" max="40" value="20" aria-label="无声电台频率">
    <div class="d-preset">${presets.map(({step},i)=>`<button data-step="${step}" aria-label="电台 ${i+1}，${freq(step)}">${freq(step)}</button>`).join('')}</div>
    <div class="d-excerpt"><p aria-hidden="true"></p><a></a></div>
    <div class="d-message" role="status"></div>
  </div>`
  const find=s=>el.querySelector(s)
  const dial=find('.d-dial'),link=find('a'),line=find('p'),cap=find('.d-hud span'),strength=find('.d-hud small')
  const message=find('.d-message'),stations=[...el.querySelectorAll('button')]
  let last,seen=new Set()
  function tune(){
    const value=Number(dial.value),dist=p=>Math.abs(p.step-value)
    const nearest=presets.reduce((a,b)=>dist(a)<=dist(b)?a:b)
    const delta=dist(nearest),locked=delta<=1
    cap.textContent=freq(value)+' MHz'
    const bars=5-Math.min(5,Math.round(delta*.72))
    strength.textContent='▮'.repeat(bars)+'▯'.repeat(5-bars)
    dial.setAttribute('aria-valuetext',freq(value)+'，'+(locked?nearest.p.title:'信号弱'))
    const stamp=locked?nearest.step:null
    if(locked)seen.add(stamp)
    line.textContent=locked?'「'+nearest.line+'」':reduced.matches?'··· 还差 '+delta+' 格 ···':
      Array.from(nearest.line).map((c,i)=>(i*3+value)%9>=delta?c:marks[(value+i*3)%marks.length]).join('')
    stations.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.step)===stamp))
    if(last===stamp)return
    last=stamp
    if(locked){
      link.href=read(nearest.p)
      link.textContent='读原文  /  '+nearest.p.title+' ↗'
      link.hidden=false
      message.textContent=seen.size===presets.length?'三封来信收齐。听见了吗？是键盘上的猫。':'拖动调谐，或点频率。只收文字。'
    }else{
      link.hidden=true
      message.textContent='向较高的刻度靠近，或直接点频率。'
    }
  }
  dial.oninput=tune
  stations.forEach(b=>b.onclick=()=>{dial.value=b.dataset.step;tune()})
  tune()
  position()
  dial.focus({preventScroll:true})
}


const $=s=>document.querySelector(s)
const fine=matchMedia('(hover:hover) and (pointer:fine)')
const time=()=>new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Shanghai'}).format()
const square=n=>Math.round(n/2)*2
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n))

// Finite, event-local pixel feedback. No global click listener, screen flash or sound.
function sparks(node,atX,atY){
  if(reduced.matches || !node.animate)return
  const r=node.getBoundingClientRect(),size=clamp(r.width*.65,32,75)
  const burst=document.createElement('span')
  burst.className='d-burst'
  burst.setAttribute('aria-hidden','true')
  burst.style.left=(r.left+atX*r.width)+'px'
  burst.style.top=(scrollY+r.top+atY*r.height)+'px'
  $('.d-burst')?.remove()
  document.body.append(burst)
  const count=14
  for(let i=0;i<count;i++){
    const piece=document.createElement('span')
    burst.append(piece)
    const a=i*2*Math.PI/count-.11,d=size*(i%2?.64:1)
    const frames=[0,.18,.34,.50,.66,.82,1].map(t=>{
      const pos=d*(.17+.83*(1-(1-t)**2))
      const x=square(Math.cos(a)*pos),y=square(Math.sin(a)*pos*.84+22*t*t)
      return {transform:`translate(${x}px,${y}px)`,opacity:t<.5?1:2*(1-t)}
    })
    piece.animate(frames,{duration:i%2?360:495,easing:'steps(12,end)',fill:'forwards'})
  }
  setTimeout(()=>burst.remove(),520)
}
function cat(desk){
  const eyes=desk.querySelector('.awake')
  const bubble=document.createElement('span')
  bubble.className='d-thought'
  bubble.lang='zh-CN'
  bubble.setAttribute('role','status')
  desk.after(bubble)
  const hero=$('.hero')
  let timer
  function settle(){eyes.style.transform=''}
  function feed(e){
    if(!fine.matches||e.pointerType!=='mouse'||reduced.matches||desk.getAttribute('aria-pressed')!=='true')return
    const r=desk.getBoundingClientRect()
    const x=clamp((e.clientX-r.left-r.width*.70)/(r.width*.18),-1,1)
    const y=clamp((e.clientY-r.top-r.height*.56)/(r.height*.32),-1,1)
    eyes.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`
  }
  hero.addEventListener('pointermove',feed)
  hero.addEventListener('pointerleave',settle)
  reduced.addEventListener('change',settle)
  desk.addEventListener('click',()=>{
    const awake=desk.getAttribute('aria-pressed')==='true'
    settle()
    clearTimeout(timer)
    const now=time(),h=Number(now.slice(0,2))
    const greeting=h<6?'你也在等 CI？':h<11?'先别开 IDE，吃早饭。':h<14?'午休也要 review？':h<18?'咖啡归你，键盘归我。':h<22?'下班了，开个新坑？':'再改一行就睡。'
    bubble.textContent=awake?now+'  '+greeting:'已切到省电模式。'
    if(awake)sparks(desk,.36,.37)
    timer=setTimeout(()=>bubble.textContent='',2700)
  })
}

// One non-modal surface at a time. Outside click and Escape work in fallback browsers too.
function surface(){
  const panel=document.createElement('div')
  panel.id='d-window'
  panel.hidden=true
  panel.lang='zh-CN'
  panel.setAttribute('role','dialog')
  panel.setAttribute('aria-modal','false')
  panel.tabIndex=-1
  document.body.append(panel)
  let anchor
  function position(){
    if(!anchor)return
    const r=anchor.getBoundingClientRect(),gap=12
    if(r.bottom<0||r.top>innerHeight){dismiss(false);return}
    const width=panel.offsetWidth,height=panel.offsetHeight
    const page=$('#page').getBoundingClientRect()
    const reserve=Math.max(22,Math.min(page.left,(innerWidth-width)/2))
    const x=clamp(r.left+r.width/2-width/2,reserve,innerWidth-width-reserve)
    // The current branch may change height. Keep its origin fixed when possible.
    const below=r.bottom
    const fitsBelow=below+gap+height<=innerHeight-82
    const y=clamp(fitsBelow?below+gap:
      r.top-gap>height?r.top-gap-height:Math.min(below+gap,innerHeight-height-gap),gap,innerHeight-height-gap)
    panel.style.left=x+'px'
    panel.style.top=y+'px'
  }
  function dismiss(focus=true){
    if(!anchor)return
    const from=anchor
    anchor=null
    panel.hidden=true
    from.setAttribute('aria-expanded','false')
    panel.replaceChildren()
    if(focus)from.focus({preventScroll:true})
  }
  function bind(trigger,name,show){
    trigger.setAttribute('aria-haspopup','dialog')
    trigger.setAttribute('aria-expanded','false')
    trigger.setAttribute('aria-controls',panel.id)
    trigger.addEventListener('click',()=>{
      if(anchor===trigger){dismiss();return}
      dismiss(false)
      anchor=trigger
      anchor.setAttribute('aria-expanded','true')
      panel.hidden=false
      panel.scrollTop=0
      panel.setAttribute('aria-label',name)
      panel.innerHTML=`<div class="d-cap"><span>${name}</span><button type="button" aria-label="关闭">×</button></div><div class="d-inner"></div>`
      panel.querySelector('button').onclick=()=>dismiss()
      show(panel.querySelector('.d-inner'),position)
      position()
      if(!reduced.matches&&panel.animate)panel.animate([{opacity:.85,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:155,easing:'ease-out'})
    })
  }
  addEventListener('scroll',position,{passive:true})
  addEventListener('resize',position)
  new ResizeObserver(position).observe(panel)
  document.addEventListener('pointerdown',e=>{
    if(anchor&&!panel.contains(e.target)&&!anchor.contains(e.target))dismiss(false)
  })
  panel.addEventListener('keydown',event=>{
    if(event.key!=='Tab'||!anchor)return
    const controls=[...panel.querySelectorAll('button:not(:disabled),a[href],input')].filter(el=>el.getClientRects().length)
    const boundary=event.shiftKey?controls[0]:controls.at(-1)
    if(boundary===event.target){
      event.preventDefault()
      const links=[...document.querySelectorAll('#page a, #page button, #page summary')].filter(el=>el.getClientRects().length)
      const neighbor=links[links.indexOf(anchor)+1]
      if(event.shiftKey||!neighbor)dismiss()
      else {dismiss(false);neighbor.focus()}
    }
  })
  document.addEventListener('focusin',e=>{
    if(anchor&&!panel.contains(e.target)&&!anchor.contains(e.target))dismiss(false)
  })
  addEventListener('keydown',e=>{
    if(!anchor||e.isComposing)return
    if(e.key==='Escape'){e.preventDefault();dismiss()}
    else if(e.key==='/'||(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k')dismiss(false)
  },true)
  return bind
}

function bindStation(bind){
  const denpa=[...document.querySelectorAll('.bio strong')].find(x=>x.textContent.trim()==='denpa')
  if(denpa){
    const radio=document.createElement('button')
    radio.className='d-denpa'
    radio.type='button'
    radio.textContent=denpa.textContent
    radio.setAttribute('aria-label','denpa · 打开无声电台')
    denpa.replaceChildren(radio)
    bind(radio,'无声电台',receiver)
  }
}

cat($('#desk'))
bindStation(surface())

// Dismiss the cat's reply before another preview needs the space.
const thought = document.querySelector('.d-thought')
if (thought) {
  const clear = () => { if (thought.firstChild) thought.replaceChildren() }
  document.addEventListener('pointerdown', clear)
  document.addEventListener('focusin', clear)
  document.addEventListener('keydown', e => { if (e.key === 'Escape') clear() })
  const observer = new MutationObserver(clear)
  for (const node of document.querySelectorAll('.a-preview,.a-contact-hint')) {
    observer.observe(node,{attributeFilter:['hidden','class']})
  }
}
