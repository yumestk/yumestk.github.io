import {icon, pad, read, escapeText as esc, shelfUrl} from './shared.js'
import {sections, shelf} from './collection.js'

const itemsIn = id => shelf.filter(work => work.group===id)
const artwork = p => `<img loading="lazy" src="${esc(p.cover)}" alt="">`
const sleeve = p => `<span class="sleeve">${artwork(p)}</span>`

export function sidePreview(post) {
  const games = itemsIn('games').slice(0,3)
  const [record] = itemsIn('records')
  const playing = itemsIn('playing')
  const tile = (id, label, art, work) => `
    <a class="feature" href="${esc(shelfUrl(id,work))}">
      <span>${label} ${icon('arrow-up-right')}</span>${art}
    </a>`
  const fan = games.map(p=>artwork(p)).join('')
  return `<section id="side-b">
    <div class="heading"><h2><a href="/side-b/">Side B</a></h2><small>/ ${pad(shelf.length)}</small>
      <a class="out" href="/side-b/">Explore ${icon('arrow-right')}</a></div>
    <div class="features">
      ${games.length?tile('games','Games',`<span class="fan">${fan}</span>`):''}
      ${record?tile('records','Records',sleeve(record),record):''}
      ${playing.length?`<a class="feature-row playing-row" href="/side-b/">
        <span class="mini-covers">${playing.map(artwork).join('')}</span>
        <span><small>Playing</small><b>${playing.map(p=>esc(p.title)).join(' · ')}</b></span>${icon('arrow-up-right')}</a>`
      :post?`<a class="feature-row" href="${read(post)}">${artwork(post)}<span><small>From the blog</small><b lang="zh-CN">${esc(post.title)}</b></span>${icon('arrow-up-right')}</a>`:''}
    </div>
  </section>`
}

function card(p) {
  const album = p.group==='records'
  const caption = album || p.group==='games' ? [p.creator,p.year].filter(Boolean).join(' · ') : p.kind
  return `<button class="work${album?' record-cover':''}" data-work="${p.id}" aria-haspopup="dialog" ${p.group==='games'&&p.type==='vn'?'hidden':''}>
    ${album?sleeve(p):artwork(p)}
    <span><b>${esc(p.title)}</b><small>${esc(caption||p.kind)}</small></span>
  </button>`
}

function detail(p) {
  const links = Object.entries(p.links).map(([label,url])=>{
    if(!/^(https:\/\/|\/[^/])/.test(url)) throw new Error('Invalid link for '+p.id)
    const external = url.startsWith('https:')
    return `<a class="out" href="${esc(url)}" ${external?'target="_blank" rel="noopener"':''}>${esc(label)} ${icon(external?'arrow-up-right':'arrow-right')}</a>`
  })
  const byline = [p.creator,p.year].filter(Boolean).join(' · ')
  return `<template id="info-${p.id}">
    <button class="full-art" aria-label="Enlarge cover" aria-pressed="false">${artwork(p)}</button>
    <div class="work-info">
      <small>${p.kind}</small><h2 id="work-title">${esc(p.title)}</h2>
      ${p.original?`<p class="original">${esc(p.original)}</p>`:''}
      ${byline?`<p>${esc(byline)}</p>`:''}
      ${p.quote?`<blockquote>${esc(p.quote)}</blockquote>`:''}
      ${p.note?`<p class="work-note">${esc(p.note)}</p>`:''}
      ${p.tracks?.length?`<h3>Favorite tracks</h3><ol>${p.tracks.map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`:''}
      ${links.length?`<div class="work-links">${links.join('')}</div>`:''}
    </div>
  </template>`
}

function group(section) {
  const items = itemsIn(section.id)
  const initial = section.id==='playing' || section.id==='games'
  return `<section data-group="${section.id}" ${initial&&items.length?'':'hidden'}>
    <h2 class="label" ${section.id==='games'?'hidden':''}>${section.name} <small>/ ${pad(items.length)}</small></h2>
    <div class="work-grid">${items.map(card).join('')}</div>
  </section>`
}

export function sideCollection(blog) {
  return `<div id="collection">
    <div class="filters">
      <div class="local-search">${icon('search')}
        <input id="shelf-query" inputmode="search" aria-label="Search collection" placeholder="Search the collection" autocomplete="off">
        <button id="reset-query" aria-label="Clear search" hidden>${icon('x')}</button>
      </div>
      <div class="chips" role="group" aria-label="Collections">
        ${sections.map(s=>`<button data-shelf="${s.id}" aria-pressed="${s.id==='games'}">${s.name}</button>`).join('')}
      </div>
    </div>
    <span class="sr-count" role="status"></span>
    ${group({id:'playing',name:'Playing'})}
    <div id="types" role="group" aria-label="Filter by type"></div>
    ${sections.map(group).join('')}
    <div class="empty" hidden>${icon('library')}<p></p><button>Back to games</button></div>
    <div id="related" hidden>${blog}</div>
  </div>
  ${shelf.map(detail).join('')}
  <dialog id="work-dialog" aria-labelledby="work-title">
    <div class="work-bar">
      <small></small>
      <button data-step="-1" aria-label="Previous work">${icon('arrow-left')}</button>
      <button data-step="1" aria-label="Next work">${icon('arrow-right')}</button>
      <button id="close-work" aria-label="Close details" autofocus>${icon('x')}</button>
    </div>
    <div id="work-body" aria-live="polite"></div>
  </dialog>`
}
