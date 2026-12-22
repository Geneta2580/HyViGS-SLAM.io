'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const pressed = (el, state) => el.setAttribute('aria-pressed', String(state));
function icon(el, name, label) {
  el.querySelector('use').setAttribute('href','#i-'+name);
  el.setAttribute('aria-label',label);
  el.title = label;
}
// Leave either value blank until the corresponding project page goes live.
const projectLinks = {github: 'https://github.com/Geneta2580/HyViGS-SLAM', arxiv: ''};
for(const [key, url] of Object.entries(projectLinks)){
  if(!url)continue;
  const link=document.getElementById(key);
  link.href=url;
  link.target='_blank';
  link.rel='noopener';
  link.removeAttribute('aria-disabled');
  link.removeAttribute('title');
}
const menu = $('.mobile');
function menuOpen(open) {
  $('#navlinks').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
  icon(menu,open ? 'close' : 'menu',open ? 'Close navigation' : 'Open navigation');
}
menu.onclick = () => menuOpen(!$('#navlinks').classList.contains('open'));
document.addEventListener('click',e=>{ if(!menu.contains(e.target))menuOpen(false); });
document.addEventListener('keydown',e=>{ if(e.key==='Escape')menuOpen(false); });

// Three offline-refined views. Don't keep decoding the header once it leaves the screen.
const backdrop=$('#backdrop'),tourBtns=$$('[data-tour]'),motion=$('#motion');
let current=0, playing=!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData;
let inView=true;
function tourPlay(){
  if(playing && inView && !document.hidden){
    backdrop.play().catch(err=>{if(err.name!=='AbortError'){playing=false;tourPlay();}});
  } else backdrop.pause();
  icon(motion,playing?'pause':'play',playing?'Pause background':'Play background');
}
function selectTour(index){
  current=index;
  const file='assets/media/'+['hall','cloister','arch'][current];
  tourBtns.forEach((button,i)=>pressed(button,i===index));
  $('#place').textContent=tourBtns[index].getAttribute('aria-label');
  backdrop.poster=file+'.jpg';
  backdrop.src=file+'.mp4';
  backdrop.muted=true;
  backdrop.playbackRate=.82;
  tourPlay();
}
tourBtns.forEach((b,i)=>b.onclick=()=>selectTour(i));
backdrop.ontimeupdate=()=>tourBtns[current].style.setProperty('--progress',playing ? Math.max(.08,backdrop.currentTime/backdrop.duration || 0) : 1);
backdrop.onended=()=>selectTour((current+1)%3);
motion.onclick=()=>{playing=!playing;tourPlay();};
new IntersectionObserver(([item])=>{inView=item.isIntersecting;tourPlay();}).observe($('.hero'));
document.addEventListener('visibilitychange',tourPlay);
selectTour(0);

