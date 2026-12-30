const crypto=require('node:crypto');
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hashToken=t=>crypto.createHash('sha256').update(String(t)).digest('hex');
function tokenMatches(token,hash){const a=Buffer.from(hashToken(token));const b=Buffer.from(String(hash||''));return a.length===b.length&&crypto.timingSafeEqual(a,b)}
class RateLimiter{constructor(limit,windowMs){this.limit=limit;this.windowMs=windowMs;this.hits=new Map()}allow(key,now=Date.now()){const a=(this.hits.get(key)||[]).filter(t=>now-t<this.windowMs);if(a.length>=this.limit){this.hits.set(key,a);return false}a.push(now);this.hits.set(key,a);return true}}
module.exports={escapeHtml,hashToken,tokenMatches,RateLimiter};
