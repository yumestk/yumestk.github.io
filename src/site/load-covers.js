(()=>{
  // Keep the cover grid from competing with the first row on slow connections.
  // Observing the image also handles filter changes and restored scroll positions.
  const covers = document.querySelectorAll('picture[data-cover] img')
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue
        near.unobserve(target)
        target.parentElement.querySelector('source')?.remove()
      }
    },{rootMargin:'360px 0px'})
    covers.forEach(img=>near.observe(img))
  } else {
    covers.forEach(img=>img.parentElement.querySelector('source')?.remove())
  }
})()
