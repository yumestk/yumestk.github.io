import sharp from 'sharp'
import sizes from './sizes.json'
import { shelf } from './collection.js'

// Static derivatives are built by the /thumbs endpoint. Keep originals at
// their existing URLs for sharing and zooming.
export const thumbnails = new Map()
function register(src, width, quality) {
  const file = src.slice('/images/'.length).replace(/\.[^.]+$/, '')
  const image = {file, src, width, quality, url:'/thumbs/'+file+'.webp'}
  thumbnails.set(src, image)
}
for (const item of shelf) register(item.cover, 300, 77)
for (const [src,[width]] of Object.entries(sizes)) {
  if (src.endsWith('.svg') || src.endsWith('.webp') || src.startsWith('/images/collection/') || src === '/images/avatar.png') continue
  const quality = src.endsWith('.png') ? 91 : src.startsWith('/images/projects/') ? 85 : 79
  register(src, Math.min(width, 1380), quality)
}

export function webp({src,width,quality}) {
  return sharp('public'+src).autoOrient().resize({width,withoutEnlargement:true})
    .webp({quality,effort:5}).toBuffer()
}

// These very small, frequently accessed images should not require a round
// trip on first paint or when moving the cursor across the three novels.
async function inline(src, width, quality) {
  const data = await webp({src,width,quality})
  return 'data:image/webp;base64,'+data.toString('base64')
}
export async function imagePreviews() {
  const novels = shelf.filter(item=>item.filter==='vn').slice(0,3)
  const [avatar, ...covers] = await Promise.all([
    inline('/images/kirari.jpg', 168, 82),
    ...novels.map(item=>inline(item.cover, 96, 78))
  ])
  const grid = new Map(await Promise.all(shelf.map(async item => {
    const playing = item.group === 'playing'
    const small = await inline(item.cover, 12, 34)
    return [item.id, {small, playing:playing ? await inline(item.cover, 124, 78) : null}]
  })))
  return {avatar,covers,grid}
}

export function responsiveImages(html) {
  return html.replace(/<img [^>]*src="(\/images\/[^"]+)"[^>]*>/g,(tag,src)=>{
    const image = thumbnails.get(src)
    const size = sizes[src]
    const attrs = ['decoding="async"']
    if (size) attrs.push(`style="aspect-ratio:${size[0]}/${size[1]}"`)
    if (tag.includes('class="cover"')) attrs.push('fetchpriority="high"')
    else if (!tag.includes('loading=')) attrs.push('loading="lazy"')
    if (image) {
      attrs.push(`data-full="${src}"`)
      tag = tag.replace(`src="${src}"`,`src="${image.url}"`)
    }
    return tag.replace('<img ', '<img '+attrs.join(' ')+' ')
  })
}
