import {projects,prs,shelf} from './portfolio.js'
import template from './layout.html?raw'
import intro from './home.html?raw'
import sizes from './sizes.json'
import {icon,pad,nav,summaries,titles,postTitle,pathFor,read,plain,topic} from './shared.js'
const marks = {
  shionari:'M1 14h3v-2h2v-2h2V7h2V5h3V4h4v1h2v2h1v2h-2V8h-3v2h-2v3h2v2h3v-2h2v3h-2v1h-5v-1h-2v-2H8v2H6v1H1v-1h3v-1H1zM2 7h2v2H2zM6 4h1v1H6zM8 2h1v1H8z',
  vediomind:'M3 3h14v1h2v12h-2v1H3v-1H1V4h2zm0 2v10h14V5zm4 1h2v1h2v1h2v1h2v2h-2v1h-2v1H9v1H7z',
  campusgo:'M9 1h2v1h2v1h2v1h2v1h2v10h-2v1h-2v1h-2v1h-2v1H9v-1H7v-1H5v-1H3v-1H1V5h2V4h2V3h2V2h2zm-6 6v7h2v1h2v1h2V9H7V8H5V7zm8 2v7h2v-1h2v-1h2V7h-2v1h-2v1zM5 5v1h2v1h2v1h2V7h2V6h2V5h-2V4h-2V3H9v1H7v1z',
  kotonoha:'M3 2h2v1h2v2h2v2h2v2h2v2h2v2h-5v2h2v3H9v-2H8v-2H6v1H5v2H3zM14 2h1v2h2v1h-2v2h-1V5h-2V4h2z',
  cloudkumo:'M2 9h2V7h2V5h2V4h5v1h2v3h2v1h2v6h-2v1H3v-1H1v-5h1zm1 2v3h14v-4h-4V6H8v2H6v2H4v1z'
}
const mark = id => `<svg class="mark" viewBox="0 0 20 20" fill="currentColor" fill-rule="evenodd" shape-rendering="crispEdges" aria-hidden="true"><path d="${marks[id]}"/></svg>`
const external = (url,label) => `<a class="out" target="_blank" rel="noopener" href="${url}">${label} ${icon('arrow-up-right')}</a>`
const expansion = (id,name,summary,logo,info,body) => `
<details id="${id}">
  <summary>${logo}<span class="description"><b>${name}</b><span>${summary}</span></span><small>${info}</small>${icon('plus')}</summary>
  <div class="detail">${body}</div>
</details>`
export function pagesFor(posts){
const pages=[]
prs.sort((a,b)=>b.date.localeCompare(a.date))
const projectRows = projects.map(p=>expansion(p.id,p.name,summaries[p.id][0],mark(p.id),summaries[p.id][1],
  `<p lang="zh-CN">${p.detail}</p><div class="stack">${p.stack.join(' / ')}</div>
  ${p.image?`<img loading="lazy" src="${p.image}" alt="${p.name} screenshot">`:''}
  ${external(p.url,'View on GitHub')}`))
const contributionRows = prs.map(p=>expansion('pr-'+p.number,p.repo,titles[p.number],icon('git-merge'),'#'+p.number,
  `<p lang="zh-CN">${p.detail}</p><div class="stack">Merged on ${p.date}</div>${external(p.url,'View pull request')}`))
const postRows = posts.map(p=>`<a href="${read(p)}" class="post"><span lang="zh-CN">${p.weekly?`<small>Weekly ${pad(p.weekly)}</small>`:''}${p.title}</span><small>${p.date.slice(5)}</small>${icon('arrow-up-right')}</a>`)
const collection = shelf.map((p,i)=>`<button id="item-${i}" aria-pressed="false"><img src="${p.cover}" loading="lazy" alt="${p.title}"></button>`)

function page(index,main,post){
  const [id,name]=nav[index]
  const path=post?read(post):pathFor(id)
  const title=post?postTitle(post)+' — yumestk':index?name+' — yumestk':'yumestk — Kirari'
  const crumb=`<nav class="crumb" aria-label="Breadcrumb"><a href="/" aria-label="Home">${icon('terminal')}~</a><span>/</span><a href="${pathFor(id)}">${id}</a>${post?`<span>/</span><b lang="zh-CN">${postTitle(post)}</b>`:''}</nav>`
  const description=post?.description || (index?plain(main.match(/<div class="mast">.*?<p>(.*?)<\/p>/s)[1]):'Software developer, computer science undergrad and full-stack engineering intern in Shanghai.')
  const foot=index?'Back home '+icon('arrow-left'):'Back to top '+icon('arrow-up')
  const fields={main,title,path,image:post?.cover||"/images/kirari.jpg",crumb,foot,description:description.replaceAll('"','&quot;')}
  const html=template.replace(/{{(\w+)}}/g,(_,key)=>fields[key])
    .replace(/<span data-icon="([\w-]+)"><\/span>/g,(_,key)=>icon(key))
    .replace('<body>',`<body data-section="${id}">`)
    .replace('<button id="theme">','<button aria-label="Switch theme" id="theme">')
  const result=html.replace(/<img [^>]*src="(\/images\/[^"]+)"[^>]*>/g,(tag,src)=>{
    if(!sizes[src] || src.includes('/collection/'))return tag
    const [w,h]=sizes[src]
    return tag.replace('<img ',`<img style="aspect-ratio:${w}/${h}" `)
  })
  pages.push({params:{route:path.slice(1,-1)||undefined},props:{html:result}})
}
function preview(index,rows,limit,label){
  const [id,name]=nav[index]
  return `<section id="${id}">
    <div class="heading"><h2><a href="${pathFor(id)}">${name}</a></h2><small data-count="/ ${pad(rows.length)}">/ ${pad(rows.length)}${index===2?' merged':''}</small>
    <a class="out" href="${pathFor(id)}">${label} ${icon('arrow-right')}</a></div>
    ${index===4?`<div id="covers">${rows.join('')}</div><div id="caption" aria-live="polite"></div>`:`<div class="rows">${rows.slice(0,limit).join('')}</div>`}
  </section>`
}
page(0,intro+preview(1,projectRows,3,'All projects')+preview(2,contributionRows,3,'All contributions')+preview(3,postRows,4,'All writing')+preview(4,collection,5,'Explore')+'</main>')

