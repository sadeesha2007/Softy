const $=id=>document.getElementById(id), start=()=>({vessel:'cone',style:'swirl',flavour:'vanilla',sauce:'none',topping:[]});
let S=start(), past=[], orders=[], seq=100, draw;
const price=()=>MENU.vessel[S.vessel].p+MENU.style[S.style].p+MENU.flavour[S.flavour].p+MENU.sauce[S.sauce].p+S.topping.reduce((a,k)=>a+MENU.topping[k].p,0);
const set=next=>{past.push(JSON.stringify(S));S=next;render()};
// seeded random keeps toppings still between redraws
const rnd=i=>{const x=Math.sin(i*91.7)*43758.5;return x-Math.floor(x)};

function init3D(){
 const T=THREE, W=480, H=560, r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 const lite=(navigator.deviceMemory||8)<=3;r.setPixelRatio(lite?1.5:Math.min(2.5,Math.max(2,devicePixelRatio)));r.setSize(W,H,false);
 r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;
 $('stage').append(r.domElement);
 const scene=new T.Scene(), cam=new T.PerspectiveCamera(32,W/H,.1,50);cam.position.set(0,2.3,9.4);cam.lookAt(0,.08,0);
 scene.add(new T.HemisphereLight(0xfff4e8,0x8a6a5a,.65));
 const sun=new T.DirectionalLight(0xfff0dc,1.05);sun.position.set(-3,5,4);sun.castShadow=true;sun.shadow.mapSize.set(lite?1024:2048,lite?1024:2048);sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;scene.add(sun);
 const rim=new T.DirectionalLight(0xffd6e4,.45);rim.position.set(4,2,-3);scene.add(rim);
 const g=new T.Group();scene.add(g);window.G=g;let cur=null;
 const col=c=>new T.Color(c).convertSRGBToLinear();
 const env=new T.Scene();env.background=new T.Color(0x8a6f60);
 [[0,6,2,0xffffff],[-6,1,3,0xfff0d0],[6,2,-2,0xffc0d4]].forEach(([x,y,z,c])=>{const m=new T.Mesh(new T.SphereGeometry(2,16,12),new T.MeshBasicMaterial({color:c}));m.position.set(x,y,z);env.add(m)});
 scene.environment=new T.PMREMGenerator(r).fromScene(env,.04).texture;sun.intensity=.85;
 // flavour colour plus specks, painted per vertex, with a soft creamy unevenness
 function paint(geo,f){const p=geo.attributes.position,a=col(f.c),b=col(f.s||f.c),out=[];
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=rnd(Math.floor(x*24)*7+Math.floor(y*24)*13+Math.floor(z*24)*31),c=f.s&&h>.9?b:a,l=1+.06*Math.sin(x*7+y*5)*Math.sin(z*6-y*4);out.push(c.r*l,c.g*l,c.b*l)}
  geo.setAttribute('color',new T.Float32BufferAttribute(out,3));return geo}
 function ball(rad,seed){const q=new T.SphereGeometry(rad,128,96),p=q.attributes.position,v=new T.Vector3();
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();const n=Math.sin(v.x*9+seed)*Math.sin(v.y*11)*Math.sin(v.z*8+seed)*.05+Math.sin(v.x*23+v.z*19)*Math.sin(v.y*27+seed)*.022,
   foot=Math.exp(-Math.pow((v.y+.42)*7,2))*(.17+.07*Math.sin(Math.atan2(v.z,v.x)*13+seed)),d=rad*(1+n+foot);
   v.multiplyScalar(d);if(v.y<-.55*rad)v.y=-.55*rad+(v.y+.55*rad)*.3;p.setXYZ(i,v.x,v.y,v.z)}
  q.computeVertexNormals();return q}
 const mat=(c,rough=.5,o={})=>new T.MeshStandardMaterial({color:col(c),roughness:rough,side:T.DoubleSide,...o});
 const gloss=(c)=>new T.MeshPhysicalMaterial({color:col(c),roughness:.18,clearcoat:1,clearcoatRoughness:.1,side:T.DoubleSide});
 // soft-serve rope: star-nozzle ridges coiled and tapering to a curled tip
 function P(t,a,s=1){const th=t*Math.PI*7.4, end=Math.pow(Math.min(1,(1-t)*5),.75);
  const R=.7*Math.pow(1-t,.85), ridge=.84+.26*Math.pow(Math.abs(Math.cos(4*a+th*.45)),.55);
  const w=(.45*(1-t*.62)*end+.004)*ridge*s, o=R+w*Math.cos(a), curl=Math.pow(t,9)*.22;
  return new T.Vector3(o*Math.cos(th)+curl,.2+t*1.85+w*Math.sin(a)*.82,o*Math.sin(th))}
 function surf(f,U,V){const p=[],ix=[],uv=[];for(let i=0;i<=U;i++)for(let j=0;j<=V;j++){const v=f(i/U,j/V);p.push(v.x,v.y,v.z);uv.push(i/U*12,j/V)}
  for(let i=0;i<U;i++)for(let j=0;j<V;j++){const a=i*(V+1)+j,b=a+V+1;ix.push(a,a+1,b,b,a+1,b+1)}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.setAttribute('uv',new T.Float32BufferAttribute(uv,2));q.computeVertexNormals();return q}
 const add=(geo,m,x=0,y=0,z=0)=>{const o=new T.Mesh(geo,m);o.userData.k=cur;o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=!geo.attributes.color;g.add(o);return o};
 function tex(bump){const c=document.createElement('canvas');c.width=1024;c.height=512;const x=c.getContext('2d');
  x.fillStyle=bump?'#333':'#a9641f';x.fillRect(0,0,1024,512);const s=64;
  for(let i=0;i<=16;i++)for(let j=0;j<=16;j++){const cx=i*s+(j%2)*32,cy=j*32;const gr=x.createRadialGradient(cx,cy,2,cx,cy,30);
   gr.addColorStop(0,bump?'#444':'#c98536');gr.addColorStop(1,bump?'#eee':'#e9b466');x.fillStyle=gr;
   x.beginPath();x.moveTo(cx,cy-27);x.lineTo(cx+27,cy);x.lineTo(cx,cy+27);x.lineTo(cx-27,cy);x.fill()}
  for(let i=0;i<2500;i++){x.fillStyle=`rgba(90,40,5,${rnd(i)*.18})`;x.fillRect(rnd(i+1)*1024,rnd(i+2)*512,3,3)}
  const t=new T.CanvasTexture(c);t.wrapS=T.RepeatWrapping;if(!bump)t.encoding=T.sRGBEncoding;t.anisotropy=4;return t}
 const map=tex(false), bumpMap=tex(true);
 const lathe=(pts,m)=>add(new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),64),m);
 const ring=(rad,tube,y,m)=>{add(new T.TorusGeometry(rad,tube,12,64),m,0,y).rotation.x=Math.PI/2};
 draw=()=>{cur=null;g.children.slice().forEach(o=>{g.remove(o);o.geometry.dispose();o.material.dispose()});
  if(S.vessel!='cup'){const w=()=>new T.MeshStandardMaterial({color:col(S.vessel=='choco'?'#8a5a44':'#ffffff'),map,bumpMap,bumpScale:.05,roughness:.62,side:T.DoubleSide});
   lathe([[.02,-2.5],[.09,-2.4],[.98,.05]],w());lathe([[.93,-.14],[1.04,-.1],[1.09,.2],[1.02,.22]],w());ring(1.05,.035,.21,mat('#c8843a',.6))}
  else{const c=MENU.vessel.cup.c;lathe([[0,-1.35],[.82,-1.35],[1.18,.15]],mat(c,.55));ring(1.19,.055,.16,mat('#fffaf2',.4));lathe([[.93,-.85],[1.05,-.35]],mat('#fffaf2',.6)).scale.set(1.006,1,1.006)}
  if(!window.grain){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<9000;i++){const v=90+rnd(i)*120|0;x.fillStyle=`rgb(${v},${v},${v})`;x.beginPath();x.arc(rnd(i+1)*256,rnd(i+2)*256,1+rnd(i+3)*1.6,0,7);x.fill()}window.grain=new T.CanvasTexture(c);grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.repeat.set(2,2)}
  const f=MENU.flavour[S.flavour], fm=new T.MeshPhysicalMaterial({emissive:col(f.c),emissiveIntensity:.07,vertexColors:true,roughness:.55,clearcoat:.14,clearcoatRoughness:.45,bumpMap:grain,bumpScale:.012,side:T.DoubleSide,envMapIntensity:.6});
  const nb=S.style=='three'?3:S.style=='two'?2:0, balls=[[.55,.93],[1.62,.77],[2.52,.62]].slice(0,nb), last=balls[nb-1];
  g.scale.setScalar(nb==3?.87:1);g.position.y=nb==3?-.2:0;
  if(nb){balls.forEach(([y,rad],i)=>add(paint(ball(rad,i*3),f),fm,0,y));
   if(S.sauce!='none'){const m=gloss(MENU.sauce[S.sauce].c),[y,rad]=last;
    add(surf((u,v)=>{const th=v*Math.PI*2,edge=.85+.2*Math.sin(th*5)+.45*Math.pow(Math.abs(Math.sin(th*3.5)),12),ph=.01+u*edge,R=rad*1.085+.012*Math.sin(u*Math.PI);
     return new T.Vector3(R*Math.sin(ph)*Math.cos(th),y+R*Math.cos(ph),R*Math.sin(ph)*Math.sin(th))},40,160),m)}}
  else{add(paint(surf((u,v)=>P(u,v*Math.PI*2),lite?340:520,lite?96:144),f),fm).name='rope';
  {const q=g.children[g.children.length-1].geometry,c=q.attributes.color,u=q.attributes.uv;for(let i=0;i<c.count;i++){const t=u.getX(i)/12,an=u.getY(i)*Math.PI*2,ridge=Math.pow(Math.abs(Math.cos(4*an+t*Math.PI*7.4*.45)),.55),ao=(.74+.26*ridge)*(1-.22*Math.max(0,-Math.sin(an)));c.setXYZ(i,c.getX(i)*ao,c.getY(i)*ao,c.getZ(i)*ao)}}add(paint(new T.ConeGeometry(.72,1.6,48,24),f),fm,0,.85).name='core';
  if(S.sauce!='none'){const m=()=>gloss(MENU.sauce[S.sauce].c);
   add(surf((u,v)=>{const t=.45+u*.55,low=.35-.65*Math.pow(Math.abs(Math.sin(t*31)),6);return P(t,low+v*(2.3-low),1.035)},220,20),m()).name='sauce';
   for(let i=0;i<7;i++){const t=.45+i*.07,pts=[.5,.1,-.25,-.55].map(a=>P(t,a,1.04));
    add(new T.TubeGeometry(new T.CatmullRomCurve3(pts),14,.035,8),m());const e=pts[3];add(new T.SphereGeometry(.052,12,10),m(),e.x,e.y,e.z).scale.y=1.35}}}
  const spot=(t,a,s)=>{if(!nb)return P(t,a,s);const [y,rad]=last,th=t*47+a*3,ph=.15+t*.95,R=rad*(s+.04);return new T.Vector3(R*Math.sin(ph)*Math.cos(th),y+R*Math.cos(ph),R*Math.sin(ph)*Math.sin(th))};
  // melted collar hugging the cone, with rounded drips
  if(S.vessel!='cup'){const L=[[.4,.34],[1.25,.62],[2.3,.22],[3.5,.48],[4.5,.3],[5.55,.55]];
   add(surf((u,v)=>{const th=u*Math.PI*2;let len=.03+.035*Math.sin(th*5);L.forEach(([p,l])=>{const d=Math.atan2(Math.sin(th-p),Math.cos(th-p));len+=l*Math.exp(-Math.pow(d/.14,4))});
    const y=.34-(.34+len)*v, cone=y>.2?1.09-(y-.2)*1.3:y>.05?1.09:.98-(.05-y)*.363, lip=Math.max(0,Math.min(1,(y+.08)/.2)), R=v==0?.85:cone+.028+.055*Math.sin(Math.PI*Math.min(1,v*1.02))*(1-.25*lip)+(v==1?-.01:0);
    return new T.Vector3(R*Math.cos(th),y,R*Math.sin(th))},260,40),new T.MeshPhysicalMaterial({color:col(f.c),emissive:col(f.c),emissiveIntensity:.07,roughness:.45,clearcoat:.3,side:T.DoubleSide})).name='drip'}
  S.topping.forEach((k,n)=>{cur=k;const c=MENU.topping[k].c;
   if(k=='cherry'){const top=nb?new T.Vector3(.08,last[0]+last[1]*1.04,0):P(1,0);add(new T.SphereGeometry(.2,32,24),gloss(c),top.x-.08,top.y+.1,0).scale.y=.92;
    add(new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(top.x-.08,top.y+.26,0),new T.Vector3(top.x-.05,top.y+.55,0),new T.Vector3(top.x+.22,top.y+.62,0)),16,.014,6),mat('#4c6b22',.6));return}
   if(k=='wafer'){[-.32,.38].forEach(z=>{const y=nb?last[0]+last[1]*.9:1.55;add(new T.CylinderGeometry(.075,.075,1.15,20),mat(c,.6),z,y+.2,-.2).rotation.z=-z*1.1});return}
   const geo={oreo:()=>new T.DodecahedronGeometry(.075),gummy:()=>new T.SphereGeometry(.085,14,10),blueberry:()=>new T.SphereGeometry(.09,16,12),pista:()=>new T.DodecahedronGeometry(.055),coconut:()=>new T.BoxGeometry(.13,.012,.045),sprinkles:()=>new T.CylinderGeometry(.022,.022,.14,8),chips:()=>new T.ConeGeometry(.075,.09,10),cashew:()=>new T.TorusGeometry(.065,.038,8,10,3.6),berries:()=>new T.CylinderGeometry(.11,.11,.05,3,1),mallow:()=>new T.CylinderGeometry(.08,.08,.11,16)}[k];
   const count=k=='sprinkles'?80:['berries','mallow','gummy','blueberry'].includes(k)?15:32;
   for(let i=0;i<count;i++){const s=i+n*101,t=.04+.84*(i+rnd(s))/count,a=.55+rnd(s+1)*1.1;
    const o=add(geo(),(()=>{const cc=k=='sprinkles'||k=='gummy'?['#ff3f7f','#2fbf8f','#ffc93c','#4a8fe7','#ff8a2a'][i%5]:c;return k=='berries'||k=='gummy'||k=='blueberry'?gloss(cc):mat(cc,.45)})(),0,0,0);
    o.position.copy(spot(t,a,S.sauce=='none'?1.05:1.11));o.rotation.set(rnd(s+2)*6,rnd(s+3)*6,rnd(s+4)*6)}});
  r.render(scene,cam)};
 // hero picture is rendered from the same model
 const mine=S;S={vessel:'cone',style:'swirl',flavour:'strawberry',sauce:'choc',topping:['sprinkles','cherry']};draw();$('heroimg').src=r.domElement.toDataURL();S=mine;
 let x=null;const st=r.domElement,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const build=draw;let t0=0;draw=()=>{build();t0=performance.now()};
 if(!calm)(function loop(now){const k=Math.min(1,(now-t0)/600),base=S.style=='three'?.72:1;g.scale.setScalar(base*(1-.18*Math.pow(1-k,2)*Math.cos(k*9)));if(x===null)g.rotation.y+=.004;r.render(scene,cam);requestAnimationFrame(loop)})(0);st.onpointerdown=e=>{x=e.clientX;st.setPointerCapture(e.pointerId)};st.onpointerup=st.onpointercancel=()=>x=null;
 st.onpointermove=e=>{if(x===null)return;g.rotation.y+=(e.clientX-x)*.012;x=e.clientX;r.render(scene,cam)};
}
// 2D drawing: used if 3D fails
function draw2D(c){const x=c.getContext('2d');x.clearRect(0,0,360,390);const f=(col,pts)=>{x.fillStyle=col;x.beginPath();pts.forEach(p=>x.lineTo(...p));x.fill()};
 S.vessel=='cone'?f(MENU.vessel.cone.c,[[110,230],[250,230],[180,380]]):f(MENU.vessel.cup.c,[[90,230],[270,230],[245,340],[115,340]]);
 [[100,215],[78,175],[56,137],[34,102]].forEach(([w,y],i)=>{const e=(col,dy,h)=>{x.fillStyle=col;x.beginPath();x.ellipse(180,y+dy,w,h,0,0,7);x.fill()};e('#0002',5,26);e(MENU.flavour[S.flavour].c,0,26);if(i>1&&S.sauce!='none')e(MENU.sauce[S.sauce].c,-9,13)});
 S.topping.forEach((k,n)=>{for(let i=0;i<(k=='cherry'?1:16);i++){x.fillStyle=MENU.topping[k].c;x.beginPath();x.arc(k=='cherry'?180:115+rnd(i+n*31)*130,k=='cherry'?70:110+rnd(i+n*57)*110,k=='cherry'?16:6,0,7);x.fill()}})}

