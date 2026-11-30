// Runs Code.gs in Node with in-memory stand-ins for Google services, served over HTTP.
const fs = require('fs'), http = require('http'), vm = require('vm');
const sheets = {}; const mails = [];
function Sheet(name){ this.name=name; this.rows=[]; }
Sheet.prototype.appendRow=function(r){this.rows.push(r.slice());};
Sheet.prototype.setFrozenRows=function(){};
Sheet.prototype.getDataRange=function(){const rows=this.rows;return{getValues:()=>rows.map(r=>r.slice())};};
Sheet.prototype.getRange=function(row,col,nr,nc){const self=this;return{
  setValues:(v)=>{v.forEach((r,i)=>r.forEach((x,j)=>{self.rows[row-1+i][col-1+j]=x;}));},
  setValue:(x)=>{self.rows[row-1][col-1]=x;}, getValue:()=>self.rows[row-1][col-1]};};
Sheet.prototype.deleteRow=function(i){this.rows.splice(i-1,1);};
const props={}; const cache={};
const ctx = {
  SpreadsheetApp:{getActive:()=>({getSheetByName:n=>sheets[n]||null,insertSheet:n=>(sheets[n]=new Sheet(n))})},
  ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({t,setMimeType(){return this;}})},
  PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]||null,setProperty:(k,v)=>{props[k]=v;}})},
  LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
  MailApp:{sendEmail:m=>mails.push(m)},
  CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>{cache[k]=v;}})},
  Logger:{log:console.log}, Utilities:{}, DriveApp:{}, console, Date, JSON, Math, String, Number, parseInt,
};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(process.argv[2],'utf8'), ctx);
ctx.setup();
fs.writeFileSync('admin.txt', props.ADMIN_KEY);
http.createServer((req,res)=>{
  const send=o=>{res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*'});res.end(o.t);};
  const u=new URL(req.url,'http://x');
  if(u.pathname==='/_mails'){res.writeHead(200,{'Access-Control-Allow-Origin':'*'});return res.end(JSON.stringify({mails,rsvps:sheets.rsvps.rows,orders:sheets.orders.rows}));}
  if(req.method==='GET') return send(ctx.doGet({parameter:Object.fromEntries(u.searchParams)}));
  let b='';req.on('data',d=>b+=d);req.on('end',()=>send(ctx.doPost({postData:{contents:b}})));
}).listen(8788,()=>console.log('mock api on 8788'));
