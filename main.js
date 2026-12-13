import * as THREE from 'three';

const root = document.querySelector('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb5c8);
scene.fog = new THREE.Fog(0x9bb5c8, 100, 330);

const camera = new THREE.PerspectiveCamera(58, innerWidth / innerHeight, 0.1, 600);
camera.position.set(18, 16, 24);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
root.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcecff, 0x52606b, 2.0));
const sun = new THREE.DirectionalLight(0xfff1d7, 2.5);
sun.position.set(-45, 70, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -90; sun.shadow.camera.right = 90;
sun.shadow.camera.top = 90; sun.shadow.camera.bottom = -90;
scene.add(sun);

const mat = (color, roughness=0.82, metalness=0) => new THREE.MeshStandardMaterial({color, roughness, metalness});
const concrete = mat(0x555d63), paintWhite = mat(0xe8e8dc), yellow = mat(0xf2c230), glass = mat(0x284b60, 0.25, 0.25);
const dark = mat(0x20272b), rubber = mat(0x151719), planeWhite = mat(0xe6e9ec, 0.48), airlineBlue = mat(0x174d79, 0.55);

function box(parent, x,y,z, sx,sy,sz, material, cast=true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz), material);
  m.position.set(x,y,z); m.castShadow=cast; m.receiveShadow=true; parent.add(m); return m;
}
function cylinder(parent,x,y,z,rTop,rBottom,h,material,rotZ=0) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBottom,h,24),material);
  m.position.set(x,y,z); m.rotation.z=rotZ; m.castShadow=true; m.receiveShadow=true; parent.add(m); return m;
}
function groundMark(x,z,sx,sz,color=0xe8e4c9) {
  return box(scene,x,0.012,z,sx,0.025,sz,mat(color),false);
}

// Apron and taxiway
box(scene,0,-0.55,0,240,1,240,concrete,false);
box(scene,0,-0.48,78,240,0.08,34,mat(0x343a3e),false);
for(let x=-105;x<=105;x+=12) groundMark(x,78,7,0.28,0xf2e9c6);
for(let z=-92;z<60;z+=14) groundMark(-72,z,0.22,10,yellow.color);
for(let z=-92;z<60;z+=14) groundMark(72,z,0.22,10,yellow.color);
groundMark(0,18,112,0.25);
groundMark(0,-28,112,0.25);
for(let x=-48;x<=48;x+=24){
  groundMark(x,-4,0.22,32,0xf0d34a);
  groundMark(x,38,0.22,26,0xf0d34a);
}
// Terminal facade
box(scene,0,7,-88,116,14,20,mat(0x737f88));
box(scene,0,7,-77.8,108,9,0.45,glass);
box(scene,0,14.3,-88,120,1.2,22,mat(0x39434a));
for(let x=-48;x<=48;x+=12) box(scene,x,7,-77.45,0.22,9.4,0.22,mat(0xb8c6ce),false);

// Gate poles and apron lights
for(const x of [-50,-25,0,25,50]){
  cylinder(scene,x,5,-61,0.16,0.22,10,dark);
  box(scene,x,10.2,-61,1.8,0.25,0.55,mat(0xfff1bf));
}

// Detailed stylized passenger aircraft, oriented nose toward +Z
function makeAircraft(position) {
  const g = new THREE.Group(); g.position.copy(position); scene.add(g);
  // fuselage along Z
  cylinder(g,0,4,0,1.65,1.65,23,planeWhite,Math.PI/2);
  // nose cone and tail cap
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.62,4.8,32),planeWhite);
  nose.rotation.x=Math.PI/2; nose.position.set(0,4,13.5); nose.castShadow=true; g.add(nose);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(1.55,3.2,32),planeWhite);
  tail.rotation.x=-Math.PI/2; tail.position.set(0,4,-13); tail.castShadow=true; g.add(tail);
  // wings
  const wing=box(g,0,3.75,-0.3,35,0.42,5.4,planeWhite);
  wing.rotation.y=0.02;
  box(g,0,4.95,-10.2,0.45,7.2,3.2,airlineBlue);
  box(g,0,7.2,-10.2,0.35,0.4,3.2,planeWhite);
  // blue lower stripe
  box(g,0,3.05,0,3.2,0.35,19,airlineBlue);
  // engines and landing gear
  for(const side of [-1,1]){
    cylinder(g,side*7.5,2.65,-1,1.05,1.05,3.5,dark,Math.PI/2);
    cylinder(g,side*7.5,2.65,-1,0.86,0.86,3.55,mat(0x9da7ae,0.4,0.6),Math.PI/2);
    box(g,side*4.7,2.6,0,0.18,2.2,0.18,dark);
    for(let i=0;i<2;i++){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.28,20),rubber);
      wheel.rotation.z=Math.PI/2; wheel.position.set(side*4.7,1.1,0.7+i*0.7); wheel.castShadow=true; g.add(wheel);
    }
  }
  // cockpit windows
  box(g,0,4.85,15.15,1.9,0.62,0.2,glass);
  // cabin windows rows
  for(let z=-8;z<=10;z+=2){
    for(const side of [-1,1]){
      const w=box(g,side*1.64,4.55,z,0.08,0.42,0.65,glass,false);
    }
  }
  return g;
}
const aircraft=makeAircraft(new THREE.Vector3(24,0,-30));

