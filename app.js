const $ = id => document.getElementById(id);
const state = {items:[], selected:null, urls:new Map(), deferredInstall:null};
const video = $("videoPreview"), image = $("imagePreview"), overlay = $("textOverlay");
const fmt = n => { if(!Number.isFinite(n)) n=0; const m=Math.floor(n/60), s=n%60; return `${String(m).padStart(2,"0")}:${s.toFixed(1).padStart(4,"0")}`; };
function saveStatus(t){$("saveStatus").textContent=t;}
function selected(){return state.items.find(x=>x.id===state.selected);}
function addItem(file,type="media"){
  const id=crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random());
  const item={id,name:file?.name||"Elemento",kind:type,mime:file?.type||"",url:file?URL.createObjectURL(file):null,text:type==="text"?"Tu texto":""};
  if(file)state.urls.set(id,item.url);
  state.items.push(item);state.selected=id;render();preview(item);saveStatus("Cambios en esta sesión");
}
function render(){
  $("mediaList").innerHTML="";
  const media=state.items.filter(x=>x.kind==="media");
  if(!media.length)$("mediaList").innerHTML='<div class="empty">Todavía no hay archivos.</div>';
  media.forEach(x=>{const d=document.createElement("div");d.className="media-item";d.textContent=(x.mime.startsWith("video")?"🎬 ":x.mime.startsWith("audio")?"♫ ":"▧ ")+x.name;d.title=x.name;$("mediaList").append(d);});
  for(const [id,track] of [["videoTrack","media"],["textTrack","text"],["audioTrack","audio"]]){
    const el=$(id);el.innerHTML="";
    state.items.filter(x=>track==="media"?x.kind==="media"&& !x.mime.startsWith("audio"):x.kind===track || (track==="audio"&&x.mime.startsWith("audio"))).forEach(x=>{
      const c=document.createElement("button");c.className="clip "+(x.kind==="text"?"text":x.mime.startsWith("audio")?"audio":"")+(x.id===state.selected?" selected":"");c.textContent=x.name;c.onclick=()=>{state.selected=x.id;render();preview(x);};el.append(c);
    });
  }
  renderInspector();
}
function preview(item){
  video.pause();video.hidden=true;image.hidden=true;overlay.hidden=true;
  $("previewStage").querySelector(".preview-placeholder").hidden=true;
  $("previewType").textContent=item?item.kind:"Sin selección";
  if(!item){$("previewStage").querySelector(".preview-placeholder").hidden=false;return;}
  if(item.kind==="text"){overlay.textContent=item.text;overlay.hidden=false;return;}
  if(item.mime.startsWith("video")){video.src=item.url;video.hidden=false;video.load();video.onloadedmetadata=()=>{$("durationLabel").textContent=fmt(video.duration);};}
  else if(item.mime.startsWith("image")){image.src=item.url;image.hidden=false;}
  else if(item.mime.startsWith("audio")){$("previewStage").querySelector(".preview-placeholder").hidden=false;$("previewStage").querySelector(".preview-placeholder").innerHTML="♫ Archivo de audio<br>Usa los controles del clip cuando esté seleccionado.";}
  else {$("previewStage").querySelector(".preview-placeholder").hidden=false;}
}
function renderInspector(){
  const el=$("inspectorContent"),item=selected();
  if(!item){el.innerHTML='<div class="empty">Selecciona un elemento de la línea de tiempo.</div>';return;}
  el.innerHTML="";
  const title=document.createElement("b");title.textContent=item.name;el.append(title);
  if(item.kind==="text"){
    const lab=document.createElement("label");lab.textContent="Contenido del texto";el.append(lab);
    const input=document.createElement("input");input.type="text";input.value=item.text;input.oninput=()=>{item.text=input.value;overlay.textContent=item.text;};el.append(input);
    const note=document.createElement("p");note.className="hint";note.textContent="El texto se muestra como superposición de vista previa. Aún no se renderiza dentro de un MP4.";el.append(note);
  } else {
    const p=document.createElement("p");p.className="hint";p.textContent=item.mime||"Archivo multimedia";el.append(p);
    const nameLab=document.createElement("label");nameLab.textContent="Nombre del clip";el.append(nameLab);
    const input=document.createElement("input");input.type="text";input.value=item.name;input.onchange=()=>{item.name=input.value;render();};el.append(input);
  }
}
$("mediaInput").addEventListener("change",e=>{[...e.target.files].forEach(f=>addItem(f));e.target.value="";});
$("addTextBtn").onclick=()=>addItem(null,"text");
$("addAudioBtn").onclick=()=>{const f=document.createElement("input");f.type="file";f.accept="audio/*";f.onchange=()=>{if(f.files[0])addItem(f.files[0]);};f.click();};
$("deleteBtn").onclick=()=>{const i=state.items.findIndex(x=>x.id===state.selected);if(i<0)return;const x=state.items.splice(i,1)[0];if(x.url)URL.revokeObjectURL(x.url);state.urls.delete(x.id);state.selected=state.items.at(-1)?.id||null;render();preview(selected());};
$("clearBtn").onclick=()=>{if(!confirm("¿Vaciar la línea de tiempo?"))return;state.items.forEach(x=>x.url&&URL.revokeObjectURL(x.url));state.items=[];state.selected=null;render();preview(null);};
function move(delta){const i=state.items.findIndex(x=>x.id===state.selected),j=i+delta;if(i<0||j<0||j>=state.items.length)return;[state.items[i],state.items[j]]=[state.items[j],state.items[i]];render();}
$("moveLeftBtn").onclick=()=>move(-1);$("moveRightBtn").onclick=()=>move(1);
$("playBtn").onclick=()=>{if(video.hidden)return;video.paused?video.play():video.pause();};
video.addEventListener("timeupdate",()=>{$("timeLabel").textContent=fmt(video.currentTime);if(video.duration)$("seek").value=video.currentTime/video.duration*1000;});
$("seek").oninput=()=>{if(!video.hidden&&video.duration)video.currentTime=video.duration*Number($("seek").value)/1000;};
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>saveStatus("Modo sin conexión no disponible")));}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();state.deferredInstall=e;$("installBtn").hidden=false;});
$("installBtn").onclick=async()=>{if(!state.deferredInstall)return;state.deferredInstall.prompt();await state.deferredInstall.userChoice;state.deferredInstall=null;$("installBtn").hidden=true;};
render();
