// Invisible details. Reuse the site's data, forms, navigation and native activation.
import { projects, prs } from '/site-data.js'
const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const busy = () => !!$('dialog[open],.a-times:not([hidden]),#d-window:not([hidden]),.c-pane:not([hidden])')
const clamp = (n, a, b) => Math.min(b, Math.max(a, n))
const el = (tag, name, parent, text) => {
  const node = document.createElement(tag)
  node.className = name
  if (text) node.textContent = text
  parent.append(node)
  return node
}

// Shanghai remains the masthead clock. The slider compares an instant, with
// daylight-saving and date rollover delegated to the browser's time zone database.
function timeLens(clock) {
  const local = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  const zones = [['Asia/Shanghai', 'Shanghai'], ['Asia/Tokyo', 'Tokyo'], ['UTC', 'UTC']]
  const localRow = zones.find(([zone]) => zone === local)
  if (localRow) localRow[1] += ' · you'
  else zones.splice(1, 0, [local, 'You'])
  const box = el('div', 'a-times', clock.parentElement)
  box.id = 'a-times'
  box.hidden = true
  box.setAttribute('role', 'group')
  box.setAttribute('aria-label', 'Compare time zones')
  clock.removeAttribute('title')
  clock.tabIndex = 0
  clock.setAttribute('role', 'button')
  clock.setAttribute('aria-controls', box.id)
  clock.setAttribute('aria-expanded', 'false')
  clock.setAttribute('aria-description', 'Shanghai time. Compare time zones.')
  const head = el('div', 'a-controls', box)
  const delta = el('strong', '', head, 'Now')
  const reset = el('button', '', head, 'Now')
  reset.type = 'button'
  const rows = zones.map(([zone, name]) => {
    const formatter = new Intl.DateTimeFormat('en-GB', {
      timeZone: zone, month: 'short', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    })
    const row = el('div', 'a-time', box)
    el('span', '', row, name)
    const date = el('span', '', row)
    const value = el('strong', '', row)
    return when => {
      const parts = Object.fromEntries(formatter.formatToParts(when).map(v => [v.type, v.value]))
      date.textContent = parts.day + ' ' + parts.month
      value.textContent = parts.hour + ':' + parts.minute
      return name + ' ' + value.textContent + ' ' + date.textContent
    }
  })
  const range = el('input', 'a-rail', box)
  Object.assign(range, {type:'range', min:-48, max:48, step:1, value:0})
  range.setAttribute('aria-label', 'Time offset in 15 minute steps')
  const bounds = el('div', 'a-bounds', box)
  for (const t of ['−12 h', 'Now', '+12 h']) el('span', '', bounds, t)
  let timer
  function update() {
    const offset = +range.value * 15
    const mag = Math.abs(offset)
    const label = !offset ? 'Time zones' :
      (offset < 0 ? '−' : '+') + Math.floor(mag / 60) + ' h ' + (mag % 60 ? mag % 60 + ' m' : '')
    delta.textContent = label
    reset.setAttribute('aria-label', 'Return to now')
    const when = new Date(Date.now() + offset * 60000)
    range.setAttribute('aria-valuetext', [label, ...rows.map(draw => draw(when))].join(', '))
  }
  function close(restore) {
    if (box.hidden) return
    box.hidden = true
    clock.setAttribute('aria-expanded', 'false')
    clearInterval(timer)
    if (restore) clock.focus({preventScroll:true})
  }
  function toggle() {
    if (!box.hidden) return close(true)
    range.value = 0
    update()
    box.hidden = false
    clock.setAttribute('aria-expanded', 'true')
    timer = setInterval(update, 10000)
    range.focus({preventScroll:true})
  }
  clock.addEventListener('click', toggle)
  clock.addEventListener('keydown', event => {
    if (['Enter',' '].includes(event.key) && !event.repeat) {
      event.preventDefault()
      toggle()
    }
  })
  reset.onclick = () => { range.value = 0; update(); range.focus({preventScroll:true}) }
  range.oninput = update
  function outside({target}) {
    if (!box.contains(target) && !clock.contains(target)) close(false)
  }
  document.addEventListener('pointerdown', outside)
  document.addEventListener('focusin', outside)
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(true) })
  addEventListener('pagehide', () => close(false))
}

if ($('#clock')) timeLens($('#clock'))

