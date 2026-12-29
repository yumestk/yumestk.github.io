import dimensions from '../site/sizes.json'
import { responsiveImages } from '../site/images.js'
import shared from '../site/shared.js?raw'
import { projects, prs } from '../site/portfolio.js'
import { sections, shelf } from '../site/collection.js'
import { articles } from '../site/articles'

export async function GET() {
  const posts = (await articles()).map(post => ({...post, html:responsiveImages(post.html)}))
  // Covers, notes and links are already rendered on Side B. Other pages only need the search index.
  const index = shelf.map(({id,title,group,filter,terms}) => ({id,title,group,filter,terms}))
  const data = { projects, prs, posts, shelf:index, sections, dimensions }
  const source = Object.entries(data).map(([name,value])=>'export const '+name+' = '+JSON.stringify(value)).join('\n')
  return new Response(shared+'\n'+source, {headers:{'Content-Type':'text/javascript'}})
}
