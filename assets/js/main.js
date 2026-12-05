/* ============================================================
   LIBERTY ZONE — 共用互動
   ============================================================ */

/* ---- 導覽列滾動狀態 ---- */
const nav = document.getElementById('nav');
const toTop = document.getElementById('toTop');
function onScroll(){
  if(nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  if(toTop) toTop.classList.toggle('show', window.scrollY > 600);
}
window.addEventListener('scroll', onScroll, {passive:true});
onScroll();
if(toTop) toTop.addEventListener('click', () => window.scrollTo({top:0, behavior:'smooth'}));

/* ---- 行動版選單 ---- */
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
if(hamburger && navLinks){
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    hamburger.classList.remove('open');
    navLinks.classList.remove('open');
  }));
}

/* ---- 滾動淡入 ---- */
const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); }
  });
}, {threshold:.12, rootMargin:'0px 0px -40px 0px'});
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

/* ---- Hero 金色塵埃 ---- */
(function(){
  const dust = document.getElementById('dust');
  if(!dust) return;
  const n = Math.min(42, Math.floor(window.innerWidth / 28));
  for(let i=0;i<n;i++){
    const s = document.createElement('i');
    const size = 1.5 + Math.random()*2.5;
    s.style.width = s.style.height = size+'px';
    s.style.left = (Math.random()*100)+'%';
    s.style.top = (Math.random()*100)+'%';
    s.style.setProperty('--d', (4 + Math.random()*5)+'s');
    s.style.setProperty('--delay', (Math.random()*6)+'s');
    dust.appendChild(s);
  }
})();

/* ---- 數字動畫（從目前顯示值接續，不跳回 0） ---- */
function currentVal(el){
  return parseInt((el.textContent || '0').replace(/[^0-9-]/g,''), 10) || 0;
}
function animateCount(el, target){
  if(!el) return;
  const from = currentVal(el);
  if(from === target){ el.textContent = target.toLocaleString('zh-TW'); return; }
  const dur = 1200, start = performance.now();
  function frame(now){
    const t = Math.min(1, (now-start)/dur);
    const eased = 1 - Math.pow(1-t, 3);
    el.textContent = Math.round(from + (target-from)*eased).toLocaleString('zh-TW');
    if(t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

/* ---- 即時數據（Discord 官方 API + Roblox Groups API） ---- */
const INVITE_CODE = 'apPvb9YYaG';
const GUILD_ID    = '1439604502297706498';
const GROUP_ID    = 35002153;

async function fetchStats(){
  // 子頁面（規則／指令）沒有數據元素時直接略過，避免無謂的 API 請求
  if(!document.getElementById('statMembers') && !document.getElementById('liveMembers')) return;
  let total = null, online = null;

  // ① Discord invite API：同時取得總成員數與線上人數（約略值）
  try{
    const res = await fetch(`https://discord.com/api/v9/invites/${INVITE_CODE}?with_counts=true`);
    if(res.ok){
      const d = await res.json();
      total  = d.profile?.member_count ?? d.approximate_member_count ?? null;
      online = d.profile?.online_count ?? d.approximate_presence_count ?? null;
    }
  }catch(e){ /* 略過，使用備援 */ }

  // ② 備援：Discord widget API 取得線上人數
  if(online == null){
    try{
      const res = await fetch(`https://discord.com/api/guilds/${GUILD_ID}/widget.json`);
      if(res.ok){
        const d = await res.json();
        if(typeof d.presence_count === 'number') online = d.presence_count;
      }
    }catch(e){ /* widget 未開啟或離線 */ }
  }

  const pair = (id, val) => {
    const el = document.getElementById(id);
    if(el && val != null) animateCount(el, val);
    else if(el) el.textContent = '—';
  };
  pair('statMembers', total);
  pair('statOnline', online);
  pair('liveMembers', total);
  pair('liveOnline', online);

  // ③ Roblox 群組成員數（經免費 CORS 代理）
  try{
    const via = 'https://api.allorigins.win/raw?url=' + encodeURIComponent(`https://groups.roblox.com/v1/groups/${GROUP_ID}`);
    const res = await fetch(via);
    if(res.ok){
      const d = await res.json();
      if(typeof d.memberCount === 'number'){
        pair('statRoblox', d.memberCount);
        pair('liveRoblox', d.memberCount);
      }
    }
  }catch(e){ /* 代理失敗，保留原值 */ }

  // 更新時間標記
  const note = document.querySelector('.stat-note');
  if(note){
    const now = new Date();
    note.innerHTML = `數據每 60 秒自動更新 · 來源：<b>Discord 官方 API</b> 與 <b>Roblox Groups API</b> · 最後更新 ${now.toLocaleTimeString('zh-TW')}`;
  }
}
fetchStats();
setInterval(fetchStats, 60000);

/* ---- 規則頁籤切換 ---- */
document.querySelectorAll('.rule-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    if(tab.classList.contains('active')) return;
    document.querySelectorAll('.rule-tab').forEach(t => {
      t.classList.remove('active');
      t.setAttribute('aria-selected','false');
    });
    document.querySelectorAll('.rule-panel').forEach(p => p.classList.remove('active'));
    tab.classList.add('active');
    tab.setAttribute('aria-selected','true');
    const panel = document.getElementById(tab.dataset.panel);
    if(panel) panel.classList.add('active');
  });
});

/* ---- Footer 年份 ---- */
const yearEl = document.getElementById('year');
if(yearEl) yearEl.textContent = new Date().getFullYear();
