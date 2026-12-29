function foldCovers(cards = [...document.querySelectorAll('main .project')]) {
  if (!cards.length) return
  const $ = (q, el = document) => el.querySelector(q)
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const compact=document.createElement('button')
  compact.className='b-fold'
  const main=$('main')
  compact.type='button'
  function density(folded) {
    main.classList.toggle('b-condensed',folded)
    compact.setAttribute('aria-pressed',String(folded))
    compact.textContent=folded?'Show covers':'Fold covers'
  }
  density(false)
  $('.mast').after(compact)
  compact.onclick=e=>{
    const folded=!main.classList.contains('b-condensed')
    const before=cards.map(card=>$('.project-info',card).getBoundingClientRect())
    density(folded)
    // Reflow immediately, then animate only the text blocks still on screen.
    if(!e.detail || motion.matches) return
    cards.forEach((card,i)=>{
      const info=$('.project-info',card)
      const after=info.getBoundingClientRect()
      if (after.top>innerHeight || after.bottom<0) return
      const shift=Math.max(-52,Math.min(52,before[i].top-after.top))
      info.animate([{translate:'0 '+shift+'px',opacity:.48},{translate:'0 0',opacity:1}],{duration:175,easing:'ease-out'})
    })
  }
}

foldCovers()
