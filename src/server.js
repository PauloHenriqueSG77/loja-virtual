const {createApp}=require('./app');
const port=Number(process.env.PORT||3000);
createApp({dbPath:process.env.DATABASE_PATH||'./loja.db'}).listen(port,'127.0.0.1',()=>console.log(`Loja em http://127.0.0.1:${port}`));
