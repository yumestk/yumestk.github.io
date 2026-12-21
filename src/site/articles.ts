import { getCollection } from 'astro:content'

export async function articles() {
  const entries = await getCollection('writing')
  return entries.sort((a,b)=>b.data.date.getTime()-a.data.date.getTime()).map(({id,data,rendered})=>{
    if (!rendered) throw new Error('Missing article content for ' + id)
    return {slug:id, title:data.title, description:data.description, date:data.date.toISOString().slice(0,10),
      weekly:data.weeklyIssue, cover:data.cover, coverAlt:data.coverAlt, html:rendered.html}
  })
}