// Each page uses the same masthead, with a small pixel illustration for its subject.
const stamps=[
  '',
  'M7 9h11v2h2v2h16v2h2v4h-2v-4H18v-2h-2v-2H9v17H7z M10 18h31v4h-1v4h-1v4h-1v3H6v-2h1v-4h1v-4h1v-3h1z M22 22v1h-2v1h-2v2h2v1h2v1h2v-2h-2v-2h2v-2z M28 22v2h2v2h-2v2h2v-1h2v-1h2v-2h-2v-1h-2v-1z',
  'M10 8h8v8h-3v8h3v3h6v-1h2v-2h2v-7h-3V9h8v8h-3v8h-2v2h-2v2h-8v3h-8v-8h3v-8h-3z M12 10v4h4v-4z M27 11v4h4v-4z M12 26v4h4v-4z',
  'M8 9h10v1h3v2h3v-2h3V9h6v2h-5v1h-3v2h-2v15h2v-1h3v-1h7v-8h2v10h-8v1h-3v1h-2v2h-4v-2h-3v-1h-3v-1H7V10h1z M9 11v16h6v1h3v1h3V14h-2v-2h-3v-1z M11 15h5v1h2v1h-3v-1h-4z M11 19h5v1h2v1h-3v-1h-4z M37 5h3v2h2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-2v2h-4v-4h2v-2h2v-2h2v-2h2V9h2V7h1z',
  'M9 10h27v2h2v18h-2v2H9v-2H7V12h2z M10 13v11h25V13z M16 15h13v1h2v5h-2v1H16v-1h-2v-5h2z M16 17v3h3v-3z M26 17v3h3v-3z M14 27v1h-1v2h19v-2h-1v-1z M39 2h6v6h-3V5h-2v5h-4V7h3z'
]
function head(i,desc){
  return `<div class="mast"><div><h1>${nav[i][1]}</h1><p>${desc}</p></div>
    <svg aria-hidden="true" viewBox="0 0 50 38" shape-rendering="crispEdges" fill="currentColor" fill-rule="evenodd">
    <path d="${stamps[i]}"/><path d="M3 3h1v2h2v1H4v2H3V6H1V5h2zM43 24h1v2h2v1h-2v2h-1v-2h-2v-1h2zM24 3h1v1h-1zM4 19h1v1H4z"/>
    </svg></div>`
}
const label=(name,count)=>`<h2 class="label">${name} <small>/ ${pad(count)}</small></h2>`
const tags=arr=>`<div class="tags">${arr.map(t=>`<span>${t}</span>`).join('')}</div>`
const overview={
  shionari:'把喜欢的视觉小说收进本地书库，记录每次游玩的时间，写下通关后的感想。Windows 版还在打磨书库迁移和备份恢复。',
  vediomind:'问一节课里讲过的问题，沿着回答中的时间戳回到原片。字幕和课件上的文字沿同一条时间轴检索，方便逐句核对。',
  campusgo:'同一张校园跑腿单，几十个人同时点接单，最后算谁的？Redis 负责预占，MySQL 条件更新确定接单人，超时后再转派或退款。'
}
const large=projects.slice(0,3)
const experiments=projects.slice(3)
const art=`<div class="tide" aria-hidden="true"><div class="sky"></div><div class="sea"></div><strong>潮鳴り</strong><span>Shionari</span></div>`
function project(p){
  const visual=p.image?`<button class="zoom" aria-label="Enlarge ${p.name} screenshot"><img loading="lazy" src="${p.image}" alt="${p.name} interface"></button>`:p.id==='shionari'?art:''
  return `<div class="project" id="${p.id}">${visual}
    <div class="project-info"><div class="line">${mark(p.id)}<h3><a href="${p.url}" target="_blank" rel="noopener">${p.name}</a></h3>${external(p.url,'GitHub')}</div>
    <p lang="zh-CN">${overview[p.id]||p.detail}</p>${tags(p.stack)}</div></div>`
}
page(1,`<main class="inner">${head(1,'Things I build for campus life, long lectures, and late nights with a visual novel.')}
  ${label('Featured',large.length)}${large.map(project).join('')}
  ${label('Experiments',experiments.length)}<div class="compact">${experiments.map(project).join('')}</div></main>`)