function render(){
 $('picks').innerHTML=Object.entries(MENU).map(([g,items])=>`<fieldset><legend>${{vessel:'Cup or cone',style:'Swirl or scoops',flavour:'Flavour',sauce:'Sauce',topping:'Toppings ('+S.topping.length+' of 5)'}[g]}</legend>${Object.entries(items).map(([k,i])=>{const on=g=='topping'?S.topping.includes(k):S[g]==k;return`<button class="chip" data-g="${g}" data-k="${k}" aria-pressed="${on}" ${g=='topping'&&!on&&S.topping.length>4?'disabled':''}><i style="background:${i.c}"></i>${i.n}</button>`}).join('')}</fieldset>`).join('');
 $('price').textContent=price();$('undo').disabled=!past.length;draw()}
$('picks').onclick=e=>{const b=e.target.closest('button');if(!b)return;const{g,k}=b.dataset,n={...S};
 if(g=='topping')n.topping=S.topping.includes(k)?S.topping.filter(t=>t!=k):[...S.topping,k].slice(0,5);else if(S[g]==k)return;else n[g]=k;set(n)};
$('undo').onclick=()=>{if(past.length){S=JSON.parse(past.pop());render()}};
$('reset').onclick=()=>set(start());
let turn=0;
$('spin').onclick=()=>{const any=o=>{const k=Object.keys(o);return k[Math.random()*k.length|0]};
 turn+=1440+Math.random()*360;$('wheel').style.transform=`rotate(${turn}deg)`;$('spin').disabled=true;
 setTimeout(()=>{set({vessel:any(MENU.vessel),style:any(MENU.style),flavour:any(MENU.flavour),sauce:any(MENU.sauce),topping:Object.keys(MENU.topping).sort(()=>Math.random()-.5).slice(0,1+Math.random()*4|0)});$('spin').disabled=false;$('builder').scrollIntoView()},2300)};
