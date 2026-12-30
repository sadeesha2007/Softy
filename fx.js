const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,COLS=['#ff5d8f','#fff3d6','#5a2a1a','#7fd6b0','#8fd8f2','#f9a21b'];
function party(x,y,n=14){if(calm)return;for(let i=0;i<n;i++){const s=document.createElement('i');s.className='bit';s.style.cssText=`left:${x}px;top:${y}px;background:${COLS[i%6]}`;document.body.append(s);
 const a=Math.random()*7,d=40+Math.random()*n*2.5;s.animate([{transform:'none'},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+90}px) rotate(${Math.random()*720}deg)`,opacity:0}],{duration:900,easing:'cubic-bezier(.2,.7,.4,1)'}).onfinish=()=>s.remove()}}
addEventListener('click',e=>{if(e.target.closest('button,.btn,.card'))party(e.clientX,e.clientY)});
const rain=document.querySelector('.rain');if(rain&&!calm)for(let i=0;i<34;i++){const s=document.createElement('i');s.style.cssText=`left:${Math.random()*100}%;background:${COLS[i%5]};animation-delay:-${Math.random()*9}s;animation-duration:${6+Math.random()*6}s`;rain.append(s)}
const cards=document.getElementById('cards');if(cards){cards.innerHTML=Object.entries(MENU.flavour).map(([k,f])=>`<button class="card" data-f="${k}" style="--c:${f.c}"><span></span><b>${f.n}</b><small>LKR ${f.p}</small></button>`).join('');
 cards.onclick=e=>{const b=e.target.closest('.card');if(b){set({...S,flavour:b.dataset.f});document.getElementById('builder').scrollIntoView()}};
 const w=Object.values(MENU.flavour).map(f=>f.n).join(' ● ')+' ● ';document.getElementById('tape').textContent=w+w;document.getElementById('tape2').textContent=w+w}
if(!calm){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.animate([{opacity:0,transform:'translateY(40px) scale(.96)'},{opacity:1,transform:'none'}],{duration:600,easing:'cubic-bezier(.3,1.5,.5,1)'});io.unobserve(e.target)}}),{threshold:.08});document.querySelectorAll('h2,#wheel,.picks a').forEach(n=>io.observe(n))}

addEventListener('scroll',()=>{document.getElementById('pg').style.transform=`scaleX(${scrollY/(document.body.scrollHeight-innerHeight)||0})`},{passive:true});
if(cards){const q=id=>document.getElementById(id),cv=q('stage').querySelector('canvas'),keep=S,base={vessel:'cone',style:'swirl',flavour:'mango',sauce:'none',topping:[]};
 const shots=[{...base,flavour:'vanilla'},base,{...base,sauce:'choc'},{...base,sauce:'choc',topping:['sprinkles','wafer','cherry']}].map(s=>{S=s;draw();return cv.toDataURL()});
 S={...base,vessel:'choco',style:'two',flavour:'strawberry',sauce:'caramel',topping:['oreo','cherry']};draw();q('layer').src=shots[0];S=keep;draw();
 const li=[...q('steps').children];let at=-1;const show=i=>{if(i==at)return;at=i;li.forEach((l,j)=>l.classList.toggle('on',j==i));q('layer').src=shots[i];if(!calm)q('layer').animate([{transform:'translateY(-30px) scale(1.06)',opacity:.3},{transform:'none',opacity:1}],450)};
 li.forEach((l,i)=>l.onclick=()=>show(i));show(0);let n=0;if(!calm)setInterval(()=>show(n=(at+1)%4),2200);
 const d=q('drawer');q('cart').onclick=()=>d.classList.toggle('open');q('close').onclick=()=>d.classList.remove('open');
 q('order').addEventListener('click',()=>{q('count').textContent=orders.length;d.classList.add('open')});
 setTimeout(()=>q('splash').remove(),calm?0:1500)}
