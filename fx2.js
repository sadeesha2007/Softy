// pour, drop, hero tilt, floating treats and the tap game
(()=>{const still=matchMedia('(prefers-reduced-motion:reduce)').matches, $id=i=>document.getElementById(i);
if(window.G&&!still){const base=draw;let prev=JSON.parse(JSON.stringify(S)),run=0;
 draw=()=>{base();const pour=['flavour','style','vessel'].some(k=>prev[k]!=S[k]),sauce=pour||prev.sauce!=S.sauce,fresh=S.topping.filter(k=>!prev.topping.includes(k));prev=JSON.parse(JSON.stringify(S));
  const me=++run,t0=performance.now(),parts=G.children.slice(),drops=parts.filter(o=>fresh.includes(o.userData.k)).map((o,i)=>({o,y:o.position.y,d:(i%40)*18}));
  const reveal=(o,p,top)=>{const n=o.geometry.index.count,c=Math.floor(n*p/6)*6;o.geometry.setDrawRange(top?n-c:0,c)};
  (function step(){if(me!=run)return;const t=performance.now()-t0,p=Math.min(1,t/1100);
   parts.forEach(o=>{if(pour&&o.name=='rope')reveal(o,p);if(pour&&o.name=='core')o.visible=p>.85;if(sauce&&(o.name=='sauce'||o.name=='drip'))reveal(o,Math.max(0,Math.min(1,(t-(pour?900:0))/900)),o.name=='sauce')});
   drops.forEach(q=>{const k=Math.max(0,Math.min(1,(t-q.d)/600));q.o.visible=k>0;q.o.position.y=q.y+3*(1-k*k)+(k<1?0:Math.max(0,.12*Math.sin((t-q.d-600)/60))*Math.max(0,1-(t-q.d-600)/400))});
   if(t<2200)requestAnimationFrame(step)})()};
 // replay the pour the first time the builder scrolls into view
 const io=new IntersectionObserver(e=>{if(e[0].isIntersecting){io.disconnect();prev={topping:[]};draw()}},{threshold:.4});io.observe($id('stage'))}
const h=document.querySelector('h1');if(h){h.setAttribute('aria-label',h.textContent);h.innerHTML=h.textContent.split(' ').map((w,i)=>`<span aria-hidden="true" style="animation-delay:${i*.12}s">${w}</span>`).join(' ')}
const art=document.querySelector('.art');if(art&&!still)addEventListener('pointermove',e=>art.style.transform=`perspective(700px) rotateY(${(e.clientX/innerWidth-.5)*16}deg) rotateX(${(.5-e.clientY/innerHeight)*10}deg)`,{passive:true});
const TREATS=['🍦','🍨','🍓','🍒','🥭','🍫'],any=()=>TREATS[Math.random()*TREATS.length|0];
if(!still)setInterval(()=>{if(document.hidden)return;const s=document.createElement('i');s.className='float';s.textContent=any();s.style.left=Math.random()*92+'vw';document.body.append(s);
 s.animate([{transform:'none',opacity:.7},{transform:`translateY(-105vh) rotate(${Math.random()*360-180}deg)`,opacity:0}],7000).onfinish=()=>s.remove()},1800);
const play=$id('play'),arena=$id('arena');if(play)play.onclick=()=>{let score=0,left=20000;$id('score').textContent=0;play.hidden=true;
 const t=setInterval(()=>{left-=550;if(left<0){clearInterval(t);play.textContent=`You caught ${score}! Play again`;play.hidden=false;return}
  const b=document.createElement('button');b.className='drop';b.textContent=any();b.setAttribute('aria-label','Catch');b.style.left=Math.random()*(arena.clientWidth-64)+'px';arena.append(b);
  const fall=b.animate([{transform:'none'},{transform:`translateY(440px) rotate(200deg)`}],2400);fall.onfinish=()=>b.remove();
  b.onpointerdown=()=>{$id('score').textContent=++score;b.onpointerdown=null;b.textContent='💥';fall.pause();setTimeout(()=>b.remove(),200)}},550)};
})();
