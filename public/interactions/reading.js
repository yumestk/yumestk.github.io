import { posts, postTitle, read, topic, dimensions, escapeText as esc } from '/site-data.js?v=3'
const $ = (s, root = document) => root.querySelector(s)
const all = (s, root = document) => [...root.querySelectorAll(s)]
const make = (tag, name, text) => {
  const el = document.createElement(tag)
  el.className = name
  if (text) el.textContent = text
  return el
}
const current = posts.find(p => read(p) === location.pathname)
const shelf = new Map()
const reading = $('#reader .reading')
const articleLinks = all('a.post, a.entry, .siblings a, .mast a[href^="/writing/"]')
const paneSmall = matchMedia('(max-width:1129px)')
const hasHover = matchMedia('(hover:hover) and (pointer:fine)')
const motion = matchMedia('(prefers-reduced-motion:reduce)')
const clamp = (n,a,b) => Math.max(a, Math.min(n,b))
const activeModal = () => $('dialog[open]') != null
const highlight = el => {
  el.classList.remove('c-landing')
  void el.offsetWidth
  el.classList.add('c-landing')
  setTimeout(() => el.classList.remove('c-landing'), 1900)
}
function getPost(p){
  if (!shelf.has(p.slug)){
    const t = document.createElement('template')
    t.innerHTML = p.html
    const blocks = all('p,li,h2,h3,pre,td', t.content).filter(el => {
      return el.textContent.trim().length && !el.querySelector('p,li')
    })
    blocks.forEach((el,i) => el.dataset.cIndex=i)
    const headings = all('h2', t.content).map(el => el.textContent.trim())
    shelf.set(p.slug,{template:t,blocks,headings})
  }
  return shelf.get(p.slug)
}

// A fleeting glance never captures the pointer or shifts a row.
const glance=make('aside','c-glance')
glance.setAttribute('aria-hidden','true')
glance.lang='zh-CN'
glance.hidden=true
document.body.append(glance)
let delay, from
function dismissGlance(){
  clearTimeout(delay)
  glance.hidden=true
  from=null
}
function schedule(link,p,keyboard){
  dismissGlance()
  if (innerWidth<740 || !keyboard && !hasHover.matches || !panel.hidden) return
  from=link
  delay=setTimeout(()=>{
    if (activeModal() || $('.a-times:not([hidden]),#d-window:not([hidden])') || from!==link || !panel.hidden) return
    const {blocks,headings}=getPost(p)
    const first=blocks.find(b=>b.tagName==='P' && b.textContent.trim().length>15)?.textContent || p.description
    const bits=headings.slice(0,3).map(x => x.replace(/^[一二三四五六七八九十]+、/,'')).join('  /  ')
    glance.innerHTML='<small>'+esc(topic(p)+' / '+p.date)+'</small><p>'+esc(first.slice(0,145))+(first.length>145?'…':'')+'</p>'+(bits?'<div>'+esc(bits)+'</div>':'')
    glance.hidden=false
    const box=(link.closest('.c-row')||link).getBoundingClientRect()
    const room=innerWidth-box.right-28
    glance.style.width=clamp(Math.floor(room),212,322)+'px'
    const w=glance.offsetWidth, h=glance.offsetHeight
    if(innerWidth-box.right < w+28 || h>innerHeight-24) return dismissGlance()
    glance.style.left=(box.right+16)+'px'
    glance.style.top=clamp(box.top-6,12,innerHeight-h-12)+'px'
  }, keyboard?260:390)
}
addEventListener('scroll',dismissGlance,{passive:true})
addEventListener('resize',dismissGlance)
addEventListener('pagehide',dismissGlance)

