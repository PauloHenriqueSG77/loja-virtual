const money=c=>(c/100).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
let products=[],cart=new Map();
const el=id=>document.getElementById(id);
function renderCart(){
 const list=el('cart');list.replaceChildren();let total=0;
 for(const [id,qty] of cart){const p=products.find(x=>x.id===id);total+=p.price_cents*qty;const li=document.createElement('li');li.textContent=`${p.name} × ${qty} — ${money(p.price_cents*qty)}`;list.append(li)}
 el('total').textContent=cart.size?`Total: ${money(total)}`:'Carrinho vazio';
}
function renderProducts(){
 const box=el('products');box.replaceChildren();
 for(const p of products){const card=document.createElement('article');card.className='card';
  const h=document.createElement('h3');h.textContent=p.name;
  const d=document.createElement('p');d.textContent=p.description;
  const price=document.createElement('p');price.textContent=`${money(p.price_cents)} · estoque ${p.stock}`;
  const b=document.createElement('button');b.textContent='Adicionar';b.disabled=p.stock<1;
  b.onclick=()=>{cart.set(p.id,Math.min(10,(cart.get(p.id)||0)+1));renderCart()};
  card.append(h,d,price,b);box.append(card)}
 renderCart();
}
async function load(){const r=await fetch('/api/products');products=(await r.json()).products;renderProducts()}
el('checkout').onclick=async()=>{
 if(!cart.size){el('message').textContent='Adicione um produto.';return}
 const r=await fetch('/api/checkout',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({items:[...cart].map(([id,qty])=>({id,qty})),payment:{method:'teste',token:el('payment').value}})});
 const data=await r.json();
 el('message').textContent=r.ok?`Pedido ${data.order.id} pago em teste. Guarde o token: ${data.order.token}`:data.error;
 if(r.ok){cart.clear();await load()}
};
load();
