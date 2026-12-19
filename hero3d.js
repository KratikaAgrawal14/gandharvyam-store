// 3D hero: floating almonds, cashews and saffron threads. Needs three.js (loaded in index.html).
(function(){
const cv=document.getElementById("hero3d");if(!cv||!window.THREE)return;
let R;try{R=new THREE.WebGLRenderer({canvas:cv,alpha:true,antialias:true})}catch(e){return}
const wrap=cv.parentElement;wrap.classList.add("webgl");
R.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(38,1,.1,100);cam.position.z=10;
scene.add(new THREE.AmbientLight(0xfff1d6,.85));
const key=new THREE.DirectionalLight(0xffe2a8,1.5);key.position.set(4,5,6);scene.add(key);
const rim=new THREE.PointLight(0xd9b76a,1.4,30);rim.position.set(-5,-2,4);scene.add(rim);

// seeded random so the layout is the same every visit
let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;

function almondGeo(){
  const g=new THREE.SphereGeometry(1,40,28),p=g.attributes.position;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=(y+1)/2,k=1-.5*t*t;
    p.setXYZ(i,x*.62*k,y*1.0,z*.42*k);
  }
  g.computeVertexNormals();return g;
}
const AG=almondGeo();
const CG=new THREE.TorusGeometry(.7,.27,18,40,Math.PI*1.3);
const almondMat=new THREE.MeshStandardMaterial({color:0xa8703a,roughness:.55,metalness:.12});
const cashewMat=new THREE.MeshStandardMaterial({color:0xecd9a6,roughness:.5,metalness:.05});
const goldMat=new THREE.MeshStandardMaterial({color:0xd9b76a,roughness:.25,metalness:.9});
const threadMat=new THREE.MeshStandardMaterial({color:0xb3261e,roughness:.4,emissive:0x4a0a08});

const group=new THREE.Group();scene.add(group);
const items=[];
function place(m,sc){
  const a=rnd()*Math.PI*2,r=2.4+rnd()*2.4;
  m.position.set(Math.cos(a)*r,(rnd()-.5)*4.6,(rnd()-.5)*4);
  m.rotation.set(rnd()*6,rnd()*6,rnd()*6);m.scale.setScalar(sc);
  group.add(m);items.push({m,y:m.position.y,sp:.15+rnd()*.35,ph:rnd()*6,bob:.12+rnd()*.2});
}
for(let i=0;i<9;i++)place(new THREE.Mesh(AG,almondMat),.5+rnd()*.35);
for(let i=0;i<6;i++)place(new THREE.Mesh(CG,cashewMat),.55+rnd()*.35);
for(let i=0;i<7;i++){ // saffron threads
  const pts=[];for(let j=0;j<5;j++)pts.push(new THREE.Vector3((j-2)*.35,Math.sin(j*1.3+i)*.25,Math.cos(j*1.1+i)*.2));
  place(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),24,.022,6),threadMat),1.2);
}
for(let i=0;i<10;i++)place(new THREE.Mesh(new THREE.SphereGeometry(.09,16,12),goldMat),1+rnd()); // gold beads

let mx=0,my=0,tx=0,ty=0,prog=0,run=true,w=1,h=1;
function size(){w=wrap.clientWidth||1;h=wrap.clientHeight||1;R.setSize(w,h,false);cam.aspect=w/h;
  cam.position.z=w/h<.9?13:10;cam.updateProjectionMatrix();}
function scroll(){const r=wrap.parentElement.getBoundingClientRect();prog=Math.min(1,Math.max(0,-r.top/Math.max(1,r.height)));}
window.addEventListener("resize",()=>{size();if(!run)draw(0)});
window.addEventListener("scroll",scroll,{passive:true});
window.addEventListener("pointermove",e=>{mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2},{passive:true});
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
new IntersectionObserver(en=>{run=en[0].isIntersecting;if(run&&!reduce)loop()}).observe(wrap);

let last=performance.now(),t=0;
function draw(dt){
  t+=dt;tx+=(mx-tx)*.05;ty+=(my-ty)*.05;
  group.rotation.y=t*.12+tx*.45+prog*2.2;
  group.rotation.x=ty*.15;
  group.position.y=prog*2.2;group.position.x=w/h>.9?1.4:0;
  items.forEach(o=>{o.m.rotation.x+=o.sp*dt;o.m.rotation.y+=o.sp*.7*dt;o.m.position.y=o.y+Math.sin(t*.8+o.ph)*o.bob});
  cam.lookAt(0,0,0);R.render(scene,cam);
}
function loop(now){
  if(!run)return;const n=performance.now();const dt=Math.min(.05,(n-last)/1000);last=n;
  draw(dt);requestAnimationFrame(loop);
}
size();scroll();
if(reduce)draw(0);else{last=performance.now();loop()}
})();
