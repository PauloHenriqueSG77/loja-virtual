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
  [[1,'Caderno de estudos','Caderno pautado para anotações de programação.',2490,20],[2,'Caneca Oguro','Caneca simples, assinatura discreta no canto.',3990,12],[3,'Teclado compacto','Teclado para estudar e programar.',14990,5],[4,'Mouse sem fio','Mouse leve para o dia a dia no computador.',8990,14],[5,'Suporte para notebook','Eleva a tela e melhora a postura.',11990,8],[6,'Garrafa térmica','Água ou chá na temperatura por horas.',5490,18],[7,'Mochila tech','Compartimento para notebook e cabos.',18990,6],[8,'Fone de ouvido','Para aulas, reuniões e foco.',12990,10],[9,'Luminária de mesa','Luz para estudar sem forçar a vista.',7990,9],[10,'Hub USB-C','Mais portas para periféricos e pendrive.',9990,11],[11,'SSD externo 512 GB','Backup rápido dos projetos e estudos.',34990,4],[12,'Livro de SQL','Consultas, joins e prática de banco de dados.',8990,15],[13,'Livro de Java','Fundamentos e projetos em Java.',10990,7],[14,'Planner semanal','Prioridades da semana em uma página.',3490,22],[15,'Kit de canetas','Canetas para anotar e revisar conteúdo.',1990,30],[16,'Webcam HD','Imagem clara para reuniões e aulas.',15990,6],[17,'Apoio de pulso','Conforto para longas sessões no teclado.',4490,16],[18,'Camiseta dev','Camiseta simples com símbolo de código.',6990,13],[19,'Adesivos dev','Adesivos para notebook e caderno.',1490,40],[20,'Carregador rápido','Carga rápida para celular e acessórios.',6490,17]].forEach(p=>ins.run(...p));
 }
 return db;
}
module.exports={openDb};
