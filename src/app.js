const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const {openDb}=require('./db'),{validateCheckout}=require('./validate'),{hashToken,tokenMatches,RateLimiter}=require('./security');
const PUBLIC=path.join(__dirname,'..','public');
const FILES={'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','text/javascript; charset=utf-8'],'/styles.css':['styles.css','text/css; charset=utf-8']};
function send(res,status,data,type='application/json; charset=utf-8'){
 const body=Buffer.isBuffer(data)||typeof data==='string'?data:JSON.stringify(data);
 res.writeHead(status,{'Content-Type':type,'Content-Length':Buffer.byteLength(body),'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"});
 res.end(body);
}
const fail=(res,status,error)=>send(res,status,{error});
async function readJson(req){
 let size=0;const chunks=[];
 for await(const chunk of req){size+=chunk.length;if(size>16384)throw Object.assign(new Error('large'),{status:413});chunks.push(chunk)}
 try{return JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}')}catch{throw Object.assign(new Error('json'),{status:400})}
}
function createApp({dbPath=':memory:',checkoutLimit=20}={}){
 const db=openDb(dbPath),limiter=new RateLimiter(checkoutLimit,10*60*1000);
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://localhost');
   if(req.method==='GET'&&url.pathname==='/health')return send(res,200,{ok:true});
   if(req.method==='GET'&&url.pathname==='/api/products'){
    const products=db.prepare('SELECT id,name,description,price_cents,stock FROM products ORDER BY id').all();
    return send(res,200,{products});
   }
   if(req.method==='POST'&&url.pathname==='/api/checkout'){
    if(!limiter.allow(req.socket.remoteAddress||'local'))return fail(res,429,'Muitas tentativas. Aguarde.');
    const input=validateCheckout(await readJson(req));
    if(!input)return fail(res,400,'Dados inválidos');
    if(input.paymentToken==='tok_teste_recusado')return fail(res,402,'Pagamento de teste recusado');
    const token=crypto.randomBytes(24).toString('base64url');
    let order;
    db.exec('BEGIN IMMEDIATE');
    try{
     let total=0;const lines=[];
     for(const item of input.items){
      const product=db.prepare('SELECT id,price_cents FROM products WHERE id=?').get(item.id);
      if(!product){db.exec('ROLLBACK');return fail(res,404,'Produto não encontrado')}
      const updated=db.prepare('UPDATE products SET stock=stock-? WHERE id=? AND stock>=?').run(item.qty,item.id,item.qty);
      if(Number(updated.changes)!==1){db.exec('ROLLBACK');return fail(res,409,'Estoque insuficiente')}
      total+=product.price_cents*item.qty;lines.push({...item,price:product.price_cents});
     }
     const inserted=db.prepare('INSERT INTO orders(token_hash,total_cents,status,created_at) VALUES(?,?,?,?)').run(hashToken(token),total,'pago_teste',new Date().toISOString());
     const orderId=Number(inserted.lastInsertRowid);
     const ins=db.prepare('INSERT INTO order_items(order_id,product_id,quantity,unit_price_cents) VALUES(?,?,?,?)');
     lines.forEach(l=>ins.run(orderId,l.id,l.qty,l.price));
     db.exec('COMMIT');order={id:orderId,total_cents:total,status:'pago_teste',token};
    }catch(e){try{db.exec('ROLLBACK')}catch{}throw e}
    return send(res,201,{order});
   }
   const match=url.pathname.match(/^\/api\/orders\/(\d+)$/);
   if(req.method==='GET'&&match){
    const id=Number(match[1]);if(!Number.isSafeInteger(id)||id<1)return fail(res,404,'Pedido não encontrado');
    const order=db.prepare('SELECT id,total_cents,status,created_at,token_hash FROM orders WHERE id=?').get(id);
    if(!order||!tokenMatches(url.searchParams.get('token')||'',order.token_hash))return fail(res,404,'Pedido não encontrado');
    const items=db.prepare('SELECT product_id,quantity,unit_price_cents FROM order_items WHERE order_id=? ORDER BY product_id').all(id);
    return send(res,200,{order:{id:order.id,total_cents:order.total_cents,status:order.status,created_at:order.created_at,items}});
   }
   if(req.method==='GET'&&FILES[url.pathname]){
    const [file,type]=FILES[url.pathname];return send(res,200,fs.readFileSync(path.join(PUBLIC,file)),type);
   }
   return fail(res,404,'Não encontrado');
  }catch(e){
   if(e.status)return fail(res,e.status,e.status===413?'Pedido muito grande':'Dados inválidos');
   console.error('erro interno',e.message);return fail(res,500,'Erro interno');
  }
 });
 server.db=db;return server;
}
module.exports={createApp};