const openerIcon='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="16" height="14" rx="2.5"/><path d="M10 3v14M5 7h2.5M5 10h2.5M12.5 7H15M12.5 10H15"/></svg>'
function opener(p){
  const button=make('button','c-open')
  button.type='button'
  button.innerHTML=openerIcon
  button.setAttribute('aria-label','旁读 · '+postTitle(p))
  button.setAttribute('data-tip','旁读')
  button.setAttribute('aria-controls','c-pane')
  button.addEventListener('click',()=>open({post:p},button))
  return button
}
for (const link of articleLinks){
  const p=posts.find(p=>read(p)===link.pathname)
  if(!p)continue
  link.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')schedule(link,p,false)})
  link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))schedule(link,p,true)})
  link.addEventListener('pointerleave',dismissGlance)
  link.addEventListener('blur',dismissGlance)
  link.addEventListener('click',dismissGlance)
  if (link.matches('.post,.archive .entry')){
    const row=make('div','c-row')
    link.before(row)
    row.append(link,opener(p))
  }
}

// A second, independently scrollable paper. On compact screens it becomes a dismissible sheet.
const panel=make('aside','c-pane')
panel.id='c-pane'
panel.hidden=true
panel.lang='zh-CN'
panel.setAttribute('aria-label','旁读')
panel.innerHTML='<div class="c-head"><button class="c-prev" aria-label="返回上层">←</button><button class="c-library">书架</button><span aria-live="polite"></span><button class="c-close" aria-label="收起旁读">×</button></div><div class="c-sheet" tabindex="0" role="region" aria-label="旁读内容"></div>'
const shade=make('div','c-shade')
shade.hidden=true
document.body.append(shade,panel)
const sheet=$('.c-sheet',panel), back=$('.c-prev',panel), closeBtn=$('.c-close',panel)
let origin,stack=[],view,compact,inerted=[]
function fit(){
  if(panel.hidden)return
  compact=paneSmall.matches
  shade.hidden=!compact
  panel.setAttribute('role',compact?'dialog':'complementary')
  if(compact)panel.setAttribute('aria-modal','true')
  else panel.removeAttribute('aria-modal')
  document.documentElement.classList.toggle('c-compact',compact)
  inerted.forEach(el=>el.inert=false)
  inerted=all(compact?'#page,#dock':'#reader .toc').filter(el=>!el.inert)
  inerted.forEach(el=>el.inert=true)
  if(compact && !panel.contains(document.activeElement))closeBtn.focus({preventScroll:true})
}
paneSmall.addEventListener('change',fit)
function open(v,source){
  dismissGlance()
  if(panel.hidden){
    origin=source
    stack=[]
    panel.hidden=false
    document.documentElement.classList.add('c-split')
    fit()
  } else if(source) {
    origin=source
  }
  show(v)
}
function shut(){
  panel.hidden=true
  shade.hidden=true
  inerted.forEach(el=>el.inert=false)
  inerted=[]
  document.documentElement.classList.remove('c-split','c-compact')
  stack=[]
  view=null
  sheet.replaceChildren()
  const target=origin?.isConnected&&!origin.hidden?origin:$('.c-browse')
  target?.focus({preventScroll:true})
}
closeBtn.onclick=shut
shade.onclick=shut
back.onclick=()=>{
  if(stack.length)show(stack.pop(),true)
}
$('.c-library',panel).onclick=()=>{if(!view?.library)show({library:true})}
addEventListener('keydown',event=>{
  if(activeModal()||event.isComposing)return
  if(event.key==='Escape' && ($('.a-times:not([hidden]),#d-window:not([hidden])')||event.defaultPrevented))return
  if(event.key==='Escape'){
    if(!glance.hidden)dismissGlance()
    if(!chip.hidden)chip.hidden=true
    if(!panel.hidden){event.preventDefault();shut()}
  }
  if(panel.hidden||!compact)return
  // Native search remains available after closing the sheet.
  if((event.ctrlKey||event.metaKey)&&event.key.toLowerCase()==='k'||event.key==='/'&&!event.target.closest('input,textarea')){
    shut()
    return
  }
  if(event.key==='Tab'){
    const tabs=all('button:not(:disabled),a[href],input,[tabindex="0"]',panel).filter(el=>el.offsetWidth)
    if(event.shiftKey&&document.activeElement===tabs[0]){event.preventDefault();tabs.at(-1).focus()}
    else if(!event.shiftKey&&document.activeElement===tabs.at(-1)){event.preventDefault();tabs[0].focus()}
  }
},true)
function hits(text,term){
  const k=text.toLowerCase().indexOf(term.toLowerCase())
  if(k<0)return esc(text)
  return esc(text.slice(0,k))+'<mark>'+esc(text.slice(k,k+term.length))+'</mark>'+esc(text.slice(k+term.length))
}
const order=[...posts].sort((a,b)=>{
  if(!current)return 0
  const score=p=>p===current?2:topic(p)===topic(current)?0:1
  return score(a)-score(b)
})
function fillLibrary(term=''){
  const out=$('.c-matches',panel)
  out.replaceChildren()
  let n=0
  for(const post of order){
    const pair=make('div','c-pair')
    const name=make('button','c-postname',postTitle(post))
    name.onclick=()=>show({post})
    const meta=make('small','',topic(post)+(post===current?' / 本文':''))
    if(!term){
      pair.append(meta,name)
      if(post!==current)pair.append(make('p','',post.description))
      out.append(pair)
      continue
    }
    let count=0
    getPost(post).blocks.forEach((b,index)=>{
      const text=b.textContent.trim(), k=text.toLowerCase().indexOf(term.toLowerCase())
      if(k<0)return
      count++
      n++
      if(count===1)pair.append(meta,name)
      const excerpt=make('button','c-excerpt')
      const start=Math.max(0,k-22),end=k+term.length+55
      excerpt.innerHTML=(start?'…':'')+hits(text.slice(start,end),term)+(end<text.length?'…':'')
      excerpt.onclick=()=>show({post,index,term})
      pair.append(excerpt)
    })
    if(count)out.append(pair)
  }
  $('.c-count',panel).textContent=term?n?n+' 处段落':'没有匹配的段落，试试「架构」或「游戏」。':'按主题相近程度排列'
}
function show(next,returning=false){
  if(view&&!returning){
    stack.push({...view,y:sheet.scrollTop})
    if(stack.length>20)stack.shift()
  }
  view=next
  back.disabled=!stack.length
  $('.c-library',panel).disabled=!!next.library
  $('.c-head span',panel).textContent=next.library?'旁读':postTitle(next.post)
  sheet.replaceChildren()
  sheet.scrollTop=0
  if(next.library){
    sheet.innerHTML='<input type="search" aria-label="查找文章段落" placeholder="查找词句，例如「架构」" maxlength="64"><p class="c-count" role="status"></p><div class="c-matches"></div>'
    const input=$('input',sheet)
    input.value=next.term||''
    input.oninput=()=>{view.term=input.value.trim();fillLibrary(view.term)}
    fillLibrary(input.value)
    if(!next.term && !returning && !compact)input.focus({preventScroll:true})
    else sheet.focus({preventScroll:true})
  }else{
    const p=next.post
    const full=make('a','c-full','打开原文 ↗')
    full.href=read(p)
    const text=make('article','c-paper')
    text.append(make('small','',topic(p)+' / '+p.date),make('h2','',postTitle(p)),full,getPost(p).template.content.cloneNode(true))
    all('[id]',text).forEach(el=>el.removeAttribute('id'))
    all('img',text).forEach(el=>{
      el.loading='lazy'
      const url=el.dataset.full||el.getAttribute('src')
      const size=dimensions[url]
      if(size){el.width=size[0];el.height=size[1];el.style.aspectRatio=size.join('/')}
    })
    all('a[href]',text).forEach(a=>{
      const other=posts.find(b=>a.origin===location.origin&&read(b)===a.pathname)
      if(other&&a!==full)a.onclick=e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();show({post:other})}}
    })
    sheet.append(text)
    sheet.focus({preventScroll:true})
    const target=next.index==null?null:$('[data-c-index="'+next.index+'"]',text)
    if(target){
      let walker=document.createTreeWalker(target,NodeFilter.SHOW_TEXT),node
      while(node=walker.nextNode()){
        const k=node.textContent.toLowerCase().indexOf(next.term.toLowerCase())
        if(k<0)continue
        const match=node.splitText(k)
        match.splitText(next.term.length)
        const mark=make('mark','',match.textContent)
        match.replaceWith(mark)
        break
      }
      sheet.scrollTop=target.getBoundingClientRect().top-sheet.getBoundingClientRect().top-54
      highlight(target)
    }
  }
  if(returning)sheet.scrollTop=next.y||0
  if(!motion.matches)sheet.animate([{opacity:.55,transform:'translateX('+(returning?-4:4)+'px)'},{opacity:1,transform:'none'}],{duration:155,easing:'ease-out'})
}