function search(placeholder,choices){
  return `<div class="filters"><div class="local-search">${icon('search')}<input id="local" type="text" inputmode="search" placeholder="${placeholder}" aria-label="${placeholder}" autocomplete="off"><button id="clear" aria-label="Clear search" hidden>${icon('x')}</button></div>
  <div class="chips" role="group" aria-label="Filter results">${['All',...new Set(choices)].map(t=>`<button aria-pressed="${t==='All'}">${t}</button>`).join('')}</div></div>`
}
const empty=`<div class="empty" hidden><p>No matches for these filters.</p><button>Clear filters</button></div>`
const count=(name,total)=>`<h2 class="label" aria-live="polite"><span id="list-title">${name}</span><small id="total">/ ${pad(total)}</small></h2>`
const repos=[...new Set(prs.map(p=>p.repo))]
const months=[...new Set(prs.map(p=>p.date.slice(0,7)))]
function prRow(p){
  return `<div class="change record" tabindex="-1" id="pr-${p.number}">
    <time datetime="${p.date}">${p.date.slice(-2)}</time>
    ${icon('git-merge')}<div><div class="line">${external(p.url,p.repo+' #'+p.number)}</div>
    <h3 lang="zh-CN"><a href="${p.url}" target="_blank" rel="noopener">${p.title}</a></h3>
    <p lang="zh-CN">${p.detail}</p></div></div>`
}
const monthName=m=>new Date(m+'-01T00:00:00Z').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'})
page(2,`<main class="inner">${head(2,'A selection of '+prs.length+' merged pull requests across '+repos.length+' repositories. '+external('/writing/open-source-first-step/','My first contribution'))}
  ${search('Search contributions',repos.map(s=>s.split('/')[1]))}
  ${count('Merged',prs.length)}${empty}
  ${months.map(m=>`<div class="month"><h3>${monthName(m)}</h3>${prs.filter(p=>p.date.startsWith(m)).map(prRow).join('')}</div>`).join('')}
  <div class="more-link">${external('https://github.com/search?q=is%3Apr+author%3Ayumestk+is%3Amerged&amp;type=pullrequests','More on GitHub')}</div></main>`)

