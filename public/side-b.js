import {sections, shelf, pad, icon} from './site-data.js?v=3'

const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const search = $('#shelf-query')
const clear = $('#reset-query')
const tabs = all('[data-shelf]')
const types = $('#types')
const empty = $('#collection .empty')
const dialog = $('#work-dialog')
const body = $('#work-body')
const works = new Map(shelf.map(work=>[work.id,work]))
const cards = all('[data-work]').map(button=>({button,work:works.get(button.dataset.work)}))
const games = sections.find(s=>s.id==='games')
const defaultType = section => section===games ? 'game' : ''
let section, type, visible, current, sequence

function updateUrl(work, mode='replaceState'){
  const params = new URLSearchParams()
  if(section!==games || type!=='game')params.set('shelf',section.id)
  if(type && type!==defaultType(section))params.set('type',type)
  if(search.value.trim())params.set('q',search.value.trim())
  if(work)params.set('work',work.id)
  const state = work ? {fromShelf:mode==='pushState'||history.state?.fromShelf} : null
  history[mode](state,'',location.pathname+(params.size?'?'+params:''))
}

function showTypes(){
  const entries = Object.entries(section.filters)
  types.replaceChildren()
  if(!entries.length)return
  if(section!==games)entries.unshift(['','All'])
  for(const [id,label] of entries){
    const button = document.createElement('button')
    button.textContent = label
    button.dataset.type = id
    if(section===games){
      const count=document.createElement('small')
      count.textContent=pad(shelf.filter(p=>p.group==='games'&&p.filter===id).length)
      button.append(count)
    }
    button.onclick = ()=>{
      if(type===id)return
      type=id
      render()
      updateUrl(null,'pushState')
    }
    types.append(button)
  }
}

function render(){
  const query = search.value.trim().toLowerCase()
  const words = query.split(/\s+/)
  clear.hidden = !search.value
  types.hidden = !!query || !types.childElementCount
  for(const tab of tabs)tab.setAttribute('aria-pressed',!query && tab.dataset.shelf===section.id)
  for(const button of types.children)button.setAttribute('aria-pressed',button.dataset.type===type)
  visible = []
  for(const {button,work} of cards){
    const inGroup = work.group==='playing' ? section===games :
      work.group===section.id && (!type || work.filter===type)
    button.hidden = query ? !words.every(word=>work.terms.includes(word)) : !inGroup
    if(!button.hidden)visible.push(work)
  }
  for(const group of all('[data-group]')){
    const count = group.querySelectorAll('[data-work]:not([hidden])').length
    group.hidden = !count
    group.querySelector('.label').hidden = !query && group.dataset.group==='games'
    group.querySelector('small').textContent = '/ '+pad(count)
  }
  $('#related').hidden = !!query || section!==games || type!=='vn'
  $('.sr-count').textContent = visible.length+(visible.length===1?' work':' works')
  empty.hidden = query ? visible.length>0 : visible.some(p=>p.group===section.id)
  if(!empty.hidden){
    empty.querySelector('.icon').outerHTML=icon(query?'search':section.icon)
    empty.querySelector('p').textContent = query?'No matches for this search.':
      type?'Nothing here yet.':section.empty
    empty.querySelector('button').textContent = query?'Clear search':'Back to games'
  }
}

function choose(next){
  search.value=''
  section=next
  type=defaultType(section)
  showTypes()
  render()
  updateUrl(null,'pushState')
}
for(const tab of tabs)tab.onclick=()=>{
  if(tab.getAttribute('aria-pressed')!=='true')choose(sections.find(s=>s.id===tab.dataset.shelf))
}
search.oninput=()=>{render();updateUrl()}
clear.onclick=()=>{search.value='';search.oninput();search.focus()}
search.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape')clear.click()
  if(e.key==='Enter')cards.find(c=>!c.button.hidden)?.button.focus()
}
empty.querySelector('button').onclick=()=>{
  if(search.value.trim()){clear.click();return}
  choose(games)
  tabs[0].focus({preventScroll:true})
}

function show(work){
  current=work
  const group=work.group==='playing'?'Playing':sections.find(s=>s.id===work.group).name
  sequence=visible.filter(p=>p.group===work.group)
  const counter=sequence.length>1?' / '+pad(sequence.indexOf(work)+1)+' of '+pad(sequence.length):''
  $('.work-bar small').textContent=group+counter
  for(const button of all('[data-step]'))button.hidden=sequence.length<2
  body.replaceChildren($('#info-'+work.id).content.cloneNode(true))
  body.scrollTop=0
  const art=$('.full-art')
  art.onclick=()=>{
    const zoom=art.getAttribute('aria-pressed')!=='true'
    art.setAttribute('aria-pressed',zoom)
    const img=art.querySelector('img')
    if(zoom && art.dataset.full && img.getAttribute('src')!==art.dataset.full){
      const full=new Image()
      full.src=art.dataset.full
      full.decode().then(()=>{if(art.isConnected)img.src=full.src}).catch(()=>{})
    }
    art.setAttribute('aria-label',zoom?'Shrink cover':'Enlarge cover')
    body.scrollTop=0
  }
  if(!dialog.open)dialog.showModal()
}
for(const {button,work} of cards)button.onclick=()=>{
  updateUrl(work,'pushState')
  show(work)
}
function step(by){
  const next=sequence[(sequence.indexOf(current)+by+sequence.length)%sequence.length]
  updateUrl(next)
  show(next)
}
for(const button of all('[data-step]'))button.onclick=()=>step(Number(button.dataset.step))
function close(){
  if(history.state?.fromShelf)history.back()
  else {dialog.close();updateUrl()}
}
$('#close-work').onclick=close
dialog.oncancel=e=>{e.preventDefault();close()}
dialog.onclick=e=>{if(e.target===dialog)close()}
dialog.onkeydown=e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||sequence.length<2)return
  if(e.key==='ArrowLeft')step(-1)
  if(e.key==='ArrowRight')step(1)
}

function restore(){
  const oldId=legacy[location.hash.match(/^#item-(\d+)$/)?.[1]]
  if(oldId && works.has(oldId))history.replaceState(null,'',location.pathname+'?work='+oldId)
  const params=new URLSearchParams(location.search)
  section=sections.find(s=>s.id===params.get('shelf'))||games
  type=Object.hasOwn(section.filters,params.get('type'))?params.get('type'):defaultType(section)
  search.value=params.get('q')||''
  showTypes()
  render()
  const work=works.get(params.get('work'))
  if(work && visible.includes(work))show(work)
  else if(work){
    // A shared link should still open after a work moves off the backlog.
    section=sections.find(s=>s.id===work.group)||games
    type=work.group==='games'?work.filter:defaultType(section)
    search.value=''
    showTypes()
    render()
    updateUrl(work)
    show(work)
  } else if(dialog.open)dialog.close()
}
// Preserve the five links used by the original command palette.
const legacy=['white-album-2','ever17','subahibi','remember11','muzai-moratorium']
addEventListener('popstate',restore)
restore()
