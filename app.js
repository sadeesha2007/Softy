const $=id=>document.getElementById(id), start=()=>({vessel:'cone',flavour:'vanilla',sauce:'none',topping:[]});
let S=start(), past=[], orders=[], seq=100, draw;
const price=()=>MENU.vessel[S.vessel].p+MENU.flavour[S.flavour].p+MENU.sauce[S.sauce].p+S.topping.reduce((a,k)=>a+MENU.topping[k].p,0);
const set=next=>{past.push(JSON.stringify(S));S=next;render()};
// seeded random keeps toppings still between redraws
const rnd=i=>{const x=Math.sin(i*91.7)*43758.5;return x-Math.floor(x)};

function init3D(){
 const T=THREE, r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(360,390,false);$('stage').append(r.domElement);
 const scene=new T.Scene(), cam=new T.PerspectiveCamera(36,360/390,.1,50);cam.position.set(0,1.5,7);cam.lookAt(0,.25,0);
 scene.add(new T.HemisphereLight(0xffffff,0x96705c,.75));const sun=new T.DirectionalLight(0xffffff,.55);sun.position.set(3,4,4);scene.add(sun);
 const g=new T.Group();scene.add(g);
 const mat=(c,shine=25)=>new T.MeshPhongMaterial({color:c,shininess:shine,specular:0x333333,side:T.DoubleSide});
 // point on the ridged soft-serve coil: t = height 0..1, a = angle around the tube
 function P(t,a,s=1){const th=t*Math.PI*8,R=.78*Math.pow(1-t,.9),w=(.37*(1-t*.88)+.005)*(1+.11*Math.cos(7*a+th))*s,o=R+w*Math.cos(a);
  return new T.Vector3(o*Math.cos(th),.15+t*1.85+w*Math.sin(a),o*Math.sin(th))}
 function surf(f,U,V){const p=[],ix=[];for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){const v=f(i/U,j/V);p.push(v.x,v.y,v.z)}
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j,b=a+V+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();return q}
 const add=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);g.add(o);return o};
 function waffle(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle='#d99a4e';x.fillRect(0,0,256,256);x.strokeStyle='#a86a28';x.lineWidth=5;
  for(let i=-256;i<512;i+=32){x.beginPath();x.moveTo(i,0);x.lineTo(i+256,256);x.moveTo(i,256);x.lineTo(i+256,0);x.stroke()}return new T.CanvasTexture(c)}
 const tex=waffle();
 draw=()=>{g.children.slice().forEach(o=>{g.remove(o);o.geometry.dispose();o.material.dispose()});
  if(S.vessel=='cone'){add(new T.CylinderGeometry(1.08,.05,2.3,40,1,true),new T.MeshPhongMaterial({map:tex,side:T.DoubleSide}),0,-1.05);add(new T.TorusGeometry(1.08,.06,8,40),mat('#c4853c'),0,.1).rotation.x=Math.PI/2}
  else{add(new T.CylinderGeometry(1.25,.9,1.3,40),mat(MENU.vessel.cup.c),0,-.55);add(new T.TorusGeometry(1.25,.07,8,40),mat('#fff'),0,.1).rotation.x=Math.PI/2}
  const fm=mat(MENU.flavour[S.flavour].c,45);
  add(surf((u,v)=>P(u,v*Math.PI*2),220,42),fm);add(new T.ConeGeometry(.8,1.7,32),fm,0,.95);
  if(S.sauce!='none')add(surf((u,v)=>{const t=.4+u*.6,low=-.15-.75*Math.pow(Math.abs(Math.sin(t*43)),8);return P(t,low+v*(2.5-low),1.05)},160,16),mat(MENU.sauce[S.sauce].c,110));
  S.topping.forEach((k,n)=>{const c=MENU.topping[k].c;
   if(k=='cherry'){add(new T.SphereGeometry(.17,20,16),mat(c,120),0,2.1);add(new T.CylinderGeometry(.012,.012,.3,6),mat('#3f6b2a'),.06,2.34).rotation.z=-.4;return}
   const geo={sprinkles:()=>new T.CylinderGeometry(.022,.022,.13,6),chips:()=>new T.ConeGeometry(.07,.09,8),cashew:()=>new T.DodecahedronGeometry(.065),berries:()=>new T.SphereGeometry(.1,10,8),mallow:()=>new T.CylinderGeometry(.075,.075,.1,12)}[k];
   const count=k=='sprinkles'?70:k=='berries'||k=='mallow'?14:30;
   for(let i=0;i<count;i++){const s=i+n*101,o=add(geo(),mat(k=='sprinkles'?['#ff3f7f','#2fbf8f','#ffc93c','#4a8fe7'][i%4]:c),0,0,0);
    o.position.copy(P(.03+.85*(i+rnd(s))/count,.5+rnd(s+1)*1.6,1.09));o.rotation.set(rnd(s+2)*6,rnd(s+3)*6,rnd(s+4)*6);if(k=='berries')o.scale.y=.7}});
  r.render(scene,cam)};
 let x=null;const st=$('stage');st.onpointerdown=e=>{x=e.clientX;st.setPointerCapture(e.pointerId)};st.onpointerup=st.onpointercancel=()=>x=null;
 st.onpointermove=e=>{if(x===null)return;g.rotation.y+=(e.clientX-x)*.012;x=e.clientX;r.render(scene,cam)};
}
// 2D drawing: used if 3D fails
function draw2D(c){const x=c.getContext('2d');x.clearRect(0,0,360,390);const f=(col,pts)=>{x.fillStyle=col;x.beginPath();pts.forEach(p=>x.lineTo(...p));x.fill()};
 S.vessel=='cone'?f(MENU.vessel.cone.c,[[110,230],[250,230],[180,380]]):f(MENU.vessel.cup.c,[[90,230],[270,230],[245,340],[115,340]]);
 [[100,215],[78,175],[56,137],[34,102]].forEach(([w,y],i)=>{const e=(col,dy,h)=>{x.fillStyle=col;x.beginPath();x.ellipse(180,y+dy,w,h,0,0,7);x.fill()};e('#0002',5,26);e(MENU.flavour[S.flavour].c,0,26);if(i>1&&S.sauce!='none')e(MENU.sauce[S.sauce].c,-9,13)});
 S.topping.forEach((k,n)=>{for(let i=0;i<(k=='cherry'?1:16);i++){x.fillStyle=MENU.topping[k].c;x.beginPath();x.arc(k=='cherry'?180:115+rnd(i+n*31)*130,k=='cherry'?70:110+rnd(i+n*57)*110,k=='cherry'?16:6,0,7);x.fill()}})}