const chip=make('button','c-chip')
chip.hidden=true
chip.lang='zh-CN'
document.body.append(chip)
if(reading&&current)setupReader()
function setupReader(){
  const controls=make('div','c-controls')
  controls.lang='zh-CN'
  controls.innerHTML='<button class="c-browse">'+openerIcon+'旁读</button>'
  reading.before(controls)
  const browse=$('.c-browse')
  // When the normal outline is out of reach, put a small native chapter picker beside the fold.
  const headings=all(':scope > h2',reading)
  if(headings.length){
    const chapters=make('select','c-chapters')
    chapters.setAttribute('aria-label','跳转到本文章节')
    chapters.append(new Option('目录',''))
    headings.forEach((heading,i)=>chapters.append(new Option((i+1)+' · '+heading.textContent,heading.id)))
    controls.append(chapters)
    chapters.onchange=()=>{
      const target=document.getElementById(chapters.value)
      if(!target)return
      chapters.selectedIndex=0
      const link=$('.toc a[href="#'+target.id+'"]')
      if(link)link.click()
      else target.scrollIntoView({block:'start'})
      highlight(target)
    }
  }
  const getTerm=()=>{
    const selection=getSelection()
    if(!selection?.rangeCount||selection.isCollapsed||!reading.contains(selection.anchorNode)||!reading.contains(selection.focusNode)||selection.anchorNode.parentElement.closest('.toc'))return ''
    const term=selection.toString().trim()
    return term.length>64 || term.length<1?'':term
  }
  browse.onclick=()=>open({library:true,term:getTerm()},browse)
  let selecting=false
  function updateChip(){
    const term=getTerm()
    if(!term||selecting||activeModal()){chip.hidden=true;return}
    const r=getSelection().getRangeAt(0).getBoundingClientRect()
    if (r.bottom<40||r.top>innerHeight-40){chip.hidden=true;return}
    chip.textContent='旁查「'+term.slice(0,12)+(term.length>12?'…':'')+'」'
    chip.hidden=false
    chip.style.left=clamp(r.left+r.width/2-chip.offsetWidth/2,8,innerWidth-chip.offsetWidth-14)+'px'
    chip.style.top=clamp(r.top>95?r.top-chip.offsetHeight-9:r.bottom+9,10,innerHeight-chip.offsetHeight-10)+'px'
    chip.onclick=()=>{chip.hidden=true;open({library:true,term},browse)}
  }
  chip.onpointerdown=e=>e.preventDefault()
  document.addEventListener('pointerdown',e=>{if(e.target!==chip){selecting=true;chip.hidden=true}})
  document.addEventListener('pointerup',e=>{selecting=false;if(e.target!==chip)requestAnimationFrame(updateChip)})
  document.addEventListener('pointercancel',()=>{selecting=false})
  document.addEventListener('selectionchange',updateChip)
  addEventListener('scroll',()=>{chip.hidden=true},{passive:true})
}

// The original mobile outline gets the first turn. Hand off to the sticky
// picker only once its summary scrolls behind the toolbar.
const summary = document.querySelector('.reading .toc summary')
const chapters = document.querySelector('.c-chapters')
if (chapters && summary && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry])=>{
    chapters.classList.toggle('m-outline-visible',entry.isIntersecting)
  },{rootMargin:'-45px 0px 0px'})
  observer.observe(summary)
}
