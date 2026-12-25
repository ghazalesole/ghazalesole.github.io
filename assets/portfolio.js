(() => {
  const root=document.documentElement;
  const theme=document.getElementById('theme');
  const device=matchMedia('(prefers-color-scheme: dark)');
  const apply=mode=>{
    root.dataset.mode=mode;
    theme.title=mode==='dark'?'Switch to light mode':'Switch to dark mode';
    theme.setAttribute('aria-label',theme.title);
    document.querySelector('meta[name="theme-color"]').content=mode==='dark'?'#211e1c':'#fcf9f5';
  };
  apply(root.dataset.mode || (device.matches?'dark':'light'));
  theme.addEventListener('click',()=>{
    apply(root.dataset.mode==='dark'?'light':'dark');
    try{localStorage.setItem('ghazale-portfolio-mode',root.dataset.mode)}catch{}
  });
  const nav=document.getElementById('menu');
  const toggle=document.getElementById('hamburger');
  function menu(on){
    nav.classList.toggle('visible',on);
    toggle.setAttribute('aria-expanded',String(on));
    toggle.setAttribute('aria-label',on?'Close menu':'Open menu');
  }
  toggle.addEventListener('click',e=>{
    menu(!nav.classList.contains('visible'));
    if(!e.detail && nav.classList.contains('visible')) nav.querySelector('a').focus();
  });
  document.addEventListener('click',event=>{
    if(!toggle.contains(event.target))menu(false);
  });
  document.addEventListener('focusin',event=>{
    if(!toggle.contains(event.target)&&!nav.contains(event.target)) menu(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('visible')){menu(false);toggle.focus()}
  });
  const navLinks=[...nav.querySelectorAll('a')];
  function spy(){
    let active=navLinks[0];
    navLinks.forEach(a=>{
      a.removeAttribute('aria-current');
      if(document.getElementById(a.hash.slice(1)).getBoundingClientRect().top <= 105) active=a;
    });
    if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-6)active=navLinks.at(-1);
    active.setAttribute('aria-current','location');
  }
  window.addEventListener('scroll',spy,{passive:true});
  window.addEventListener('resize',spy);
  window.addEventListener('load',spy);
  spy();
  const cases=[...document.querySelectorAll('dialog')];
  let trigger=null,lastSection='#projects';
  // Use fragment navigation so a case can be bookmarked or opened from an older URL.
  function showCase(){
    const chosen=cases.find(item=>item.id===location.hash.slice(1));
    cases.forEach(item=>{if(item!==chosen&&item.open)item.close()});
    if(chosen&&!chosen.open){
      chosen.showModal();chosen.scrollTop=0;
      chosen.querySelector('.close').focus({preventScroll:true});
    }
  }
  function dismiss(dlg,goToProjects=false){
    dlg.close();
    const dest=goToProjects?'#projects':lastSection;
    try{history.replaceState(null,'',dest)}catch{location.hash=dest}
    if(goToProjects||!trigger){document.getElementById('projects').scrollIntoView()}
    if(trigger&&!goToProjects)trigger.focus({preventScroll:true});
    trigger=null;
  }
  document.querySelectorAll('a[data-case]').forEach(a=>a.addEventListener('click',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.shiftKey)return;
    trigger=a;lastSection='#'+a.closest('section').id;
  }));
  cases.forEach(dlg=>{
    dlg.querySelector('.close').addEventListener('click',()=>dismiss(dlg));
    dlg.addEventListener('cancel',e=>{e.preventDefault();dismiss(dlg)});
    dlg.addEventListener('click',e=>{
      if(e.target!==dlg)return;
      const b=dlg.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dismiss(dlg);
    });
    dlg.querySelector('.back').addEventListener('click',e=>{e.preventDefault();dismiss(dlg,true)});
  });
  window.addEventListener('hashchange',showCase);
  showCase();
})();
