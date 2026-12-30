const {DatabaseSync}=require('node:sqlite');
function openDb(path=':memory:'){
 const db=new DatabaseSync(path);
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS products(id INTEGER PRIMARY KEY,name TEXT NOT NULL,description TEXT NOT NULL,price_cents INTEGER NOT NULL CHECK(price_cents>0),stock INTEGER NOT NULL CHECK(stock>=0));
 CREATE TABLE IF NOT EXISTS orders(id INTEGER PRIMARY KEY AUTOINCREMENT,token_hash TEXT NOT NULL,total_cents INTEGER NOT NULL,status TEXT NOT NULL,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS order_items(order_id INTEGER NOT NULL REFERENCES orders(id),product_id INTEGER NOT NULL,quantity INTEGER NOT NULL,unit_price_cents INTEGER NOT NULL,PRIMARY KEY(order_id,product_id));`);
 const count=db.prepare('SELECT COUNT(*) n FROM products').get().n;
 if(!count){
  const ins=db.prepare('INSERT INTO products(id,name,description,price_cents,stock) VALUES(?,?,?,?,?)');
  [[1,'Caderno de estudos','Caderno pautado para anotações de programação.',2490,20],[2,'Caneca Oguro','Caneca simples, assinatura discreta no canto.',3990,12],[3,'Teclado compacto','Teclado para estudar e programar.',14990,5]].forEach(p=>ins.run(...p));
 }
 return db;
}
module.exports={openDb};
