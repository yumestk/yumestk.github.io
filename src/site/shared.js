const icon = name => `<svg class="icon" aria-hidden="true"><use href="/assets/icons.svg#${name}"/></svg>`
const pad = n => String(n).padStart(2,'0')
const nav = [
  ['home','Home','house','首页 关于 Kirari yumestk'],
  ['projects','Projects','layers-2','项目 作品'],
  ['open-source','Open source','git-pull-request','开源 贡献 PR'],
  ['writing','Writing','book-open','文章 博客 周记'],
  ['side-b','Side B','disc-3','收藏 兴趣 音乐 游戏']
]
const summaries = {
  shionari:['A local library and journal for visual novels.', 'Go'],
  vediomind:['Jump from an AI answer to the exact clip in a video.', 'Java'],
  campusgo:['A campus delivery service with one rider per order.', 'Go'],
  kotonoha:['Look up English words under your cursor, offline.', 'JavaScript'],
  cloudkumo:['Experiments with Kubernetes readiness and routing.', 'Go']
}
const titles = {
  3928:'Respect custom metric paths in the pod autoscaler',
  113:'Show which app has keyboard approval',
  100:'Add a dry-run example for desktop actions',
  2980:'Preserve slide numbers when parsing PowerPoint files',
  210:'Keep concurrent TCP batch writes atomic',
  168:'Fix a deadlock during connection startup',
  163:'Free up pool slots held by reset sessions',
  3776:'Report invalid OpenAPI generator options'
}
const postTitle=p=>(p.weekly?'Weekly '+pad(p.weekly)+' · ':'')+p.title
const pathFor=id=>id==='home'?'/':'/'+id+'/'
const read=p=>'/writing/'+p.slug+'/'
const plain=html=>html.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()
const topic=p=>p.weekly?'Weekly':p.slug.startsWith('software')?'Architecture':p.slug.startsWith('open-source')?'Open source':'Networking'
export {icon,pad,nav,summaries,titles,postTitle,pathFor,read,plain,topic}

export const escapeText = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function shelfUrl(section,work){
  const params=new URLSearchParams({shelf:section==='playing'?'games':section})
  if(work){
    if(work.group==='games')params.set('type',work.filter)
    params.set('work',work.id)
  }
  return '/side-b/?'+params
}
