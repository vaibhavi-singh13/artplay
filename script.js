const canvas=document.getElementById('artCanvas');
const ctx=canvas.getContext('2d');
const tools=[...document.querySelectorAll('.tool')];
const swatches=[...document.querySelectorAll('.swatch')];
const sizeInput=document.getElementById('brushSize');
const sizeValue=document.getElementById('sizeValue');
let tool='brush', color='#ff6b8a', size=8, drawing=false, start=null, snapshot=null;
let history=[];
ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,canvas.width,canvas.height);
function saveState(){history.push(canvas.toDataURL());if(history.length>35)history.shift();}
function restore(src){const img=new Image();img.onload=()=>{ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0)};img.src=src;}
saveState();
tools.forEach(btn=>btn.addEventListener('click',()=>{tools.forEach(b=>b.classList.remove('active'));btn.classList.add('active');tool=btn.dataset.tool;document.getElementById('canvasHint').textContent=`${btn.querySelector('small').textContent} selected — make something!`}));
swatches.forEach(btn=>btn.addEventListener('click',()=>{swatches.forEach(b=>b.classList.remove('selected'));btn.classList.add('selected');color=btn.dataset.color}));
document.getElementById('customColor').addEventListener('input',e=>{color=e.target.value;swatches.forEach(b=>b.classList.remove('selected'))});
sizeInput.addEventListener('input',()=>{size=+sizeInput.value;sizeValue.textContent=size});
function pos(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
function stroke(a,b){ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=size;ctx.strokeStyle=tool==='eraser'?'#fffdf8':color;ctx.fillStyle=color;if(tool==='spray'){for(let i=0;i<22;i++){const angle=Math.random()*Math.PI*2,rad=Math.random()*size*2.5;ctx.fillRect(b.x+Math.cos(angle)*rad,b.y+Math.sin(angle)*rad,2.5,2.5)}return}ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();if(document.getElementById('symmetry').checked){ctx.beginPath();ctx.moveTo(canvas.width-a.x,a.y);ctx.lineTo(canvas.width-b.x,b.y);ctx.stroke()}}
canvas.addEventListener('pointerdown',e=>{drawing=true;canvas.setPointerCapture(e.pointerId);start=pos(e);snapshot=ctx.getImageData(0,0,canvas.width,canvas.height);if(tool==='brush'||tool==='eraser'||tool==='spray')stroke(start,start)});
canvas.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e);if(['brush','eraser','spray'].includes(tool)){const prev=window.lastPoint||start;stroke(prev,p);window.lastPoint=p}else{ctx.putImageData(snapshot,0,0);ctx.lineWidth=size;ctx.strokeStyle=color;ctx.beginPath();if(tool==='line'){ctx.moveTo(start.x,start.y);ctx.lineTo(p.x,p.y)}if(tool==='circle'){ctx.ellipse((start.x+p.x)/2,(start.y+p.y)/2,Math.abs(p.x-start.x)/2,Math.abs(p.y-start.y)/2,0,0,Math.PI*2)}if(tool==='rect')ctx.rect(start.x,start.y,p.x-start.x,p.y-start.y);ctx.stroke();if(document.getElementById('symmetry').checked){ctx.save();ctx.translate(canvas.width,0);ctx.scale(-1,1);ctx.beginPath();if(tool==='line'){ctx.moveTo(start.x,start.y);ctx.lineTo(p.x,p.y)}if(tool==='circle')ctx.ellipse((start.x+p.x)/2,(start.y+p.y)/2,Math.abs(p.x-start.x)/2,Math.abs(p.y-start.y)/2,0,0,Math.PI*2);if(tool==='rect')ctx.rect(start.x,start.y,p.x-start.x,p.y-start.y);ctx.stroke();ctx.restore()}}});
function finish(){if(!drawing)return;drawing=false;window.lastPoint=null;saveState()}
canvas.addEventListener('pointerup',finish);canvas.addEventListener('pointercancel',finish);
document.getElementById('undoBtn').addEventListener('click',()=>{if(history.length>1){history.pop();restore(history[history.length-1])}});
document.getElementById('clearBtn').addEventListener('click',()=>{if(confirm('Clear your canvas and start fresh?')){ctx.fillStyle='#fffdf8';ctx.fillRect(0,0,canvas.width,canvas.height);saveState()}});
document.getElementById('downloadBtn').addEventListener('click',()=>{const a=document.createElement('a');a.download='my-artplay-masterpiece.png';a.href=canvas.toDataURL('image/png');a.click()});
document.getElementById('themeToggle').addEventListener('click',()=>{document.body.classList.toggle('dark');const dark=document.body.classList.contains('dark');document.getElementById('themeToggle').innerHTML=dark?'☀️ <span>Light mode</span>':'🌙 <span>Dark mode</span>';localStorage.setItem('artplay-theme',dark?'dark':'light')});
if(localStorage.getItem('artplay-theme')==='dark'){document.body.classList.add('dark');document.getElementById('themeToggle').innerHTML='☀️ <span>Light mode</span>'}
document.querySelectorAll('.prompt-card').forEach(card=>card.addEventListener('click',()=>{document.getElementById('promptResult').textContent='✦ Your challenge: '+card.dataset.prompt;document.getElementById('studio').scrollIntoView({behavior:'smooth'})}));
