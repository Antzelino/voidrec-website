/* The showcase video, one picture at a time: render(seconds) draws the page as it is at that moment. The words are in scenes.html. */
const $=s=>document.querySelector(s),cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),sm=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)},out=x=>1-Math.pow(1-cl(x),3);
const io=(t,a,b,f=.35,g=.35)=>Math.min(out((t-a)/f),1-sm((t-b+g)/g));       // fades in at a, is gone at b
const HEAD='M36 34Q62 80 100 82Q128 74 156 82Q194 80 220 34Q240 98 208 126Q230 224 128 224Q26 224 48 126Q16 98 36 34Z';
function creature(open,red){const top=133-43*open,r=22+16*open*red, c=red>.5?'#e5484d':'#c8aa6e',id='c'+Math.random().toString(36).slice(2);
 return `<path fill="#c8aa6e" d="${HEAD}"/><clipPath id="${id}"><path d="M60 ${top}h136v${213-top}H60z"/></clipPath><g clip-path="url(#${id})"><circle cx="128" cy="148" r="58" fill="#1c1c1f"/><circle cx="128" cy="${164-16*open}" r="${r}" fill="${c}"/>${red>.5?`<circle cx="142" cy="${134}" r="${9*open}" fill="#1c1c1f" opacity="0"/>`:''}</g>`}
$('#ticon').innerHTML='<rect width="256" height="256" rx="56" fill="#3a3a42"/><rect x="8" y="8" width="240" height="240" rx="48" fill="#1c1c1f"/>'+creature(0,0);
// when each scene starts, in seconds. sound.py follows these too
const T=window.T={G0:500,game:0,ask:6.7,logo:9.4,note:13.0,app:16.4,why:35.1,end:44.4,total:50.0};
const G0=T.G0, APP0=T.app;
const load=async(im,u)=>{if(im.dataset.u===u)return;im.dataset.u=u;im.src=u;await im.decode()};
const pad=n=>String(n).padStart(4,'0');
function cam(f){ // film time -> centre x, y (page px), zoom
 const K=window.CAM; let a=K[0]; for(const k of K){ if(f<k[0]) {break} a=k } const i=K.indexOf(a),n=K[i+1]; if(!n) return a.slice(1);
 // each key: time the move ENDS, x, y, zoom, seconds the move takes
 const q=sm((f-(n[0]-n[4]))/n[4]); const z=Math.exp(Math.log(a[3])+(Math.log(n[3])-Math.log(a[3]))*q); return [a[1]+(n[1]-a[1])*q,a[2]+(n[2]-a[2])*q,z] }
