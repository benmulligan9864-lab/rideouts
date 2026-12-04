const $ = id => document.getElementById(id);
const canvas = $("game"), ctx = canvas.getContext("2d"), preview = $("bikePreview"), pctx = preview.getContext("2d");
const W=canvas.width,H=canvas.height;
const maps=[
 {name:"UNDERPASS RUN",tag:"CITY / CONCRETE",weather:"EVENING • DRY",sky:["#718d91","#25383f"],ground:"#4b5554",accent:"#d4dcce",kind:"underpass"},
 {name:"SUNSET BEACH",tag:"COAST / GOLDEN HOUR",weather:"SUNSET • BREEZY",sky:["#f5a66c","#80546a"],ground:"#c8a77d",accent:"#f9d9a1",kind:"beach"},
 {name:"THE HIGHWAY",tag:"OUTSKIRTS / OPEN ROAD",weather:"OVERCAST • DRY",sky:["#839ca4","#485d66"],ground:"#3f4a4d",accent:"#e5e6d9",kind:"highway"},
 {name:"PINE FOREST",tag:"TRAIL / WOODLAND",weather:"MORNING • MIST",sky:["#9ab2a1","#405e52"],ground:"#53674e",accent:"#bdc9a5",kind:"forest"},
 {name:"DESERT MESA",tag:"BADLANDS / DUST",weather:"HOT • CLEAR",sky:["#e4a36d","#8a594b"],ground:"#a77b55",accent:"#e7c49a",kind:"desert"},
 {name:"ROOFTOP LINES",tag:"CITY / HIGH RISE",weather:"NIGHT • CLEAR",sky:["#303d58","#101a2d"],ground:"#303b42",accent:"#c6e2e2",kind:"rooftop"},
 {name:"RIVERWALK",tag:"RIVERSIDE / PATH",weather:"CLOUDY • DRY",sky:["#8db7b8","#547d7a"],ground:"#657a68",accent:"#d1d9c2",kind:"river"},
 {name:"SNOW PARK",tag:"ALPINE / SNOW",weather:"SNOW • COLD",sky:["#b6d2df","#6b899c"],ground:"#c7d4d5",accent:"#f4f6f2",kind:"snow"},
 {name:"INDUSTRIAL YARD",tag:"WAREHOUSE / STEEL",weather:"DUSK • DRY",sky:["#77858a","#303b40"],ground:"#4b5150",accent:"#d7a35b",kind:"industrial"},
 {name:"DOWNTOWN",tag:"CITY / BACKSTREETS",weather:"NIGHT • DRY",sky:["#303b55","#111a28"],ground:"#343b40",accent:"#ffcf6b",kind:"downtown"},
 {name:"CLIFFSIDE ROAD",tag:"COAST / CLIFFS",weather:"WINDY • CLEAR",sky:["#82a7b1","#456b76"],ground:"#726e5b",accent:"#d4e3d7",kind:"cliff"},
 {name:"BMX PLAZA",tag:"URBAN / PLAZA",weather:"DAY • DRY",sky:["#a3c1bd","#6b8e8b"],ground:"#858b82",accent:"#e5e6d8",kind:"plaza"},
 {name:"MOUNTAIN PASS",tag:"MOUNTAIN / SWITCHBACK",weather:"MIST • COOL",sky:["#9eafb1","#526a72"],ground:"#5d685f",accent:"#d1d6c8",kind:"mountain"},
 {name:"RAINY STREETS",tag:"CITY / WET ASPHALT",weather:"RAIN • WET",sky:["#586e79","#202f3a"],ground:"#3b484d",accent:"#a7c4c4",kind:"rain"},
 {name:"THE QUARRY",tag:"OFFROAD / ROCK",weather:"DUSTY • CLEAR",sky:["#c39a74","#68564c"],ground:"#8a745d",accent:"#e1c6a0",kind:"quarry"}
];
let mapIndex=0, bikeModel="surron";
const build={body:"#d7ff36",fork:"#222a2e",rim:"#f0f1eb",seat:"#171b1d",decal:"#f5f5ee",swing:"#aab3b4",graphics:"clean",bars:"Stock bars",tyres:"All-round",light:"Standard",rear:"Stock rear",pegs:"Standard",extras:"None",helmet:"Full face",jersey:"Blackout",pants:"Enduro pants",gloves:"Black",name:"NEW RIDER",number:"27"};
let rider={x:180,y:360,vx:0,vy:0,angle:0,spin:0,air:false},score=0,best="—",keys={},last=0,toastTimer;
let playerId=Math.random().toString(36).slice(2,9),roomCode=null,players={},pollTimer=null,lastSent=0;
const modelNames={surron:"SUR-RON LIGHT BEE",stark:"STARK VARG",ebike:"E-BIKE FREERIDE"};
const modelSpecs={surron:{wheel:31,body:1,seat:1},stark:{wheel:34,body:1.1,seat:.9},ebike:{wheel:38,body:.9,seat:1.1}};

