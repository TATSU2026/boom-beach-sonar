(() => {
  if (location.hostname !== 'tatsu2026.github.io' || window.top !== window ||
      navigator.webdriver || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  const site = {'boom-beach-sonar':'sonar','boom-planner':'planner'}[location.pathname.split('/')[1]];
  if (!site) return;
  function count() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange',count);
    try {
      const day = Math.floor((Date.now()+28800000)/86400000);
      const key = 'boom.stats.daily';
      let id = localStorage.getItem(key);
      if (!id || !id.startsWith(day+'.')) {
        id = day+'.'+crypto.randomUUID();
        localStorage.setItem(key,id);
      }
      fetch('https://boom-stats.v77k4swjj9.workers.dev/hit',{
        method:'POST', credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
        body:JSON.stringify({site,id:id.split('.')[1]})
      }).catch(()=>{});
    } catch {}
  }
  document.addEventListener('visibilitychange',count);
  count();
})();