// Pixel bounds match the shared evaluation area. Scores use the full validity mask, not the display crop.
const scenes=[
  ["CC03", "Oxford Spires", "CC03", "19.28", "27.69", [0, 0, 504, 377], "Great Hall with long tables and stained glass"],
  ["CC05", "Oxford Spires", "CC05", "22.23", "30.57", [57, 0, 447, 325], "Stone courtyard and arched walkways"],
  ["R03", "ORI", "R03", "20.64", "26.89", [63, 0, 441, 315], "Shared kitchen and seating area"],
  ["R05", "ORI", "R05", "24.57", "31.43", [0, 0, 504, 378], "Bicycle by a window"],
  ["R01", "ORI", "R01", "24.95", "30.87", [63, 0, 441, 315], "Corridor with a lit exit sign"],
  ["floor_1", "Hilti 2026", "Floor 1", "20.20", "32.08", [64, 0, 440, 315], "Concrete floor and window frames"]
];
const stage=$('#stage'), panel=$('#panel'),ctx=panel.getContext('2d'),divider=$('#divider');
const sync=$('#paired'),seek=$('#seek'),reference=$('#reference'),expand=$('#expand'),box=$('#lightbox');
const viewer=$('#viewer'),demo=$('#demo');
let selected=0,stillImages,videoMode=false,showRef=false,version=0;
const imageCache=new Map();
const imageURL=(id,file)=>'assets/views/'+id+'/'+file+'.png';
function loadImage(url){
  if(!imageCache.has(url)){
    const img=new Image();
    img.src=url;
    imageCache.set(url,img.decode().then(()=>img).catch(e=>{imageCache.delete(url);throw e;}));
  }
  return imageCache.get(url);
}
function message(value=''){
  $('#message').hidden=!value;
  $('#message').textContent=value;
}
function draw(){
  if(videoMode ? sync.readyState<2 : !stillImages)return;
  const w=panel.width,h=panel.height;
  let [sx,sy,sw,sh]=videoMode?[0,0,448,218]:scenes[selected][5];
  const scale=Math.min(sw/w,sh/h);
  sx+=(sw-w*scale)/2;sy+=(sh-h*scale)/2;
  function layer(n){
    const img=videoMode?sync:stillImages[n];
    const k=videoMode ? 1 : img.width/stillImages[2].width;
    ctx.drawImage(img,sx*k+(videoMode?448*n:0),sy*k,w*scale*k,h*scale*k,0,0,w,h);
  }
  if(showRef)layer(2);
  else {
    layer(1);
    ctx.save();
    ctx.beginPath();ctx.rect(0,0,w*Number(divider.value)/100,h);ctx.clip();
    layer(0);ctx.restore();
  }
  if(!videoMode && (scenes[selected][1]==='Oxford Spires')){
    // Oxford sky is excluded by the same binary mask for both methods and the reference.
    ctx.save();ctx.globalCompositeOperation='multiply';layer(3);
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=.86;layer(4);ctx.restore();
  }
}
function resize(){
  const rect=stage.getBoundingClientRect();
  if(!rect.width || !rect.height)return;
  const ratio=Math.min(devicePixelRatio,2,1920/rect.width);
  panel.width=Math.round(rect.width*ratio);panel.height=Math.round(rect.height*ratio);
  draw();
}
new ResizeObserver(resize).observe(stage);
function move(value){
  divider.value=Math.max(0,Math.min(100,value));
  stage.style.setProperty('--cut',divider.value+'%');
  $('.before').style.visibility=+divider.value<18?'hidden':'visible';
  $('.after').style.visibility=+divider.value>82?'hidden':'visible';
  divider.setAttribute('aria-valuetext',Math.round(divider.value)+'% VIGS-SLAM, '+Math.round(100-divider.value)+'% HyViGS-SLAM');
  draw();
}
divider.oninput=()=>move(+divider.value);
divider.onkeydown=e=>{
  if(e.key.startsWith('Arrow')){
    e.preventDefault();
    move(+divider.value+(['ArrowRight','ArrowUp'].includes(e.key)?1:-1)*(e.shiftKey?10:1));
  }
};
function pointer(e){
  const rect=stage.getBoundingClientRect();
  move((e.clientX-rect.left)*100/rect.width);
}
divider.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();divider.focus({preventScroll:true});divider.setPointerCapture(e.pointerId);pointer(e);
};
divider.onpointermove=e=>{if(divider.hasPointerCapture(e.pointerId))pointer(e);};
divider.ondblclick=()=>move(50);
function toggleRef(state){
  showRef=state;
  pressed(reference,state);
  stage.classList.toggle('reference',state);
  $('.original').hidden=!state;
  reference.querySelector('span').textContent=state?'Compare':'Reference';
  reference.title=state?'Return to comparison':'Show reference image';
  panel.setAttribute('aria-label',state?'Camera reference image':'VIGS-SLAM on the left, HyViGS-SLAM on the right');
  draw();
}
reference.onclick=()=>toggleRef(!showRef);
async function selectScene(index){
  const ticket=++version;
  if(+divider.value<18||+divider.value>82)move(50);
  selected=index;
  stillImages=null;
  const [id,dataset,label,a,b,rect,desc]=scenes[index];
  $$('.scene').forEach((el,i)=>pressed(el,i===index));
  $('#scoreA').textContent=a+' dB';$('#scoreB').textContent=b+' dB';
  $('#description').textContent=dataset+' '+label+' · '+desc+'. Each system uses its estimated pose at the same timestamp. We render both online maps at 3× the original width and height for display. PSNR is measured on shared valid pixels at the original resolution.';
  toggleRef(false);message('Loading view…');
  try {
    const imgs=await Promise.all(['VIGS-SLAM@3x','HyViGS-SLAM@3x','Reference','valid_mask'].map(f=>loadImage(imageURL(id,f))));
    if(ticket!==version)return;
    if(dataset==='Oxford Spires'){
      const mask=document.createElement('canvas');
      mask.width=imgs[3].width;mask.height=imgs[3].height;
      const m=mask.getContext('2d');
      m.fillStyle='white';m.fillRect(0,0,mask.width,mask.height);
      m.globalCompositeOperation='difference';m.drawImage(imgs[3],0,0);
      imgs.push(mask);
      $('#description').textContent+=' Gray areas are excluded from evaluation.';
    }
    stillImages=imgs;message();resize();
  } catch(err){if(ticket===version)message('View unavailable. Select a scene to retry.');}
}
scenes.forEach(([id,dataset,name],index)=>{
  const button=document.createElement('button');
  button.className='scene';
  button.innerHTML='<img alt="" src="'+imageURL(id,'HyViGS-SLAM')+'"><span><small>'+dataset+'</small>'+name+'</span>';
  button.onclick=()=>selectScene(index);
  $('#scenes').append(button);
});
// Some local file servers lack byte-range support. Cache this small stream once on those servers.
let mediaReady;
async function prepareSync(){
  const url=sync.dataset.src;
  if(location.protocol!=='file:'){
    try{
      const head=await fetch(url,{method:'HEAD'});
      if(head.headers.get('accept-ranges')!=='bytes'){
        const response=await fetch(url);
        if(response.ok){sync.src=URL.createObjectURL(await response.blob());return;}
      }
    }catch{ /* The media element can fall back to native loading. */ }
  }
  sync.src=url;
}
async function mode(useVideo){
  if(videoMode===useVideo)return;
  videoMode=useVideo;version++;
  pressed($('#stills'),!useVideo);pressed($('#videoMode'),useVideo);
  $('#scenes').hidden=useVideo;$('#scrub').hidden=!useVideo;
  $('#scoreA').hidden=useVideo;$('#scoreB').hidden=useVideo;
  viewer.classList.toggle('video',useVideo);
  toggleRef(false);
  if(!useVideo){sync.pause();selectScene(selected);return;}
  demo.pause();
  $('#description').textContent='ORI R05 · 2,804 synchronized frames at 30 fps. Both online renders and the reference share the same center crop. Drag the divider during playback or pause to inspect a frame.';
  if(sync.readyState<2)message('Loading video…');
  mediaReady ??= prepareSync();
  await mediaReady;
  if(!videoMode)return;
  sync.play().catch(()=>{if(videoMode)message(sync.error?'Video unavailable.':'');});
  resize();
}
$('#videoMode').onclick=()=>mode(true);
$('#stills').onclick=()=>mode(false);
function fmt(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');}
let animationId;
function tick(){
  if(!videoMode)return;
  draw();
  if(sync.paused)return;
  if(sync.requestVideoFrameCallback)animationId=sync.requestVideoFrameCallback(tick);
  else animationId=requestAnimationFrame(tick);
}
sync.onplaying=()=>{if(sync.cancelVideoFrameCallback)sync.cancelVideoFrameCallback(animationId||0);else cancelAnimationFrame(animationId);message();tick();icon($('#playSync'),'pause','Pause comparison');};
sync.onpause=()=>icon($('#playSync'),'play','Play comparison');
sync.onloadeddata=()=>{if(videoMode){message();draw();}};
sync.onseeked=draw;
sync.ontimeupdate=()=>{
  seek.value=sync.currentTime;
  $('#clock').textContent=fmt(sync.currentTime)+' / 1:33';
};
sync.onerror=()=>{if(videoMode)message('Video unavailable. Try the image comparison.');};
$('#playSync').onclick=()=>{if(sync.paused){demo.pause();sync.play();}else sync.pause();};
seek.oninput=()=>{sync.currentTime=Number(seek.value);};
expand.onclick=()=>{
  if(box.open){box.close();return;}
  box.append(viewer);box.showModal();icon(expand,'close','Close expanded view');
  expand.focus({preventScroll:true});resize();
};
box.onclose=()=>{
  box.before(viewer);icon(expand,'expand','Expand comparison');resize();
  expand.focus({preventScroll:true});
};
box.onclick=e=>{if(e.target===box)box.close();};
move(50);selectScene(0);

const captions={
  flight:'Oxford Spires · A flight through the offline-refined Great Hall, Cloister and Courtyard Arch maps on CC02 and BL02.',
  render:'ORI R05 · The camera view and three online renderings at matched timestamps, with detail crops of the entrance and desk.',
  pose:'ORI and Hilti 2026 · Four trajectories after rigid alignment. Rings mark peak differences in 3D position error relative to HyViGS-SLAM.'
};
function chapter(name){
  if(demo.dataset.name!==name){
    demo.dataset.name=name;demo.poster='assets/media/'+name+'.jpg';
    demo.src='assets/media/'+name+'.mp4';
    demo.querySelector('track').src='assets/media/'+name+'.vtt';
    $('#demoCaption').textContent=captions[name];
    demo.setAttribute('aria-label',captions[name]);
    $$('[data-clip]').forEach(b=>pressed(b,b.dataset.clip===name));
  }
  sync.pause();demo.play().catch(()=>{});
}
demo.onplay=()=>sync.pause();
$('#watch').onclick=()=>chapter('flight');
$$('[data-clip]').forEach(b=>b.onclick=()=>chapter(b.dataset.clip));
$('#copy').onclick=async()=>{
  const text=$('#bib').textContent,label=$('#copy span');
  try{await navigator.clipboard.writeText(text);label.textContent='Copied';}
  catch{
    const selection=getSelection();
    selection.selectAllChildren($('#bib'));
    if(document.execCommand('copy')){label.textContent='Copied';selection.removeAllRanges();}
    else label.textContent='Select & copy';
  }
  setTimeout(()=>label.textContent='Copy',2000);
};
