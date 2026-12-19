(function(){
const P=window.PRODUCTS,C=window.CONFIG,$=s=>document.querySelector(s);
const inr=n=>"₹"+n.toLocaleString("en-IN");
let cart={};try{cart=JSON.parse(localStorage.getItem("gv_cart")||"{}")}catch(e){}
let cat="All";
const EXT=["webp","jpg","png","jpeg"];
window.gvImg=function(el){const i=+el.dataset.i+1,id=el.src.split("/").pop().split(".")[0];
  if(i<EXT.length){el.dataset.i=i;el.src="images/"+id+"."+EXT[i];}
  else el.parentNode.innerHTML=`<div class="pouch"><i>GANDHARVYAM</i><em>${el.dataset.size}</em></div>`;};
const save=()=>{try{localStorage.setItem("gv_cart",JSON.stringify(cart))}catch(e){}};

function filters(){
  const cats=["All",...new Set(P.map(p=>p.cat))];
  $("#filters").innerHTML=cats.map(c=>`<button aria-pressed="${c===cat}" data-c="${c}">${c}</button>`).join("");
}
function grid(){
  $("#grid").innerHTML=P.filter(p=>cat==="All"||p.cat===cat).map(p=>{
    const off=Math.round((1-p.price/p.mrp)*100);
    return `<article class="card"><div class="pack"><img src="images/${p.id}.webp" data-i="0" data-size="${p.size}" alt="${p.name} ${p.size}" loading="lazy" onerror="gvImg(this)"></div>
    <div class="card-body"><h3>${p.name}</h3><span class="size">${p.size}</span><span class="note">${p.note}</span>
    <div class="price"><b>${inr(p.price)}</b><s>${inr(p.mrp)}</s><em>${off}% off</em></div>
    <button class="btn gold" data-add="${p.id}">Add to cart</button></div></article>`}).join("");
}
function render(){
  const ids=Object.keys(cart).filter(id=>P.find(p=>p.id===id));
  let sub=0,count=0;
  $("#cartItems").innerHTML=ids.length?ids.map(id=>{
    const p=P.find(x=>x.id===id),q=cart[id];sub+=p.price*q;count+=q;
    return `<div class="line"><div><div class="t">${p.name}</div><div class="s">${p.size} · ${inr(p.price)}</div></div><b>${inr(p.price*q)}</b>
    <div class="qty"><button data-dec="${id}" aria-label="Decrease">−</button>${q}<button data-inc="${id}" aria-label="Increase">+</button></div><button class="rm" data-rm="${id}">Remove</button></div>`}).join(""):`<p class="empty">Your cart is empty.</p>`;
  $("#cartCount").textContent=count;$("#subtotal").textContent=inr(sub);
  $("#shipNote").textContent=sub===0?"":sub>=C.freeShipOver?"You've unlocked free shipping.":`Add ${inr(C.freeShipOver-sub)} more for free shipping.`;
  $("#checkout").disabled=!count;save();
}
const open=v=>{$("#drawer").classList.toggle("on",v);$("#scrim").classList.toggle("on",v)};
document.addEventListener("click",e=>{
  const t=e.target,d=t.dataset;
  if(d.c){cat=d.c;filters();grid()}
  if(d.add){cart[d.add]=(cart[d.add]||0)+1;render();open(true)}
  if(d.inc){cart[d.inc]++;render()}
  if(d.dec){cart[d.dec]--;if(cart[d.dec]<1)delete cart[d.dec];render()}
  if(d.rm){delete cart[d.rm];render()}
  if(t.closest("#openCart"))open(true);
  if(t.closest("#closeCart")||t.id==="scrim")open(false);
});
if(matchMedia("(hover:hover)").matches){
  const g=$("#grid");
  g.addEventListener("pointermove",e=>{const c=e.target.closest(".card");if(!c)return;const r=c.getBoundingClientRect();
    c.style.setProperty("--ry",((e.clientX-r.left)/r.width-.5)*10+"deg");c.style.setProperty("--rx",-((e.clientY-r.top)/r.height-.5)*10+"deg")});
  g.addEventListener("pointerout",e=>{const c=e.target.closest(".card");if(c){c.style.setProperty("--rx","0deg");c.style.setProperty("--ry","0deg")}});
}
document.addEventListener("keydown",e=>{if(e.key==="Escape")open(false)});
$("#checkout").addEventListener("click",()=>{
  let sub=0;const lines=Object.keys(cart).map(id=>{const p=P.find(x=>x.id===id);sub+=p.price*cart[id];return `• ${p.name} (${p.size}) x ${cart[id]} = ${inr(p.price*cart[id])}`});
  const msg=`Hello Gandharvyam, I'd like to order:\n${lines.join("\n")}\nSubtotal: ${inr(sub)}\nPlease share payment details and confirm delivery.`;
  window.open(`https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`,"_blank","noopener");
});
$("#waLink").href=`https://wa.me/${C.whatsapp}`;$("#mailLink").href=`mailto:${C.email}`;$("#yr").textContent=new Date().getFullYear();
filters();grid();render();
})();