const minutes=p=>Math.max(1,Math.ceil(plain(p.html).replace(/\s/g,'').length/370))
const date=p=>new Date(p.date+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
function archiveRow(p){
  return `<a href="${read(p)}" class="entry record" id="${p.slug}"><time datetime="${p.date}">${date(p).replace(', 2026','')}</time>
    <div><h3 lang="zh-CN">${postTitle(p)}</h3><p lang="zh-CN">${p.description}</p>
    <small>${minutes(p)} min <span>/</span> ${topic(p)}</small></div>${icon('arrow-up-right')}</a>`
}
page(3,`<main class="inner">${head(3,'Notes on software architecture, open source, and the occasional detour into everyday life.')}
  ${search('Search posts',posts.map(topic))}${count('All posts',posts.length)}${empty}
  <div class="archive">${posts.map(archiveRow).join('')}</div></main>`)

posts.forEach((p,i)=>{
  const headings=[]
  const content=p.html.replace(/<h2[^>]*>(.*?)<\/h2>/g,(_,text)=>{
    const id='section-'+(headings.length+1)
    headings.push(`<a href="#${id}">${text}</a>`)
    return `<h2 id="${id}">${text}</h2>`
  })
  const toc=headings.length?`<nav class="toc" aria-label="On this page"><details open><summary>On this page <small>/ ${pad(headings.length)}</small>${icon('chevron-down')}</summary><div lang="zh-CN">${headings.join('')}</div></details></nav>`:''
  const neighbor=(n,label)=>n?`<a href="${read(n)}"><small>${label}</small><span lang="zh-CN">${postTitle(n)}</span></a>`:'<span></span>'
  page(3,`<main id="reader"><a href="/writing/" class="return">${icon('arrow-left')} Writing</a>
    <article lang="zh-CN"><h1>${postTitle(p)}</h1><p class="abstract">${p.description}</p>
    <div class="meta"><small>yumestk</small><small>${date(p)}</small><small>${minutes(p)} min read</small>
    <a href="/writing/?topic=${encodeURIComponent(topic(p))}">${topic(p)}</a><button data-share data-tip="Copy link" aria-label="Copy link">${icon('copy')}</button></div>
    <div class="reading">${toc}<img class="cover" src="${p.cover}" alt="${p.coverAlt||''}">${content}</div></article>
    <nav class="siblings" aria-label="More posts">${neighbor(posts[i+1],'← Older')}${neighbor(posts[i-1],'Newer →')}</nav></main>`,p)
})

const novels=shelf.filter(x=>x.kind==='Visual Novel')
const album=shelf.find(x=>x.kind==='Music')
const cover=(p,i)=>`<button class="box zoom" id="item-${i}" aria-label="Enlarge ${p.title}"><img src="${p.cover}" alt="${p.title}"><b>${p.title}</b><small>${p.rating} / 10</small></button>`
page(4,`<main class="inner">${head(4,'Visual novels on my shelf and records I keep coming back to. '+external('https://steamcommunity.com/profiles/76561199706041351','Steam'))}
  ${label('Visual novels',novels.length)}<div class="shelf">${novels.map(cover).join('')}</div>
  ${label('Records',1)}<div class="album" id="item-${shelf.indexOf(album)}">
    <button class="sleeve zoom" aria-label="Enlarge album cover"><img src="${album.cover}" alt="${album.title}"></button>
    <div><h3 lang="ja">${album.title}</h3><p>${album.artist}</p><small>${album.year}</small></div>
  </div>
  ${label('From the blog',1)}${archiveRow(posts.find(p=>p.slug==='galgame-remote-streaming'))}</main>`)

return pages
}
