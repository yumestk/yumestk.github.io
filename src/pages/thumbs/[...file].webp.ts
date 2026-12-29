import type { APIRoute } from 'astro'
import { thumbnails, webp } from '../../site/images.js'

export function getStaticPaths() {
  return Array.from(thumbnails.values(), image => ({
    params: {file: image.file},
    props: {image}
  }))
}

export const GET: APIRoute = async ({props}) => {
  const data = await webp(props.image)
  return new Response(new Uint8Array(data), {headers: {'Content-Type':'image/webp'}})
}