// The underline bends at the cursor, then rings down in place. No hit target
// ever moves. Use the native underline when the anchor wraps or motion is reduced.
function string(link) {
  const line = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  line.setAttribute('aria-hidden', 'true')
  line.classList.add('a-string')
  const path = document.createElementNS(line.namespaceURI, 'path')
  line.append(path)
  link.append(line)
  let raf, x = .5, y = 0, target = 0, speed = 0, last = 0
  function frame(t) {
    const dt = clamp((t - last) / 1000, .001, .023)
    last = t
    speed += (target - y) * 930 * dt
    speed *= Math.exp(-13 * dt)
    y += speed * dt
    path.setAttribute('d', 'M0 8 Q' + x*100 + ' ' + (8 + y*2) + ' 100 8')
    if (!reduce.matches && (Math.abs(y - target) > .02 || Math.abs(speed) > .2)) {
      raf = requestAnimationFrame(frame)
    } else {
      raf = 0
      if (!target || reduce.matches) link.classList.remove('a-tuned')
    }
  }
  function draw(event) {
    if (reduce.matches || event.pointerType === 'touch' || link.getClientRects().length !== 1) return
    const r = link.getBoundingClientRect()
    x = clamp((event.clientX - r.x) / r.width, 0, 1)
    target = clamp((event.clientY-r.top)/r.height * 4 + .8, .8, 4.8)
    link.classList.add('a-tuned')
    if (!raf) raf = requestAnimationFrame(frame)
  }
  link.addEventListener('pointerenter', draw)
  link.addEventListener('pointermove', draw)
  link.addEventListener('pointerleave', () => {
    target = 0
    if (!raf) raf = requestAnimationFrame(frame)
  })
  line.setAttribute('viewBox', '0 0 100 16')
  line.setAttribute('preserveAspectRatio', 'none')
}

// Metadata always comes from this build, with no third-party prefetch.
function bio() {
  const latest = [...prs].sort((a,b) => b.date.localeCompare(a.date))
  // A small, hand-picked set. The full Side B collection can change independently.
  const novels = [
    {id:'chaos-head-noah', title:'CHAOS;HEAD NOAH', playing:true},
    {id:'clannad', title:'CLANNAD'},
    {id:'muv-luv-alternative', title:'Muv-Luv Alternative'}
  ]
  // Limit each target to three broad zones, even on very short words.
  const entries = {
    'github.com': latest.slice(0,3).map(p => ({
      label: 'Merged · ' + p.date, title:p.repo+' #'+p.number, note:p.title
    })),
    '/projects/': projects.slice(0,3).map(p => ({
      label: p.stack.join(' · '), title:p.name, note:p.summary, mark:$('#'+p.id+' .mark')
    })),
    '/side-b/': novels.map(v => ({
      label: v.playing ? 'Playing' : 'On the shelf', title:v.title,
      note:'Side B · Visual novels', image:'/images/collection/'+v.id+'.jpg'
    }))
  }
  const preview = el('div', 'a-preview', document.body)
  preview.id = 'a-preview'
  preview.setAttribute('role', 'tooltip')
  preview.setAttribute('aria-live', 'polite')
  preview.hidden = true
  let current, task
  function hide() {
    clearTimeout(task)
    preview.hidden = true
    current?.removeAttribute('aria-describedby')
    current = null
  }
  for (const link of all('.bio a')) {
    const items = entries[link.hostname] || entries[link.pathname]
    if (!items?.length) continue
    string(link)
    let index = 0
    function paint() {
      if (!current || busy()) return hide()
      const item = items[index]
      preview.replaceChildren()
      const info = el('div', 'a-bio-info', preview)
      preview.classList.toggle('a-feature', !!item.mark)
      el('small','',info,item.label)
      el('strong','',info,item.title)
      el('span','',info,item.note)
      if (item.image) {
        const cover = el('img', '', preview)
        cover.alt = ''
        cover.src = item.image
      }
      if (item.mark) preview.append(item.mark.cloneNode(true))
      const slots = el('div', 'a-slots', preview)
      slots.setAttribute('aria-hidden','true')
      items.forEach((_,i) => el('div', i === index ? 'on' : '', slots))
      preview.hidden = false
      current.setAttribute('aria-describedby', preview.id)
      const r = link.getBoundingClientRect()
      const w = preview.offsetWidth, h = preview.offsetHeight
      preview.style.left = clamp(r.left+r.width/2-w/2, 10, innerWidth-w-18) + 'px'
      preview.style.top = (r.top > h+16 ? r.top-h-9 : r.bottom+10) + 'px'
    }
    function inspect(anchor, delay) {
      hide()
      current = anchor
      task = setTimeout(paint, delay)
    }
    function sample(event) {
      const r = link.getBoundingClientRect()
      const next = clamp(Math.floor((event.clientX-r.left) / r.width * items.length), 0, items.length-1)
      if (index === next) return
      index = next
      if (current === link && !preview.hidden) paint()
    }
    link.addEventListener('pointerenter', e => {
      if (e.pointerType === 'touch') return
      sample(e)
      inspect(link, 300)
    })
    link.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') sample(e) })
    link.addEventListener('keydown', e => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return
      if (current !== link || preview.hidden) return
      e.preventDefault()
      index = (index + (e.key === 'ArrowRight' ? 1 : -1) + items.length) % items.length
      paint()
    })
    link.addEventListener('pointerleave', () => { if (current === link) hide() })
    link.addEventListener('focus', () => { if (link.matches(':focus-visible')) inspect(link, 30) })
    link.addEventListener('blur', hide)
    link.addEventListener('click', hide)
    if (matchMedia('(any-pointer: coarse)').matches) {
      const tip = document.createElement('button')
      tip.className = 'a-peek'
      tip.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor"/><path d="M7.3 7h1.4v5H7.3zM7.3 4h1.4v1.5H7.3z" fill="currentColor"/></svg>'
      tip.setAttribute('aria-label','Preview ' + link.textContent)
      link.after(tip)
      tip.onclick = () => {
        if (current !== tip) { index = 0; inspect(tip, 0) }
        else if (index + 1 < items.length) { index++; paint() }
        else hide()
      }
      tip.onblur = hide
    }
  }
  addEventListener('pointerdown', e => { if (current && !current.contains(e.target)) hide() })
  addEventListener('scroll', hide, {passive:true})
  addEventListener('resize', hide)
  addEventListener('keydown', e => { if (e.key === 'Escape') hide() })
}