const title=()=>$('name').value.trim()||'My Softy';
$('share').onclick=()=>{const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d');
 x.fillStyle='#f9a21b';x.fillRect(0,0,1080,1350);x.drawImage($('stage').querySelector('canvas'),90,170,900,900*$('stage').querySelector('canvas').height/$('stage').querySelector('canvas').width);
 x.fillStyle='#43241a';x.textAlign='center';x.font='700 80px Fredoka,sans-serif';x.fillText(title(),540,140,980);
 x.font='40px Fredoka,sans-serif';x.fillText([MENU.flavour[S.flavour].n,...S.topping.map(k=>MENU.topping[k].n)].join(', '),540,1210,1000);
 x.fillText('Softy & Co | LKR '+price(),540,1290);
 const a=document.createElement('a');a.download='softy-card.png';a.href=c.toDataURL();a.click()};
const STEPS=['New','Preparing','Ready'];
function shop(){$('orders').replaceChildren(...orders.map(o=>{const li=document.createElement('li'),s=document.createElement('span');s.textContent=`${o.code}: ${o.name}, LKR ${o.total}. ${o.detail}`;li.append(s);
 STEPS.forEach((t,i)=>{const b=document.createElement('button');b.textContent=t;b.className='chip';b.setAttribute('aria-pressed',o.step==i);b.onclick=()=>{o.step=i;shop()};li.append(b)});return li}))}
$('order').onclick=()=>{const o={code:'SC-'+ ++seq,name:title(),total:price(),step:0,detail:[MENU.vessel[S.vessel].n,MENU.style[S.style].n,MENU.flavour[S.flavour].n,'sauce: '+MENU.sauce[S.sauce].n,...S.topping.map(k=>MENU.topping[k].n)].join(', ')};
 orders.unshift(o);party(innerWidth/2,innerHeight/2,120);$('code').textContent='Your pickup code is '+o.code;shop()};
try{if(!window.THREE)throw 0;init3D()}catch(e){console.error(e);const c=document.createElement('canvas');c.width=360;c.height=390;$('stage').replaceChildren(c);draw=()=>draw2D(c);$('hint').textContent='3D could not start here, so this is a simple drawing.';$('heroimg').remove()}
render();
