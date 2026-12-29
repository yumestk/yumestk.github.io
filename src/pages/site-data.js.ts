import dimensions from '../site/sizes.json'
import shared from '../site/shared.js?raw'
import { projects, prs, shelf } from '../site/portfolio.js'
import { articles } from '../site/articles'

export async function GET() {
  const posts = await articles()
  const data = { projects, prs, shelf, posts, dimensions }
  const source = Object.entries(data).map(([name,value])=>'export const '+name+' = '+JSON.stringify(value)).join('\n')
  return new Response(shared+'\n'+source, {headers:{'Content-Type':'text/javascript'}})
}
