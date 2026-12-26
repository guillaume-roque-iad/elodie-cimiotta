(() => {
  const one = q => document.querySelector(q);
  const all = q => [...document.querySelectorAll(q)];
  const toggle = one('.ec-toggle'), nav = one('#ec-links');
  if (!nav) return;
  const labels = {
    fr:['Lire','Couper le son','Tous','Voir la suite','Réduire','Fermer'],
    es:['Reproducir','Silenciar','Todos','Ver más','Ver menos','Cerrar'],
    ca:['Reprodueix','Silencia','Tots','Veure’n més','Veure’n menys','Tancar'],
    en:['Play','Mute','All','Show more','Show less','Close']
  };
  const [play,mute,showAll,more,less,close] = labels[document.documentElement.lang.slice(0,2)] || labels.fr;
  const original = toggle.textContent;
  function menu(open) {
    toggle.setAttribute('aria-expanded',open);
    nav.classList.toggle('open',open);
    toggle.textContent = open ? close : original;
  }
  function collapse(except) {
    all('.ec-drop button').forEach(button => {
      if (button !== except) button.setAttribute('aria-expanded',false);
    });
  }
  document.addEventListener('click',e => {
    const button = e.target.closest('.ec-drop button');
    collapse(button);
    if (button) button.setAttribute('aria-expanded',button.getAttribute('aria-expanded') !== 'true');
    if (toggle.contains(e.target)) menu(!nav.classList.contains('open'));
    else if (!nav.contains(e.target) || e.target.closest('a')) menu(false);
    const locale = e.target.closest('.ec-locale a');
    if (locale && location.hash) locale.hash = location.hash;
  });
  document.addEventListener('keydown',e => {
    if (e.key !== 'Escape') return;
    const active = one('.ec-drop button[aria-expanded=true]');
    if (active) {collapse();active.focus();}
    else if (nav.classList.contains('open')) {menu(false);toggle.focus();}
  });
  document.addEventListener('focusin', e => {
    collapse(e.target.closest('.ec-drop')?.querySelector('button'));
    if (!e.target.closest('.ec-top')) menu(false);
  });

  const form = one('#fme');
  function fill(kind) {
    const values = {
      fr:['Acheter un bien','France'], es:['Acheter un bien','Espagne'],
      buy:['Acheter un bien',''], sell:['Vendre mon bien','Espagne'],
      value:['Estimer mon bien','Espagne'], invest:['Investissement locatif','']
    };
    if (!form || !Object.hasOwn(values,kind)) return;
    [form.elements.projet.value,form.elements.pays.value] = values[kind];
    form.elements.projet.dispatchEvent(new Event('change',{bubbles:true}));
  }
  all('[data-intent]').forEach(a => a.onclick = () => fill(a.dataset.intent));
  fill(new URLSearchParams(location.search).get('projet'));

  // Fetch the small poster before the player reaches the viewport.
  const posters = all('video[data-poster]');
  const reveal = video => {
    video.poster = video.dataset.poster;
    delete video.dataset.poster;
  };
  if ('IntersectionObserver' in window) {
    const near = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        near.unobserve(entry.target);
        reveal(entry.target);
      }
    }, {rootMargin:'480px 0px'});
    posters.forEach(video => near.observe(video));
  } else posters.forEach(reveal);

  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  all('.film').forEach(box => {
    const video = box.querySelector('video');
    const [button,audio] = box.querySelectorAll('button');
    const pause = button.textContent, sound = audio?.textContent;
    let visible=false, manual=false, finished=false, retry=false;
    const update = () => button.textContent = video.paused ? play : pause;
    const start = () => video.play().catch(update);
    const auto = () => {
      if (visible && !manual && !finished && !reduced.matches && video.paused) {
        video.muted=true;
        if (audio) audio.textContent=sound;
        start();
      }
    };
    video.muted=true;
    video.controls=false;
    box.querySelector('.controls').hidden=false;
    video.onplay=video.onpause=update;
    video.onended=() => {finished=true;update();};
    video.addEventListener('canplay',() => { if (!retry) {retry=true;auto();} });
    reduced.addEventListener('change',() => {if (reduced.matches) video.pause();});
    new IntersectionObserver(([entry]) => {
      visible=entry.intersectionRatio>=0.35;
      if (visible) auto(); else video.pause();
    },{threshold:[0,0.35]}).observe(video);
    button.onclick=() => {
      manual=!video.paused;
      if (video.paused) {finished=false;start();} else video.pause();
    };
    if (audio) audio.onclick=() => {
      video.muted=!video.muted;
      audio.textContent=video.muted?sound:mute;
    };
    update();
  });

  const themes = all('.ec-guides-section');
  if (!themes.length) return;
  const filters = document.createElement('div');
  filters.className='ec-filter';
  const directory=one('.ec-guides-nav');
  directory.replaceWith(filters);
  const buttons = [null,...themes].map(theme => {
    const btn=document.createElement('button');
    btn.textContent=theme ? theme.querySelector('h2').textContent : showAll;
    btn.onclick=() => {location.hash=theme ? theme.id : 'themes';};
    filters.append(btn);
    return btn;
  });
  themes.forEach(theme => {
    const cards=[...theme.querySelectorAll('.bcard')];
    if(cards.length<=3)return;
    const btn=document.createElement('button');
    btn.className='ec-more';
    const expand=open => {
      cards.slice(3).forEach(card=>card.hidden=!open);
      btn.setAttribute('aria-expanded',open);
      btn.textContent=open?less:more+' ('+(cards.length-3)+')';
    };
    btn.onclick=() => {
      const open=btn.getAttribute('aria-expanded')!=='true';
      expand(open);
      if(open)cards[3].focus();else theme.scrollIntoView();
    };
    expand(false);
    theme.append(btn);
  });
  filters.id='themes';
  function filter() {
    const idx=themes.findIndex(t=>t.id===location.hash.slice(1));
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===idx+1));
    themes.forEach((t,j)=>t.hidden=idx!==-1&&idx!==j);
    if(idx!==-1||location.hash==='#themes')filters.scrollIntoView();
  }
  window.addEventListener('hashchange',filter);
  filter();
})();
