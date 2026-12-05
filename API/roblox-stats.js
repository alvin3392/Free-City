// ============================================================
// 自由領域官網 — 即時數據代理（Vercel Serverless Function）
// ============================================================
// 用途：瀏覽器無法直接呼叫 Roblox Groups API（無 CORS），
//       這個端點在伺服器端代理 Roblox + Discord 數據，回傳給前端。
//
// 部署方式（Vercel）：
//   1. 把這個檔案放在「api/roblox-stats.js」（Vercel 專案根目錄）
//   2. 在 Vercel 專案設定環境變數（可選）：
//        ROBLOX_GROUP_ID = 35002153
//        DISCORD_INVITE  = apPvb9YYaG
//   3. 部署後在 Free-City-Roleplay.html 的 JS 中設定：
//        const ROBLOX_STATS_API = 'https://你的網域.vercel.app/api/roblox-stats';
//
// 回傳格式：
//   { ok:true, roblox:{ memberCount, name }, discord:{ total, online } }
// ============================================================

export default async function handler(req, res) {
  // 允許跨來源（前端 file:// 或任何網域都能呼叫）
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  // 快取 5 分鐘，減少上游請求
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');

  if (req.method === 'OPTIONS') return res.status(204).end();

  const GROUP_ID = process.env.ROBLOX_GROUP_ID || '35002153';
  const INVITE   = process.env.DISCORD_INVITE  || 'apPvb9YYaG';

  const out = { ok: false, roblox: null, discord: null };

  // ① Roblox 群組資訊
  try {
    const r = await fetch(`https://groups.roblox.com/v1/groups/${GROUP_ID}`, { signal: AbortSignal.timeout(8000) });
    if (r.ok) {
      const d = await r.json();
      out.roblox = { memberCount: d.memberCount ?? null, name: d.name ?? null };
    }
  } catch (e) { /* 忽略，保持 null */ }

  // ② Discord 成員數與線上人數（約略值）
  try {
    const r = await fetch(`https://discord.com/api/v9/invites/${INVITE}?with_counts=true`, { signal: AbortSignal.timeout(8000) });
    if (r.ok) {
      const d = await r.json();
      out.discord = {
        total:  d.profile?.member_count ?? d.approximate_member_count ?? null,
        online: d.profile?.online_count  ?? d.approximate_presence_count ?? null
      };
    }
  } catch (e) { /* 忽略，保持 null */ }

  out.ok = !!(out.roblox?.memberCount || out.discord?.total);
  res.status(out.ok ? 200 : 502).json(out);
}
