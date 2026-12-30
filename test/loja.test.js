const test=require('node:test'),assert=require('node:assert/strict');
const {createApp}=require('../src/app'),{validateCheckout}=require('../src/validate'),{escapeHtml,RateLimiter}=require('../src/security');
async function withServer(fn,opts={}){const s=createApp(opts);await new Promise(r=>s.listen(0,'127.0.0.1',r));try{await fn(`http://127.0.0.1:${s.address().port}`,s)}finally{await new Promise(r=>s.close(r));s.db.close()}}
const checkout=(base,items,token='tok_teste_aprovado')=>fetch(base+'/api/checkout',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({items,payment:{method:'teste',token}})});
test('validação e XSS',()=>{assert.equal(validateCheckout({items:[{id:1,qty:0}],payment:{method:'teste',token:'tok_teste_aprovado'}}),null);assert.equal(escapeHtml('<script>'),'&lt;script&gt;')});
test('rate limit unitário',()=>{const r=new RateLimiter(2,1000);assert.equal(r.allow('a',0),true);assert.equal(r.allow('a',1),true);assert.equal(r.allow('a',2),false)});
test('compra teste baixa estoque e pedido exige token',async()=>withServer(async(base)=>{
 let r=await checkout(base,[{id:1,qty:2}]);assert.equal(r.status,201);const {order}=await r.json();assert.equal(order.total_cents,4980);
 r=await fetch(`${base}/api/orders/${order.id}?token=${order.token}`);assert.equal(r.status,200);
 r=await fetch(`${base}/api/orders/${order.id}?token=errado`);assert.equal(r.status,404);
 const p=await (await fetch(base+'/api/products')).json();assert.equal(p.products[0].stock,18);
}));
test('pagamento recusado e estoque insuficiente não alteram estoque',async()=>withServer(async(base)=>{
 assert.equal((await checkout(base,[{id:3,qty:1}],'tok_teste_recusado')).status,402);
 assert.equal((await checkout(base,[{id:3,qty:6}])).status,409);
 const p=await (await fetch(base+'/api/products')).json();assert.equal(p.products[2].stock,5);
}));
test('concorrência nunca deixa estoque negativo',async()=>withServer(async(base,s)=>{
 const rs=await Promise.all(Array.from({length:20},()=>checkout(base,[{id:3,qty:1}])));
 assert.equal(rs.filter(r=>r.status===201).length,5);
 assert.equal(rs.filter(r=>r.status===409).length,15);
 assert.equal(s.db.prepare('SELECT stock FROM products WHERE id=3').get().stock,0);
 assert.equal(s.db.prepare('SELECT COUNT(*) n FROM orders').get().n,5);
}));
test('entrada inválida, rota desconhecida e headers',async()=>withServer(async(base)=>{
 assert.equal((await checkout(base,[{id:'1 OR 1=1',qty:1}])).status,400);
 const r=await fetch(base+'/admin');assert.equal(r.status,404);assert.match(r.headers.get('content-security-policy'),/default-src 'self'/);
}));
test('rate limit checkout',async()=>withServer(async(base)=>{
 assert.equal((await checkout(base,[{id:1,qty:1}])).status,201);
 assert.equal((await checkout(base,[{id:1,qty:1}])).status,429);
},{checkoutLimit:1}));