function drawBike(c,x,y,scale=1,angle=0,remote=null){
 const b=remote||build, model=remote?.model||bikeModel, spec=modelSpecs[model]||modelSpecs.surron;
 c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(angle);
 const wc=b.rim||build.rim,bc=b.body||build.body,fc=b.fork||build.fork,sc=b.seat||build.seat;
 const r=spec.wheel;
 // Wheels, tyres and hubs
 for(const wx of [-58,58]){c.beginPath();c.arc(wx,0,r,0,Math.PI*2);c.fillStyle="#151b1d";c.fill();c.strokeStyle=wc;c.lineWidth=5;c.stroke();c.beginPath();c.arc(wx,0,5,0,Math.PI*2);c.fillStyle="#aab4b4";c.fill();for(let i=0;i<8;i++){let a=i*Math.PI/4;c.beginPath();c.moveTo(wx,0);c.lineTo(wx+Math.cos(a)*(r-4),Math.sin(a)*(r-4));c.strokeStyle="#647174";c.lineWidth=1;c.stroke();}}
 // frame and swingarm
 c.lineCap="round";c.lineJoin="round";c.strokeStyle=bc;c.lineWidth=model==="stark"?13:10;c.beginPath();c.moveTo(-58,0);c.lineTo(-20,-8);c.lineTo(7,-62);c.lineTo(42,-17);c.lineTo(58,0);c.stroke();
 c.strokeStyle=b.swing||build.swing;c.lineWidth=7;c.beginPath();c.moveTo(-58,0);c.lineTo(-18,-8);c.lineTo(-20,-48);c.stroke();
 // motor / battery block
 c.fillStyle="#252f32";c.beginPath();c.roundRect(-19,-47,38,42,5);c.fill();c.fillStyle=bc;c.fillRect(-14,-41,28,5);
 // forks, bars
 c.strokeStyle=fc;c.lineWidth=7;c.beginPath();c.moveTo(43,-18);c.lineTo(58,-72);c.stroke();c.strokeStyle="#aab5b4";c.lineWidth=3;c.beginPath();c.moveTo(48,-19);c.lineTo(63,-72);c.stroke();
 c.strokeStyle="#171d20";c.lineWidth=5;c.beginPath();c.moveTo(48,-73);c.lineTo(79,-73);c.stroke();c.strokeStyle="#8b9698";c.lineWidth=3;c.beginPath();c.moveTo(62,-73);c.lineTo(62,-81);c.stroke();
 // seat and body panels
 c.fillStyle=sc;c.beginPath();c.moveTo(-24,-68);c.lineTo(4,-75);c.lineTo(27,-65);c.lineTo(14,-56);c.lineTo(-25,-57);c.closePath();c.fill();
 c.fillStyle=bc;c.beginPath();c.moveTo(-28,-65);c.lineTo(-8,-91);c.lineTo(21,-85);c.lineTo(34,-65);c.lineTo(10,-57);c.closePath();c.fill();
 // graphics stripes
 if(b.graphics!=="stealth"){c.strokeStyle=b.decal||build.decal;c.lineWidth=b.graphics==="chaos"?5:3;c.beginPath();c.moveTo(-14,-84);c.lineTo(13,-76);c.lineTo(27,-67);c.stroke();if(b.graphics==="race"){c.fillStyle=b.decal;c.font="bold 10px monospace";c.fillText("R",0,-72);}}
 // headlight / number plate
 c.fillStyle=b.light==="Standard"?"#d9e5d9":"#f3f1d2";c.beginPath();c.moveTo(54,-76);c.lineTo(70,-72);c.lineTo(65,-57);c.lineTo(51,-62);c.closePath();c.fill();
 // rider torso and limbs
 const jersey=b.jersey==="Acid green"?"#caff35":b.jersey==="White / grey"?"#e3e8e4":b.jersey==="Orange"?"#ff7045":b.jersey==="Retro blue"?"#497fbd":"#242d31";
 c.strokeStyle=jersey;c.lineWidth=13;c.beginPath();c.moveTo(-2,-98);c.lineTo(17,-123);c.lineTo(45,-105);c.stroke();
 c.strokeStyle="#22282b";c.lineWidth=9;c.beginPath();c.moveTo(17,-123);c.lineTo(32,-90);c.lineTo(54,-77);c.moveTo(17,-123);c.lineTo(-8,-91);c.lineTo(-17,-55);c.stroke();
 c.fillStyle="#c99575";c.beginPath();c.arc(12,-139,12,0,Math.PI*2);c.fill();
 c.fillStyle=b.helmet==="MX helmet"?"#f05e35":b.helmet==="Retro full face"?"#d7b15b":"#222a2e";c.beginPath();c.arc(12,-142,14,Math.PI,Math.PI*2);c.lineTo(27,-138);c.lineTo(12,-132);c.closePath();c.fill();
 if(b.extras==="Hand guards"){c.strokeStyle=bc;c.lineWidth=5;c.beginPath();c.arc(77,-73,9,-1.3,1.3);c.stroke();}
 if(b.extras==="Number plate"){c.fillStyle=b.decal;c.fillRect(51,-91,19,13);c.fillStyle="#141a1c";c.font="bold 9px monospace";c.fillText(b.number||"27",54,-82);}
 c.restore();
}
function drawPreview(){pctx.clearRect(0,0,preview.width,preview.height);const g=pctx.createLinearGradient(0,0,0,260);g.addColorStop(0,"#17272c");g.addColorStop(1,"#0b1317");pctx.fillStyle=g;pctx.fillRect(0,0,640,260);pctx.strokeStyle="#26383d";pctx.lineWidth=1;for(let x=0;x<640;x+=32){pctx.beginPath();pctx.moveTo(x,0);pctx.lineTo(x,260);pctx.stroke();}for(let y=0;y<260;y+=26){pctx.beginPath();pctx.moveTo(0,y);pctx.lineTo(640,y);pctx.stroke();}drawBike(pctx,320,185,1.23,0);pctx.fillStyle="#d7ff36";pctx.font="bold 12px monospace";pctx.fillText(modelNames[bikeModel],18,24);}
function drawScene(){
 const m=maps[mapIndex],grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,m.sky[0]);grad.addColorStop(1,m.sky[1]);ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
 // sun / moon
 ctx.globalAlpha=.65;ctx.fillStyle=m.kind==="downtown"||m.kind==="rooftop"?"#e7d6a4":"#ffe1a8";ctx.beginPath();ctx.arc(860,100,38,0,Math.PI*2);ctx.fill();ctx.globalAlpha=1;
 // distant terrain and silhouettes
 ctx.fillStyle=shade(m.ground,-28);ctx.beginPath();ctx.moveTo(0,310);for(let x=0;x<=W;x+=25)ctx.lineTo(x,260+Math.sin((x+rider.x*.1)/105)*25+Math.sin(x/47)*10);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.fill();
 if(m.kind==="underpass"){ctx.fillStyle="#26363a";ctx.fillRect(0,65,W,205);ctx.fillStyle="#506064";for(let x=20;x<W;x+=180){ctx.fillRect(x,65,24,205);ctx.fillRect(x+24,65,6,205);}ctx.fillStyle="#19272c";ctx.fillRect(0,65,W,24);ctx.fillStyle="#d4c9a2";for(let x=40;x<W;x+=130)ctx.fillRect(x,95,52,5);}
 else if(m.kind==="beach"){ctx.fillStyle="#7cb4b4";ctx.fillRect(0,245,W,85);ctx.fillStyle="#c8d9c8";for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(100+i*220,260,90,8,0,0,Math.PI*2);ctx.fill();}for(let x=80;x<W;x+=230){ctx.strokeStyle="#3c5242";ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(x,265);ctx.lineTo(x+12,145);ctx.stroke();ctx.strokeStyle="#304e3e";ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(x+12,145);ctx.lineTo(x-25,155);ctx.moveTo(x+12,145);ctx.lineTo(x+48,151);ctx.stroke();}}
 else if(["highway","downtown","rooftop","industrial"].includes(m.kind)){for(let i=0;i<10;i++){let x=i*125-(rider.x*.18%125),h=80+(i*47%120);ctx.fillStyle=m.kind==="industrial"?"#39474a":"#26383f";ctx.fillRect(x,265-h,75,h);ctx.fillStyle=m.accent;for(let yy=280-h;yy<255;yy+=22)for(let xx=x+12;xx<x+65;xx+=20){ctx.globalAlpha=.35;ctx.fillRect(xx,yy,7,8);}ctx.globalAlpha=1;}}
 else if(["forest","river","mountain","cliff"].includes(m.kind)){for(let i=0;i<14;i++){let x=i*92-(rider.x*.22%92);ctx.fillStyle="#304c3e";ctx.beginPath();ctx.moveTo(x,285);ctx.lineTo(x+30,115+(i%4)*20);ctx.lineTo(x+64,285);ctx.fill();ctx.fillStyle="#5c7658";ctx.fillRect(x+27,240,6,45);}}
 else if(m.kind==="snow"){ctx.fillStyle="#e7f0ee";for(let i=0;i<8;i++){let x=i*160-(rider.x*.16%160);ctx.beginPath();ctx.moveTo(x,280);ctx.lineTo(x+80,120+(i%3)*24);ctx.lineTo(x+160,280);ctx.fill();}}
 else if(m.kind==="desert"||m.kind==="quarry"){for(let i=0;i<8;i++){let x=i*160-(rider.x*.18%160);ctx.fillStyle=i%2?"#87654e":"#a47b59";ctx.beginPath();ctx.moveTo(x,310);ctx.lineTo(x+50,190+(i%3)*22);ctx.lineTo(x+120,310);ctx.fill();}}
 // ground plane
 const gy=380;ctx.fillStyle=m.ground;ctx.fillRect(0,gy,W,H-gy);ctx.fillStyle=m.accent;ctx.globalAlpha=.22;ctx.fillRect(0,gy,W,4);ctx.globalAlpha=1;
 // perspective road markings
 ctx.strokeStyle=m.accent;ctx.globalAlpha=.5;ctx.lineWidth=3;ctx.setLineDash([52,38]);ctx.beginPath();ctx.moveTo(-30,455);ctx.lineTo(W+30,455);ctx.stroke();ctx.setLineDash([]);ctx.globalAlpha=1;
 // obstacles / ramps with fake depth
 for(let i=0;i<4;i++){let x=380+i*250-(rider.x*.72%1000);if(x< -130)x+=1100;let h=30+(i%3)*12;ctx.fillStyle="#263337";ctx.beginPath();ctx.moveTo(x,gy);ctx.lineTo(x+95,gy);ctx.lineTo(x+125,gy-h);ctx.lineTo(x+36,gy-h);ctx.closePath();ctx.fill();ctx.fillStyle=m.accent;ctx.globalAlpha=.6;ctx.fillRect(x+35,gy-h,90,4);ctx.globalAlpha=1;}
 // foreground rails / lights for depth
 if(m.kind==="underpass"||m.kind==="highway"||m.kind==="industrial"){ctx.fillStyle="#1c292d";ctx.fillRect(0,gy+75,W,9);for(let x=0;x<W;x+=90){ctx.fillStyle="#a9b6a8";ctx.fillRect(x,gy+45,5,36);}}
 if(m.kind==="rain"){ctx.strokeStyle="#b7d0d4";ctx.globalAlpha=.35;for(let i=0;i<80;i++){let x=(i*73+(rider.x*2))%W,y=(i*37)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-7,y+17);ctx.stroke();}ctx.globalAlpha=1;}
 // rider and remote riders
 drawBike(ctx,rider.x,rider.y,1.0,rider.angle);
 Object.entries(players).forEach(([id,p])=>{if(id!==playerId&&Date.now()-p.updated<9000)drawBike(ctx,p.x,p.y,.85,p.angle,p);});
 // rider name tag
 ctx.fillStyle="#f1f4ef";ctx.font="11px monospace";ctx.fillText(build.name.toUpperCase(),rider.x-40,rider.y-155);
}
function shade(hex,amt){let n=parseInt(hex.slice(1),16),r=Math.max(0,Math.min(255,(n>>16)+amt)),g=Math.max(0,Math.min(255,((n>>8)&255)+amt)),b=Math.max(0,Math.min(255,(n&255)+amt));return `rgb(${r},${g},${b})`;}
function render(){drawScene();drawPreview();}
function toast(t){$("trickToast").textContent=t;$("trickToast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("trickToast").classList.remove("show"),1400);}
function update(dt){
 let left=keys.ArrowLeft||keys.KeyA,right=keys.ArrowRight||keys.KeyD,jump=keys.Space||keys.ArrowUp||keys.KeyW;
 if(left)rider.vx-=.18*dt;if(right)rider.vx+=.2*dt;rider.vx*=Math.pow(.988,dt);rider.vx=Math.max(-4,Math.min(8,rider.vx));
 if(jump&&!rider.air){rider.vy=-10.5;rider.air=true;}
 if(rider.air){rider.vy+=.32*dt;rider.y+=rider.vy*dt;if(keys.ShiftLeft||keys.ShiftRight){rider.spin+=.16*dt;rider.angle+=.16*dt;}else rider.angle*=.985;}
 rider.x+=rider.vx*dt;if(rider.x>W-90)rider.x=130;if(rider.x<90)rider.x=90;
 let groundY=380-28-Math.max(0,Math.sin((rider.x+mapIndex*90)/115))*22;
 if(rider.y>=groundY){if(rider.air){let flips=Math.abs(rider.spin)/(Math.PI*2);if(flips>.55){let pts=Math.round(400*flips+Math.abs(rider.vx)*25);score+=pts;best=flips>1.5?"DOUBLE FLIP":"BACKFLIP";$("bestTrick").textContent=best;toast(`${best} +${pts}`);}else if(rider.vy>3){score+=Math.round(Math.abs(rider.vx)*8);toast("CLEAN LANDING");}}rider.y=groundY;rider.vy=0;rider.air=false;rider.angle=0;rider.spin=0;}
 $("score").textContent=String(score).padStart(6,"0");$("speed").textContent=String(Math.round(Math.abs(rider.vx)*13)).padStart(3,"0");
}
function loop(t){let dt=Math.min(2,(t-last)/16.67||1);last=t;update(dt);render();requestAnimationFrame(loop);}requestAnimationFrame(loop);
window.addEventListener("keydown",e=>{if(["ArrowLeft","ArrowRight","ArrowUp","Space"].includes(e.code))e.preventDefault();keys[e.code]=true;});
window.addEventListener("keyup",e=>keys[e.code]=false);
$("resetBtn").onclick=()=>{rider={x:180,y:350,vx:0,vy:0,angle:0,spin:0,air:false};score=0;best="—";$("bestTrick").textContent="—";};
function chooseMap(i){mapIndex=i;const m=maps[i];$("mapTitle").textContent=m.name;$("mapLabel").textContent=m.tag;$("weatherLabel").textContent=m.weather;document.querySelectorAll(".map-card").forEach((el,n)=>el.classList.toggle("active",n===i));}
function makeMapCards(){const grid=$("mapGrid");maps.forEach((m,i)=>{let b=document.createElement("button");b.className="map-card"+(i===0?" active":"");b.innerHTML=`<div class="map-art"><i></i></div><strong>${m.name}</strong><small>${m.tag}</small>`;b.onclick=()=>chooseMap(i);grid.appendChild(b);});}
makeMapCards();
document.querySelectorAll(".model-btn").forEach(b=>b.onclick=()=>{document.querySelectorAll(".model-btn").forEach(x=>x.classList.remove("active"));b.classList.add("active");bikeModel=b.dataset.model;$("hudBike").textContent=modelNames[bikeModel];$("bikeModelCaption").textContent=modelNames[bikeModel];drawPreview();});
document.querySelectorAll(".tab").forEach(b=>b.onclick=()=>{document.querySelectorAll(".tab,.tab-content").forEach(x=>x.classList.remove("active"));b.classList.add("active");$("tab-"+b.dataset.tab).classList.add("active");});
const bindings={bodyColor:"body",forkColor:"fork",rimColor:"rim",seatColor:"seat",decalColor:"decal",swingColor:"swing",graphics:"graphics",bars:"bars",tyres:"tyres",light:"light",rear:"rear",pegs:"pegs",extras:"extras",helmet:"helmet",jersey:"jersey",pants:"pants",gloves:"gloves",riderName:"name",riderNumber:"number"};
Object.entries(bindings).forEach(([id,key])=>$(id).addEventListener("input",()=>{build[key]=$(id).value;if(key==="name")$("profileInitial").textContent=build.name[0]||"R";drawPreview();}));
function applyBuild(){Object.entries(bindings).forEach(([id,key])=>{if($(id))$(id).value=build[key];});$("profileInitial").textContent=build.name[0]||"R";drawPreview();}
$("saveBuild").onclick=()=>{localStorage.setItem("rideout-electric-build",JSON.stringify({build,bikeModel}));toast("BUILD SAVED");};
$("randomBuild").onclick=()=>{const colors=["#d7ff36","#ff6548","#f1f4ef","#36c9ff","#b36cff","#f5b642","#111719"];["body","fork","rim","seat","decal","swing"].forEach(k=>build[k]=colors[Math.floor(Math.random()*colors.length)]);build.graphics=["clean","race","chaos","stealth","retro"][Math.floor(Math.random()*5)];bikeModel=["surron","stark","ebike"][Math.floor(Math.random()*3)];document.querySelectorAll(".model-btn").forEach(b=>b.classList.toggle("active",b.dataset.model===bikeModel));applyBuild();toast("NEW BUILD GENERATED");};
try{let saved=JSON.parse(localStorage.getItem("rideout-electric-build")||"null");if(saved){Object.assign(build,saved.build||{});bikeModel=saved.bikeModel||"surron";}}catch{}document.querySelectorAll(".model-btn").forEach(b=>b.classList.toggle("active",b.dataset.model===bikeModel));$("hudBike").textContent=modelNames[bikeModel];$("bikeModelCaption").textContent=modelNames[bikeModel];applyBuild();

// Room-code multiplayer. The server relays rider state to everyone in the same room.
async function api(url,body){let r=await fetch(url,{method:body?"POST":"GET",headers:body?{"Content-Type":"application/json"}:{},body:body?JSON.stringify(body):undefined});let d=await r.json();if(!r.ok)throw new Error(d.error||"Server error");return d;}
async function connectRoom(code){try{let d=await api("/api/join",{code,playerId,name:build.name,model:bikeModel,body:build.body,rim:build.rim,helmet:build.helmet,jersey:build.jersey});roomCode=d.code;$("roomCode").value=roomCode;$("roomStatus").textContent=`ROOM ${roomCode} — SHARE THIS CODE`;$("connection").textContent="ROOM CONNECTED";toast("JOINED RIDE OUT");if(pollTimer)clearInterval(pollTimer);pollTimer=setInterval(syncRoom,800);syncRoom();}catch(e){$("roomStatus").textContent=e.message;}}
$("createRoom").onclick=async()=>{try{let d=await api("/api/create",{playerId});connectRoom(d.code);}catch(e){$("roomStatus").textContent=e.message;}};
$("joinRoom").onclick=()=>{let c=$("roomCode").value.trim().toUpperCase();if(c.length<4){$("roomStatus").textContent="ENTER A VALID ROOM CODE";return;}connectRoom(c);};
async function syncRoom(){if(!roomCode)return;try{if(Date.now()-lastSent>500){lastSent=Date.now();await api("/api/update",{code:roomCode,playerId,state:{x:rider.x,y:rider.y,angle:rider.angle,name:build.name,model:bikeModel,body:build.body,rim:build.rim,helmet:build.helmet,jersey:build.jersey}});}let d=await api(`/api/room?code=${encodeURIComponent(roomCode)}&playerId=${encodeURIComponent(playerId)}`);players=d.players||{};let names=Object.values(players).map(p=>p.name||"RIDER");$("members").textContent=`● ${names.length} RIDER${names.length===1?"":"S"} ONLINE · ${names.join(" / ")}`;}catch(e){$("roomStatus").textContent="RECONNECTING…";}}
window.addEventListener("beforeunload",()=>{if(roomCode)navigator.sendBeacon("/api/leave",new Blob([JSON.stringify({code:roomCode,playerId})],{type:"application/json"}));});
