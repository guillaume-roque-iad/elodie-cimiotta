(()=>{const f=document.getElementById('simulator-frame');let observer;f.addEventListener('load',()=>{observer?.disconnect();try{const body=f.contentDocument.body;const resize=()=>{const height=Math.ceil(body.getBoundingClientRect().height)+12;if(height>100&&Math.abs(parseFloat(f.style.height)-height)>2)f.style.height=height+'px';};observer=new ResizeObserver(resize);observer.observe(body);resize();}catch(e){f.style.height='1800px';}});})();
(() => {
  const panel = document.getElementById('simulator-frame');
  const base = panel.getAttribute('src');
  function selectProfile() {
    const key = location.hash.match(/^#profil-(debutant|conseiller|equipe)$/)?.[1] ||
      new URLSearchParams(location.search).get('profil');
    if (!['debutant','conseiller','equipe'].includes(key)) return;
    const target = base+'&profil='+key;
    if (panel.getAttribute('src') !== target) panel.src=target;
  }
  function showMethod() {
    if (['#bareme','#hypotheses-calcul'].includes(location.hash)) {
      document.getElementById('hypotheses-calcul').open=true;
      document.getElementById(location.hash.slice(1)).scrollIntoView();
    }
  }
  selectProfile();
  showMethod();
  window.addEventListener('hashchange',()=>{selectProfile();showMethod()});
})();