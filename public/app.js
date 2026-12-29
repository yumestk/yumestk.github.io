import {projects, prs, posts, shelf, sections, shelfUrl, escapeText} from './site-data.js?v=3'

const $ = s => document.querySelector(s)
const all = s => [...document.querySelectorAll(s)]
import {icon,nav,pad,postTitle,summaries,titles,plain,pathFor,read,topic} from './site-data.js?v=3'
const desk=$('#desk')
if(desk)desk.onclick=()=>{
  const awake=desk.getAttribute('aria-pressed')!=='true'
  desk.setAttribute('aria-pressed',awake)
  desk.setAttribute('aria-label',awake?'Let the cat sleep':'Wake the cat')
}
function tick() {
  $('#clock').innerHTML=new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Shanghai'})+' <span>UTC+8</span>'
}
tick()
setInterval(tick,10000)
const root=document.documentElement
const dark=()=>root.dataset.theme==='dark'
function setTheme(value) {
  root.dataset.theme=value
  const btn=$('#theme')
  btn.innerHTML=icon(dark()?'sun':'moon')
  btn.title='Switch to '+(dark()?'light':'dark')+' mode'
  btn.setAttribute('aria-label',btn.title)
}
// The wave always describes the dark area. On the way back, an outer
// rectangle inverts the even-odd mask so the light page appears outside it.
function tideFrames(inward){
  const button=$('#theme').getBoundingClientRect()
  const w=innerWidth,h=innerHeight
  const x=button.left+button.width/2,y=Math.max(0,button.top+button.height/2)
  const round=n=>Math.round(n*10)/10
  const tau=2*Math.PI
  const outside=inward ? 'M-1 -1H'+(w+1)+'V'+(h+1)+'H-1Z' : ''
  // Keep path commands identical so the browser interpolates between samples.
  return Array.from({length:21},(_,index)=>{
    const u=(inward ? 20-index : index)/20
    const eased=u*u*(3-2*u), energy=Math.sin(Math.PI*u)
    const rx=(Math.max(x,w-x)+14)*1.38*(.14*u+.86*eased)*u**.48
    // Round the last stretch into a drop and draw the spray into the crest.
    const fraction=inward ? Math.max(0,Math.min(1,(u-.12)/.28)) : 1
    const spread=fraction*fraction*(3-2*fraction)
    const ry=rx+((h+12)*1.5*(1-(1-u)**3)-rx)*spread
    const amplitude=Math.min(Math.min(w,h)*.064*energy,rx*.53)*spread
    const tail=Math.max(0,(u-.61)/.39)
    function point(t,shift=0){
      const wave=amplitude*(Math.sin(10*t-u*8)+.42*Math.sin(18*t+u*7)+.18*Math.cos(29*t+u*9))+shift
      return round(x+(rx+wave)*Math.cos(t))+' '+round(y+(ry+wave)*Math.sin(t))
    }
    let path=outside+'M'+point(0)
    for(let i=1;i<360;i++)path+='L'+point(tau*i/360)
    path+='Z'
    for(let i=0;i<22;i++){
      const angle=(tau*i+.1-9*u)/22
      for(let j=0;j<=12;j++){
        const t=angle+Math.min(j,12-j)*.022
        const offset=(9+5*Math.cos(9*t))*energy*spread+55*Math.min(1,tail*1.17)*Math.sin(Math.PI*tail)
        path+=(j?'L':'M')+point(t,-offset+(j<6 ? 1 : -1)*energy*spread)
      }
      path+='Z'
    }
    for(let i=0;i<19;i++){
      const t=1.48+i*.099+u*.22+.042*Math.sin(i*33)
      const r=round((1.2+2.3*Math.sin(i*21)**2)*energy*spread)
      path+='M'+point(t,(13+20*Math.sin(i*7)**2)*energy*spread)
        +'m-'+r+' 0a'+r+' '+r+' 0 1 0 '+2*r+' 0a'+r+' '+r+' 0 1 0 -'+2*r+' 0Z'
    }
    return {clipPath:'path(evenodd,"'+path+'")'}
  })
}
const reduceTide=matchMedia('(prefers-reduced-motion: reduce)')
let tide
function finishTide(){
  if(!tide)return
  tide.transition.skipTransition()
  setTheme(tide.target)
  tide=null
  delete root.dataset.tide
}
function toggle(){
  const target=(tide?.target||root.dataset.theme)==='dark'?'light':'dark'
  try{localStorage.setItem('kirari-mono',target)}catch{}
  if(tide){
    finishTide()
    return setTheme(target)
  }
  if(reduceTide.matches || !document.startViewTransition ||
    !window.KeyframeEffect || !('pseudoElement' in KeyframeEffect.prototype) ||
    !CSS.supports('clip-path','path(evenodd,"M0 0L1 1Z")'))return setTheme(target)
  root.dataset.tide=''
  const transition=document.startViewTransition(()=>{
    if(tide?.transition===transition)setTheme(target)
  })
  tide={transition,target}
  transition.ready.then(()=>{
    if(tide?.transition!==transition)return
    const inward=target==='light'
    root.animate(tideFrames(inward),{
      duration:inward ? 460 : 520,
      easing:inward ? 'cubic-bezier(.25,.23,.7,.5)' : 'linear',
      pseudoElement:'::view-transition-new(root)'
    })
  }).catch(()=>{if(tide?.transition===transition)finishTide()})
  transition.finished.finally(()=>{
    if(tide?.transition!==transition)return
    tide=null
    delete root.dataset.tide
  })
}
reduceTide.addEventListener('change',finishTide)
addEventListener('resize',finishTide)
addEventListener('scroll',finishTide,{passive:true})
addEventListener('pagehide',finishTide)
setTheme(root.dataset.theme)
$('#theme').onclick=toggle
let timer
async function copy(){
  const text='soralethia@gmail.com'
  try {await navigator.clipboard.writeText(text); $('#toast').textContent='Email copied'}
  catch { window.prompt('Copy email',text);return }
  clearTimeout(timer)
  timer=setTimeout(()=>$('#toast').textContent='',2000)
}
all('[data-copy]').forEach(btn=>btn.onclick=copy)

