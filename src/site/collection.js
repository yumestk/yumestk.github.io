import {games} from './games.js'

// A work lives in one place. Set status to 'playing' or 'backlog' to move
// it out of its usual section. Keep its id stable for shared links.
const types = {
  game:       ['games', 'Video Game', 'Video Games', '电子游戏'],
  vn:         ['games', 'Visual Novel', 'Visual Novels', '视觉小说 galgame'],
  anime:      ['screen', 'Anime', 'Anime', '动画 番剧'],
  movie:      ['screen', 'Movie', 'Movies', '电影'],
  tv:         ['screen', 'TV Series', 'TV Series', '电视剧 剧集'],
  fiction:    ['books', 'Fiction', 'Fiction', '小说 文学'],
  light:      ['books', 'Light Novel', 'Light Novels', '轻小说'],
  manga:      ['books', 'Manga', 'Manga', '漫画'],
  nonfiction: ['books', 'Non-fiction', 'Non-fiction', '非虚构'],
  technical:  ['books', 'Technical', 'Technical', '技术书'],
  album:      ['records', 'Album', 'Albums', '唱片 专辑']
}
const filtersFor = section => Object.fromEntries(Object.entries(types)
  .filter(([, [group]]) => group === section)
  .map(([type, [, , label]]) => [type, label]))

export const sections = [
  {id:'games', name:'Games', icon:'square-terminal', tags:'游戏 玩过 Playing 最近在玩 在推', empty:'No games on the shelf yet.', filters:filtersFor('games')},
  {id:'screen', name:'Screen', icon:'play', tags:'影视 动画 番剧 电影 电视剧', empty:'No shows or movies on the shelf yet.', filters:filtersFor('screen')},
  {id:'books', name:'Books', icon:'book-open', tags:'书架 阅读 书籍 漫画 小说 轻小说 技术书', empty:'No books on the shelf yet.', filters:filtersFor('books')},
  {id:'records', name:'Records', icon:'disc-3', tags:'音乐 唱片 专辑', empty:'No records on the turntable yet.', filters:{}},
  {id:'backlog', name:'Backlog', icon:'square-stack', tags:'计划 想玩 想看 想读', empty:'Nothing queued up yet.', filters:{games:'Games',screen:'Screen',books:'Books',manga:'Manga'}},
]

// Optional fields: original, creator, year, note, quote, tracks (titles),
// links (label → URL, including local writing), aliases (search keywords).
const works = [
  ...games,
  {id:'muzai-moratorium', title:'Muzai Moratorium', type:'album', creator:'Sheena Ringo', year:1999, aliases:'無罪モラトリアム 椎名林檎 无罪偿还'}
]

const ids = new Set()
export const shelf = works.map(work => {
  const {id,type,status,title} = work
  if (!id || !/^[a-z0-9-]+$/.test(id) || ids.has(id) || !title || !Object.hasOwn(types,type))
    throw new Error('Invalid or duplicate Side B entry: '+id)
  ids.add(id)
  const [medium,kind,,tags] = types[type]
  if (status && !(status==='playing' && medium==='games' || status==='backlog' && medium!=='records'))
    throw new Error('Invalid Side B status: '+id)
  const group = status || medium
  const section = sections.find(s=>s.id===(group==='playing'?'games':group))
  const filter = status==='backlog' && type!=='manga' ? medium : type
  const terms = [title,work.original,work.creator,work.year,work.aliases,work.tracks,
    section.name,group,medium,kind,tags,id,group==='playing'?'最近在玩 在推':''].join(' ').toLowerCase()
  const links = work.steam ? {Steam:'https://store.steampowered.com/app/'+work.steam+'/'}
    : work.vndb ? {VNDB:'https://vndb.org/v'+work.vndb}
    : type==='album' ? {'Search Apple Music':'https://music.apple.com/jp/search?term='+encodeURIComponent(title)} : {}
  return {cover:'/images/collection/'+id+'.jpg',links,...work,group,filter,kind,terms}
})