window.render=async t=>{
 // 1 the penta
 let g=$('#game'); const go=t<T.logo+.1; g.style.opacity=go?1-sm((t-T.logo+.35)/.35):0;
 if(go){const n=Math.min(G0+Math.round(t*50),G0+Math.round((T.ask+.3)*50)); await load($('#gimg'),`frames/fight/${pad(n)}.jpg`); const d=sm((t-T.ask)/.45); $('#dim').style.opacity=.78*d; $('#gimg').style.filter=d>0?`blur(${14*d}px)`:'none'; $('#gimg').style.transform=`scale(${1+.035*d+.004*cl(t-T.ask,0,3)})`;
  for(const [e,at] of [['#h1',T.ask+.25],['#h2',T.ask+1.05]]){const p=out((t-at)/.5);$(e).style.opacity=p;$(e).style.transform=`translateY(${(1-p)*26}px)`}}
 // 2 the name
 const l=$('#logo'); l.style.opacity=io(t,T.logo,T.note+.1,.3,.35); if(t>=T.logo-.1&&t<T.note+.2){const u=t-T.logo; const o=sm((u-.55)/.28); $('#mark').innerHTML=`<svg viewBox="0 0 256 256" width="300">${creature(o,o>.35?1:0)}</svg>`; $('#mark').style.transform=`scale(${.9+.1*out(u/.6)+.05*Math.exp(-Math.pow((u-.85)/.14,2))})`;
  for(const [e,at] of [['#l1',.7],['#l2',1.35]]){const p=out((u-at)/.5);$(e).style.opacity=p;$(e).style.transform=`translateY(${(1-p)*22}px)`}}
 // 3 the notification
 const n=$('#note'); n.style.opacity=io(t,T.note,T.app+.05,.3,.3); const u=t-T.note; {const p=out((u-.35)/.5); $('#toast').style.transform=`translateX(${(1-p)*940}px)`; const c=out((u-.1)/.5); $('#tcap').style.opacity=c; $('#tcap').style.transform=`translateY(${(1-c)*22}px)`; $('#toast').style.background=u>2.2?'#2c2c2c':'#1f1f1f'}
 const cu=$('#cur'),r=$('#ring'); if(u>1.1&&t<T.app){const p=sm((u-1.3)/1.1),x=1560+(1395-1560)*p,y=1000+(690-1000)*p; cu.style.opacity=out((u-1.1)/.25)*(1-sm((t-T.app+.25)/.2)); cu.style.transform=`translate(${x}px,${y}px)`; const q=(u-2.65)/.42; r.style.opacity=q>0&&q<1?(1-q)*.9:0; r.style.left=x-35+'px'; r.style.top=y-35+'px'; r.style.transform=`scale(${.4+.9*cl(q)})`}else{cu.style.opacity=0;r.style.opacity=0}
 // 4 the app itself
 const f=t-APP0,a=$('#app'); a.style.opacity=io(t,T.app-.12,T.why+.1,.35,.4); if(f>-.2&&t<T.why+.2){ await load($('#aimg'),`frames/app/${pad(cl(Math.round(f*50),0,window.NFILM-1))}.jpg`);
  let [cx,cy,z]=cam(Math.max(0,f)); const k=1600/1360*z, w=1600,h=847; let x=w/2-cx*k,y=h/2-cy*k; x=cl(x,w-1360*k,0); y=cl(y,h-720*k,0); $('#aimg').style.transform=`translate(${x}px,${y}px) scale(${z})`;
  const e=out((f+.12)/.6), ex=sm((t-T.why+.45)/.5); $('#win').style.transform=`translateY(${(1-e)*50}px) scale(${.96+.04*e-.03*ex})`;
  document.querySelectorAll('.cap').forEach((c,i)=>{const [s,q]=window.CAPS[i],p=out((f-s)/.4);c.style.opacity=io(f,s,q,.35,.25);c.style.transform=`translateY(${(1-p)*14}px)`})}
 // 5 why
 const w=$('#why'); w.style.opacity=io(t,T.why,T.end+.1,.2,.35); document.querySelectorAll('.fact').forEach((e,i)=>{const p=out((t-T.why-.35-i*1.75)/.55);e.style.top=180+i*188+'px';e.style.opacity=p;e.style.transform=`translateX(${(1-p)*-36}px)`; const b=e.querySelector('u'); b.style.transform=`scaleY(${p})`});
 // 6 the end
 const z=$('#end'); z.style.opacity=t>=T.end?out((t-T.end)/.5)*(1-sm((t-T.total+.5)/.5)):0; if(t>T.end){const u=t-T.end,b=Math.max(0,1-Math.abs(u-2.4)/.12); $('#mark2').innerHTML=`<svg viewBox="0 0 256 256" width="240">${creature(sm((u-.5)/.3)*(1-b),1)}</svg>`}
};
window.CAM=[[0,680,360,1,0],[1.8,870,480,1.42,1.3],[4.7,660.5,268.5,2.45,1.4],[10.6,870,300,1.42,1.2],[12.6,870,470,1.42,1.1],[18.4,680,360,1,1.2]];
window.CAPS=[[0,3.0],[3.2,9.7],[9.9,13.2],[13.4,18.9]]; window.NFILM=940;