import {setupDock} from './dock.js'
// One index for navigation, local content and commands.
const dlg=$('#palette'), field=$('#q'), results=$('#results')
const dock=setupDock()
const item=(group,label,symbol,action,keywords='')=>({group,label,symbol,action,terms:(label+' '+group+' '+keywords).toLowerCase()})
const entries=[
  ...nav.map(([id,name,symbol,tags])=>item('Jump to',name,symbol,pathFor(id),tags)),
  item('Actions','Switch theme','sun',toggle,'夜间 黑白 主题 dark light'),
  item('Actions','Copy email','copy',copy,'contact 邮箱 联系'),
  item('Actions','Get in touch','mail',()=>location.href='mailto:soralethia@gmail.com','email 联系'),
  item('Actions','GitHub profile','github',()=>window.open('https://github.com/yumestk','_blank','noopener')),
  ...projects.map(p=>item('Projects',p.name,'layers-2','/projects/#'+p.id,[p.summary,p.detail,...p.stack,...summaries[p.id]].join(' '))),
  ...posts.map(p=>item('Writing',postTitle(p),'book-open',read(p),topic(p)+' '+p.date+' '+p.description+' '+plain(p.html))),
  ...prs.map(p=>item('Open source',p.repo+' #'+p.number+' · '+titles[p.number],'git-merge','/open-source/#pr-'+p.number,p.title+' '+p.detail+' '+p.area)),
  ...sections.map(s=>item('Side B',s.name,s.icon,shelfUrl(s.id),s.tags+' '+Object.values(s.filters).join(' '))),
  ...shelf.map(p=>item('Side B',p.title,'disc-3',shelfUrl(p.group,p),p.terms))
]
let matches=[],selected=0
function choose(i,scroll=true){
  if(!matches.length)return
  selected=(i+matches.length)%matches.length
  const options=all('#results [role="option"]')
  options.forEach((el,j)=>el.setAttribute('aria-selected',j===selected))
  field.setAttribute('aria-activedescendant',options[selected].id)
  if(scroll)options[selected].scrollIntoView({block:'nearest'})
}
function filter(opening=false){
  const words=field.value.toLowerCase().trim().split(/\s+/)
  const before=opening?null:dock.measure()
  const blank=!words[0]
  const quick=blank
  dlg.classList.toggle('quick',quick)
  matches=entries.filter(row=>words.every(w=>row.terms.includes(w)))
  if(quick)matches=matches.slice(0,9)
  if(words[0]){
    const direct=entry=>words.every(w=>entry.label.toLowerCase().includes(w))
    matches.sort((a,b)=>Number(direct(b))-Number(direct(a)))
  }
  let group=''
  results.innerHTML=matches.map(({label,symbol,group:g},i)=>{
    const heading=g===group?'':`<div class="group">${g}</div>`
    group=g
    return heading+`<div role="option" data-i="${i}" id="opt-${i}">${icon(symbol)}<span>${escapeText(label)}</span>${icon('corner-down-left')}</div>`
  }).join('')||'<p>No matches. Try “Go”, “周记” or “Getty”.</p>'
  field.removeAttribute('aria-activedescendant')
  results.scrollTop=0
  choose(0,false)
  dock.fit(before)
}
// Keep the input above on-screen keyboards that resize only the visual viewport.
function adjustViewport(){
  const vp=window.visualViewport
  if(!vp)return
  dlg.style.setProperty('--keyboard',Math.max(0,innerHeight-vp.height-vp.offsetTop)+'px')
  dlg.style.setProperty('--available',Math.floor(vp.height*.56)+'px')
}
window.visualViewport?.addEventListener('resize',adjustViewport)
window.visualViewport?.addEventListener('scroll',adjustViewport)
function openPalette(){
  if(dlg.open){dock.resume();return}
  const from=dock.start()
  field.value=''
  adjustViewport()
  dlg.showModal()
  filter(true)
  field.focus({preventScroll:true})
  dock.reveal(from)
}
function run(i){
  const hit=matches[i]
  if(!hit)return
  dock.close(true)
  if(typeof hit.action==='function')hit.action()
  else location.assign(hit.action)
}
$('#find').onclick=openPalette
$('#dismiss').onclick=()=>dock.close()
dlg.onclick=e=>{if(e.target===dlg)dock.close()}
field.oninput=()=>filter()
$('#query').onsubmit=e=>{e.preventDefault();run(selected)}
results.onpointermove=e=>{
  const opt=e.target.closest('[data-i]')
  if(opt && e.pointerType==='mouse' && (e.movementY||e.movementX) && selected!==Number(opt.dataset.i))choose(Number(opt.dataset.i),false)
}
results.onclick=e=>{
  const opt=e.target.closest('[data-i]')
  if(opt) run(Number(opt.dataset.i))
}
addEventListener('keydown',e=>{
  if(e.isComposing || $('#lightbox[open],#work-dialog[open]'))return
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){
    e.preventDefault()
    dlg.open?dock.toggle():openPalette()
  } else if(dlg.open){
    if(dlg.classList.contains('quick') && ['ArrowLeft','ArrowRight'].includes(e.key) && selected<5){
      e.preventDefault()
      choose((selected+(e.key==='ArrowRight'?1:4))%5)
    }else if(['ArrowDown','ArrowUp'].includes(e.key)){
      e.preventDefault()
      choose(selected+(e.key==='ArrowDown'?1:-1))
    }
  } else if(!e.target.closest('input,textarea,[contenteditable]') && e.key==='/'&&!e.metaKey&&!e.ctrlKey&&!e.altKey){
    e.preventDefault()
    openPalette()
  }
})