function render(){
 $('picks').innerHTML=Object.entries(MENU).map(([g,items])=>`<fieldset><legend>${{vessel:'1. Cup or cone',flavour:'2. Flavour',sauce:'3. Sauce',topping:'4. Toppings ('+S.topping.length+' of 4)'}[g]}</legend>${Object.entries(items).map(([k,i])=>{const on=g=='topping'?S.topping.includes(k):S[g]==k;return`<button class="chip" data-g="${g}" data-k="${k}" aria-pressed="${on}" ${g=='topping'&&!on&&S.topping.length>3?'disabled':''}>${i.n}</button>`}).join('')}</fieldset>`).join('');
 $('price').textContent=price();$('undo').disabled=!past.length;draw()}
$('picks').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{g,k}=b.dataset,n={...S};
 if(g=='topping')n.topping=S.topping.includes(k)?S.topping.filter(t=>t!=k):[...S.topping,k].slice(0,4);else if(S[g]==k)return;else n[g]=k;set(n)};
$('undo').onclick=()=>{if(past.length){S=JSON.parse(past.pop());render()}};
$('reset').onclick=()=>set(start());
let turn=0;
$('spin').onclick=()=>{const any=o=>{const k=Object.keys(o);return k[Math.random()*k.length|0]};
 turn+=1440+Math.random()*360;$('wheel').style.transform=`rotate(${turn}deg)`;$('spin').disabled=true;
 setTimeout(()=>{set({vessel:any(MENU.vessel),flavour:any(MENU.flavour),sauce:any(MENU.sauce),topping:Object.keys(MENU.topping).sort(()=>Math.random()-.5).slice(0,1+Math.random()*4|0)});$('spin').disabled=false;$('builder').scrollIntoView()},2300)};
const title=()=>$('name').value.trim()||'My Swirl';
$('share').onclick=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
 x.fillStyle='#ffd3de';x.fillRect(0,0,1080,1350);x.drawImage($('stage').querySelector('canvas'),90,190,900,975);
 x.fillStyle='#43241a';x.textAlign='center';x.font='700 80px Fredoka,sans-serif';x.fillText(title(),540,140,980);
 x.font='40px Fredoka,sans-serif';x.fillText([MENU.flavour[S.flavour].n,...S.topping.map(k=>MENU.topping[k].n)].join(', '),540,1210,1000);
 x.fillText('Swirl Lab, Colombo | LKR '+price(),540,1290);
 const a=document.createElement('a');a.download='swirl-lab-card.png';a.href=c.toDataURL();a.click()};
const STEPS=['New','Preparing','Ready'];
function shop(){$('orders').replaceChildren(...orders.map(o=>{const li=document.createElement('li'),s=document.createElement('span');s.textContent=`${o.code}: ${o.name}, LKR ${o.total}. ${o.detail}`;li.append(s);
 STEPS.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.className='chip';b.setAttribute('aria-pressed',o.step==i);b.onclick=()=>{o.step=i;shop()};li.append(b)});return li}))}
$('order').onclick=()=>{const o={code:'SL-'+ ++seq,name:title(),total:price(),step:0,detail:[MENU.vessel[S.vessel].n,MENU.flavour[S.flavour].n,'sauce: '+MENU.sauce[S.sauce].n,...S.topping.map(k=>MENU.topping[k].n)].join(', ')};
 orders.unshift(o);$('code').textContent='Your pickup code is '+o.code;shop()};
try{if(!window.THREE)throw 0;init3D()}catch(e){const c=document.createElement('canvas');c.width=360;c.height=390;$('stage').replaceChildren(c);draw=()=>draw2D(c)}
render();
