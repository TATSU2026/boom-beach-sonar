(() => {
  if (location.hostname !== 'tatsu2026.github.io' || window.top !== window ||
      navigator.webdriver || navigator.doNotTrack === '1' || navigator.globalPrivacyControl) return;
  const site = {'boom-beach-sonar':'sonar','boom-planner':'planner'}[location.pathname.split('/')[1]];
  if (!site) return;
  function send(path) {
    try {
      const day = Math.floor((Date.now()+28800000)/86400000);
      const key = 'boom.stats.daily';
      let id = localStorage.getItem(key);
      if (!id || !id.startsWith(day+'.')) {
        id = day+'.'+crypto.randomUUID();
        localStorage.setItem(key,id);
      }
      fetch('https://boom-stats.v77k4swjj9.workers.dev/'+path,{
        method:'POST', credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
        body:JSON.stringify({site,id:id.split('.')[1]})
      }).catch(()=>{});
    } catch {}
  }
  function count() {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange',count);
    send('hit');
  }
  document.addEventListener('visibilitychange',count);
  // 透视模式用标签显示出布局后，棋盘脚本会发出这个事件。只把次数加一，标签本身不经过这里。
  document.addEventListener('sonar-tag-used',() => send('tag'));
  count();
})();