// Filters are local to the list. A copied URL or a reload reproduces the same view.
function initArchive(){
  const input=$('#local'), chips=all('.chips button')
  const writing=location.pathname==='/writing/'
  const key=writing?'topic':'repo'
  const params=new URLSearchParams(location.search)
  const defaultLabel=$('#list-title').textContent
  let choice=chips.find(b=>b.textContent===params.get(key))?.textContent||'All'
  input.value=params.get('q')||''
  const records=all('.record').map(element=>{
    const p=writing?posts.find(p=>p.slug===element.id):prs.find(p=>'pr-'+p.number===element.id)
    const group=writing?topic(p):p.repo.split('/')[1]
    const content=writing?plain(p.html):p.area+' '+titles[p.number]
    return {element,group,terms:[group,p.date,element.textContent,content].join(' ').toLowerCase()}
  })
  function render(updateAddress=true){
    const words=input.value.trim().toLowerCase().split(/\s+/)
    chips.forEach(b=>b.setAttribute('aria-pressed',b.textContent===choice))
    let visible=0
    for(const row of records){
      row.element.hidden=(choice!=='All'&&choice!==row.group)||!words.every(w=>row.terms.includes(w))
      if(!row.element.hidden)visible++
    }
    all('.month').forEach(group=>{
      group.hidden=!group.querySelector('.record:not([hidden])')
      group.querySelectorAll('.record').forEach(el=>el.classList.remove('last'))
      const filtered=group.querySelectorAll('.record:not([hidden])')
      filtered[filtered.length-1]?.classList.add('last')
    })
    $('#total').textContent='/ '+pad(visible)
    $('#list-title').textContent=words[0]?'Results':choice==='All'?defaultLabel:choice
    $('.empty').hidden=visible>0
    $('#clear').hidden=!input.value
    if(updateAddress){
      const url=new URL(location.pathname,location.origin)
      if(choice!=='All')url.searchParams.set(key,choice)
      if(input.value.trim())url.searchParams.set('q',input.value.trim())
      history.replaceState(history.state,'',url)
    }
  }
  chips.forEach(b=>b.onclick=()=>{choice=b.textContent;render()})
  input.oninput=()=>render()
  input.onkeydown=e=>{
    if(e.isComposing)return
    if(e.key==='Escape'){input.value='';render()}
    if(e.key==='Enter')$('.record:not([hidden])')?.focus()
  }
  $('#clear').onclick=()=>{input.value='';render();input.focus()}
  $('.empty button').onclick=()=>{choice='All';$('#clear').click()}
  render(false)
  if(writing){
    // The list may be longer than the screen. Save the spot for the article's return link.
    $('.archive').addEventListener('click',e=>{
      const entry=e.target.closest('.entry')
      if(!entry)return
      try{sessionStorage.setItem('kirari-list',JSON.stringify({url:location.pathname+location.search,post:entry.pathname,y:scrollY}))}catch{}
    })
    try{
      const last=JSON.parse(sessionStorage.getItem('kirari-list'))
      const from=document.referrer?new URL(document.referrer):null
      if(last && from?.origin===location.origin && from.pathname===last.post && last.url===location.pathname+location.search && !location.hash){
        document.fonts.ready.then(()=>scrollTo(0,last.y))
      }
    }catch{}
  }
}
if($('#local'))initArchive()

