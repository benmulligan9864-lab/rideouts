// RIDEOUT electric sessions multiplayer server — Node.js 18+, no packages required.
const http=require("http"),fs=require("fs"),path=require("path"),crypto=require("crypto");
const PORT=process.env.PORT||3000,ROOT=__dirname,rooms=new Map();
const MIME={".html":"text/html; charset=utf-8",".css":"text/css; charset=utf-8",".js":"text/javascript; charset=utf-8",".json":"application/json; charset=utf-8"};
function send(res,status,data,type="application/json; charset=utf-8"){res.writeHead(status,{"Content-Type":type,"Cache-Control":"no-store"});res.end(type.startsWith("application/json")?JSON.stringify(data):data);}
function body(req){return new Promise((ok,no)=>{let s="";req.on("data",c=>{s+=c;if(s.length>20000)no(Error("Request too large"));});req.on("end",()=>{try{ok(JSON.parse(s||"{}"));}catch{no(Error("Invalid JSON"));}});req.on("error",no);});}
function prune(room){let now=Date.now();for(let [id,p] of room.players)if(now-p.updated>20000)room.players.delete(id);return room.players.size>0;}
function newCode(){return crypto.randomBytes(3).toString("hex").toUpperCase();}
const server=http.createServer(async(req,res)=>{const u=new URL(req.url,"http://localhost");try{
 if(req.method==="POST"&&u.pathname==="/api/create"){let b=await body(req),code=newCode();while(rooms.has(code))code=newCode();rooms.set(code,{players:new Map()});return send(res,200,{code});}
 if(req.method==="POST"&&u.pathname==="/api/join"){let b=await body(req),code=String(b.code||"").toUpperCase(),room=rooms.get(code);if(!room)return send(res,404,{error:"ROOM NOT FOUND — CHECK THE CODE"});prune(room);if(room.players.size>=8&&!room.players.has(b.playerId))return send(res,400,{error:"ROOM FULL — 8 RIDERS MAX"});room.players.set(String(b.playerId),{name:String(b.name||"RIDER").slice(0,14),model:b.model,body:b.body,rim:b.rim,helmet:b.helmet,jersey:b.jersey,x:180,y:350,angle:0,updated:Date.now()});return send(res,200,{code});}
 if(req.method==="POST"&&u.pathname==="/api/update"){let b=await body(req),room=rooms.get(String(b.code||"").toUpperCase());if(!room)return send(res,404,{error:"ROOM CLOSED"});let old=room.players.get(String(b.playerId));if(!old)return send(res,403,{error:"JOIN THE ROOM FIRST"});let s=b.state||{};room.players.set(String(b.playerId),{...old,...s,x:Number(s.x)||0,y:Number(s.y)||0,angle:Number(s.angle)||0,updated:Date.now()});return send(res,200,{ok:true});}
 if(req.method==="GET"&&u.pathname==="/api/room"){let room=rooms.get(String(u.searchParams.get("code")||"").toUpperCase());if(!room)return send(res,404,{error:"ROOM CLOSED"});prune(room);return send(res,200,{players:Object.fromEntries(room.players)});}
 if(req.method==="POST"&&u.pathname==="/api/leave"){let b=await body(req),room=rooms.get(String(b.code||"").toUpperCase());if(room){room.players.delete(String(b.playerId));if(!room.players.size)rooms.delete(String(b.code).toUpperCase());}return send(res,200,{ok:true});}
 if(u.pathname.startsWith("/api/"))return send(res,404,{error:"API ROUTE NOT FOUND"});
 let reqPath=decodeURIComponent(u.pathname==="/"?"/index.html":u.pathname),file=path.resolve(ROOT,"."+reqPath);if(!file.startsWith(ROOT+path.sep)&&file!==ROOT)return send(res,403,{error:"Forbidden"});
 fs.readFile(file,(err,data)=>{if(err)return send(res,404,{error:"Not found"});send(res,200,data,MIME[path.extname(file)]||"application/octet-stream");});
 }catch(e){send(res,400,{error:e.message||"Bad request"});}});
setInterval(()=>{for(let [code,r] of rooms)if(!prune(r))rooms.delete(code);},30000).unref();
server.listen(PORT,"0.0.0.0",()=>console.log(`RIDEOUT running on port ${PORT}`));
