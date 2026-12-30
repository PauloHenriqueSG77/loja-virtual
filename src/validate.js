function validateCheckout(body){
 if(!body||typeof body!=='object'||Array.isArray(body))return null;
 const {items,payment}=body;
 if(!Array.isArray(items)||items.length<1||items.length>20)return null;
 const seen=new Set(),clean=[];
 for(const item of items){
  if(!item||!Number.isSafeInteger(item.id)||item.id<1||!Number.isSafeInteger(item.qty)||item.qty<1||item.qty>10||seen.has(item.id))return null;
  seen.add(item.id);clean.push({id:item.id,qty:item.qty});
 }
 if(!payment||payment.method!=='teste'||!['tok_teste_aprovado','tok_teste_recusado'].includes(payment.token))return null;
 return {items:clean,paymentToken:payment.token};
}
module.exports={validateCheckout};