// Pass archive state only to the article opened from that archive.
if($('#reader')){
  const from=document.referrer?new URL(document.referrer):null
  if(from?.origin===location.origin && from.pathname==='/writing/'){
    for(const a of all('.return,.crumb a[href="/writing/"]'))a.href=from.pathname+from.search
  }
  $('[data-share]').onclick=async()=>{
    try{await navigator.clipboard.writeText(location.origin+location.pathname)}
    catch{window.prompt('Copy link',location.origin+location.pathname);return}
    $('#toast').textContent='Link copied'
    clearTimeout(timer)
    timer=setTimeout(()=>$('#toast').textContent='',2000)
  }
  const progress=document.createElement('div')
  progress.className='progress'
  document.body.append(progress)
  const headings=all('.reading h2')
  const outline=all('.toc a')
  const wide=matchMedia('(min-width:1190px)')
  function fitOutline(){if($('.toc details'))$('.toc details').open=wide.matches}
  fitOutline()
  wide.addEventListener('change',fitOutline)
  outline.forEach(a=>a.onclick=()=>{if(!wide.matches)$('.toc details').open=false})
  function tickReading(){
    const end=Math.max(1,$('article').getBoundingClientRect().bottom+scrollY-innerHeight+100)
    progress.style.transform='scaleX('+Math.min(1,scrollY/end)+')'
    let current=-1
    headings.forEach((h,i)=>{if(h.getBoundingClientRect().top<130)current=i})
    if(scrollY>=end)current=headings.length-1
    outline.forEach((a,i)=>{
      if(i===current)a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    })
  }
  addEventListener('scroll',tickReading,{passive:true})
  addEventListener('resize',tickReading)
  addEventListener('load',tickReading)
  tickReading()
}

const zoomTargets=all('.zoom,.reading img:not(a img)')
if(zoomTargets.length){
  const modal=document.createElement('dialog')
  modal.id='lightbox'
  modal.setAttribute('aria-label','Image preview')
  modal.innerHTML='<button aria-label="Close image">'+icon('x')+'</button>'
  document.body.append(modal)
  modal.onclick=()=>modal.close()
  modal.onclose=()=>modal.querySelector('img')?.remove()
  for(const el of zoomTargets){
    if(el.tagName==='IMG'){
      el.tabIndex=0
      el.setAttribute('role','button')
      el.setAttribute('aria-label','Enlarge '+(el.alt||'image'))
      el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}
    }
    el.onclick=()=>{
      const img=el.querySelector('img')||el
      const preview=new Image()
      preview.src=img.src
      preview.alt=img.alt
      modal.prepend(preview)
      modal.showModal()
      // Keep the decoded preview visible until the original is ready.
      if(img.dataset.full){
        const full=new Image()
        full.src=img.dataset.full
        full.decode().then(()=>{
          if(preview.isConnected && modal.open)preview.src=full.src
        }).catch(()=>{})
      }
    }
  }
}
window.addEventListener('pageshow',()=>{
  try{setTheme(localStorage.getItem('kirari-mono')==='light'?'light':'dark')}catch{}
  tick()
})