if ($('.bio')) bio()

// One travelling label across the whole social strip. Keep the button's
// clickable box anchored. Only its icon responds to the pointer.
function social(strip) {
  const bubble = el('div', 'a-contact-hint', document.body)
  bubble.setAttribute('aria-hidden', 'true')
  const text = el('span', '', bubble)
  let owner, dismiss, show
  function display(button) {
    clearTimeout(dismiss)
    clearTimeout(show)
    const draw = () => {
      if (busy()) return clear()
      const rect = button.getBoundingClientRect()
      const mail = strip.querySelector('[href^="mailto:"]').getAttribute('href').slice(7)
      const handle = button.pathname?.replace(/^\//,'')
      text.textContent = button.hasAttribute('data-copy') ?
        'Copy email' :
        button.classList.contains('contact') ? mail : button.getAttribute('aria-label') + ' · @' + handle
      const width = Math.min(text.scrollWidth + 22, innerWidth - 24)
      const left = clamp(rect.x + rect.width/2 - width/2, 10, innerWidth - width - 16)
      bubble.classList.toggle('a-glide', !!owner)
      bubble.style.width = width + 'px'
      bubble.style.transform = 'translate(' + left + 'px,' + (rect.bottom+45 < innerHeight-84 ? rect.bottom+7 : rect.top-38) + 'px)'
      bubble.classList.add('a-visible')
      owner = button
    }
    if (owner || button.matches(':focus-visible')) draw()
    else show = setTimeout(draw, 140)
  }
  function clear() {
    clearTimeout(show)
    clearTimeout(dismiss)
    owner = null
    bubble.classList.remove('a-visible','a-glide')
  }
  function leave() {
    clearTimeout(show)
    dismiss = setTimeout(clear, 85)
  }
  for (const button of strip.children) {
    const icon = button.querySelector('svg')
    button.onpointerenter = e => { if (e.pointerType !== 'touch') display(button) }
    button.onpointermove = e => {
      if (reduce.matches || e.pointerType === 'touch') return
      const r = button.getBoundingClientRect()
      const x = (e.clientX-r.x)/r.width - .5
      const y = (e.clientY-r.y)/r.height - .5
      icon.style.translate = x*6+'px '+y*6+'px'
      icon.style.rotate = x*11+'deg'
    }
    button.onpointerleave = () => { leave(); icon.style.translate = icon.style.rotate = '' }
    button.addEventListener('focus', () => { if (button.matches(':focus-visible')) display(button) })
    button.addEventListener('blur', leave)
  }
  addEventListener('scroll', clear, {passive:true})
  addEventListener('resize', clear)
  addEventListener('keydown', e => { if (e.key === 'Escape') clear() })
}

if ($('.social')) social($('.social'))


// Load the larger features only on pages with their entry points.
if ($('#home')) import('./desk.js')
if ($('main .project')) import('./projects.js')
if ($('#reader, a.post, .archive a.entry')) import('./reading.js')