// Ground service vehicle builder
function makeVehicle(name, color, position, size=[2.5,1.6,4.2]) {
  const g=new THREE.Group(); g.position.copy(position); scene.add(g); g.userData.vehicleName=name;
  box(g,0,1.05,0,size[0],1.0,size[2],mat(color));
  box(g,0,1.9,-0.55,size[0]*0.83,0.9,size[2]*0.43,glass);
  box(g,0,2.38,-0.55,size[0]*0.85,0.12,size[2]*0.45,mat(color));
  for(const x of [-size[0]*0.42,size[0]*0.42]){
    for(const z of [-size[2]*0.32,size[2]*0.32]){
      const wheel=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.28,18),rubber);
      wheel.rotation.z=Math.PI/2; wheel.position.set(x,0.48,z); wheel.castShadow=true; g.add(wheel);
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.18,0.3,16),mat(0x92999d,0.4,0.6));
      hub.rotation.z=Math.PI/2; hub.position.set(x*1.01,0.48,z); g.add(hub);
    }
  }
  return g;
}
const tractor=makeVehicle('Baggage Tractor',0xf0b51e,new THREE.Vector3(-22,0,20),[2.4,1.5,3.8]);
// baggage carts behind tractor
for(let i=0;i<3;i++){
  const cart=makeVehicle('Baggage Cart',0x87939b,new THREE.Vector3(-22,0,26+i*4.5),[2.2,1.0,3.4]);
  cart.children.forEach(c=>{ if(c.geometry?.type==='BoxGeometry') c.material=mat(0x8b969e); });
}
const tug=makeVehicle('Pushback Tug',0xe8b526,new THREE.Vector3(11,0,0),[3.2,1.8,4.5]);
const fuel=makeVehicle('Fuel Truck',0xe7e7e2,new THREE.Vector3(-43,0,2),[2.8,2.1,6.2]);
cylinder(fuel,0,2.2,-0.1,1.15,1.15,4.8,mat(0xd9dfe2,0.35,0.35),Math.PI/2);
const catering=makeVehicle('Catering Truck',0xf1f1eb,new THREE.Vector3(43,0,3),[2.8,2.1,5.5]);
box(catering,0,3.3,-0.2,2.5,1.1,2.6,mat(0xdce1e3));

// Simple apron props / baggage stacks
for(let i=0;i<5;i++){
  box(scene,-57+i*2.3,0.65,18,1.8,1.3,1.6,mat(i%2?0x596f7c:0x9babb3));
}
// distant hangars
for(const x of [-100,100]){
  box(scene,x,7,-48,25,14,26,mat(0x69757c));
  const roof=box(scene,x,14.3,-48,27,0.8,28,mat(0x48545c));
}

// Player controls and camera
const player=tractor;
let velocity=0, steering=0, activeVehicle='Baggage Tractor';
const keys={};
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true; if(e.key.toLowerCase()==='e') interact();});
addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const touch={forward:false,back:false,left:false,right:false,brake:false};
function bindHold(id,key){
  const el=document.getElementById(id);
  const on=e=>{e.preventDefault();touch[key]=true;};
  const off=e=>{e.preventDefault();touch[key]=false;};
  el.addEventListener('pointerdown',on);
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>el.addEventListener(ev,off));
}
[['up','forward'],['down','back'],['left','left'],['right','right'],['brake','brake']].forEach(v=>bindHold(...v));

const hud=document.querySelector('#status');
const mission=document.querySelector('#mission');
let completed=false;
function interact(){
  const d=player.position.distanceTo(aircraft.position);
  if(d<22){completed=true;mission.textContent='MISI SELESAI — Kendaraan tiba di area pelayanan pesawat!';}
  else mission.textContent='Dekati pesawat di apron, lalu tekan INTERAKSI.';
}
document.querySelector('#interact').addEventListener('click',interact);
document.querySelector('#reset').addEventListener('click',()=>{
  player.position.set(-22,0,20); player.rotation.set(0,0,0); velocity=0;
  completed=false; mission.textContent='MISI: Dekati area pelayanan pesawat.';
});

let dragging=false,lastX=0,lastY=0,yaw=0.55,pitch=0.42;
renderer.domElement.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;});
addEventListener('pointerup',()=>dragging=false);
addEventListener('pointermove',e=>{
  if(!dragging)return;
  yaw-=(e.clientX-lastX)*0.005;
  pitch=Math.max(0.12,Math.min(1.0,pitch+(e.clientY-lastY)*0.003));
  lastX=e.clientX;lastY=e.clientY;
});
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),0.04);
  const f=keys.w||keys.arrowup||touch.forward;
  const b=keys.s||keys.arrowdown||touch.back;
  const l=keys.a||keys.arrowleft||touch.left;
  const r=keys.d||keys.arrowright||touch.right;
  const brake=keys[' ']||touch.brake;
  if(f) velocity=Math.min(velocity+8*dt,11);
  else if(b) velocity=Math.max(velocity-8*dt,-4);
  else velocity*=Math.pow(0.94,dt*60);
  if(brake) velocity*=Math.pow(0.78,dt*60);
  if(Math.abs(velocity)>0.08) player.rotation.y+=(Number(r)-Number(l))*1.35*dt*Math.sign(velocity);
  const forward=new THREE.Vector3(0,0,1).applyQuaternion(player.quaternion);
  player.position.addScaledVector(forward,velocity*dt);
  player.position.x=THREE.MathUtils.clamp(player.position.x,-108,108);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-70,105);

  const camDistance=17;
  const offset=new THREE.Vector3(Math.sin(yaw)*camDistance,7+pitch*7,Math.cos(yaw)*camDistance);
  const desired=player.position.clone().add(offset);
  camera.position.lerp(desired,0.09);
  camera.lookAt(player.position.x,player.position.y+1.5,player.position.z);
  hud.textContent=`${activeVehicle}  |  ${Math.round(Math.abs(velocity)*3.6)} km/j`;
  renderer.render(scene,camera);
}
const clock=new THREE.Clock();
animate();

addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
