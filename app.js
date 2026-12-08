const $=s=>document.querySelector(s),key='circolone-aperitivo-v1',positions=['In alto a sinistra','In alto a destra','In basso a sinistra','In basso a destra'];
let items=Array.from({length:4},()=>({name:'',desc:'',price:''}));try{const v=JSON.parse(localStorage.getItem(key));if(Array.isArray(v)&&v.length===4&&v.every(x=>x&&['name','desc','price'].every(k=>typeof x[k]==='string')))items=v}catch(e){}

const bundleKey='circolone-aperitivo-bundle-price-v1';
let bundlePrice='';try{const saved=localStorage.getItem(bundleKey);if(typeof saved==='string')bundlePrice=saved}catch(e){}
$('#bundle-price').value=bundlePrice;
function bundlePriceValid(){return bundlePrice.trim()!==''&&Number.isFinite(Number(bundlePrice))&&Number(bundlePrice)>=0&&Number(bundlePrice)<=9999}
function bundlePriceLabel(){return bundlePriceValid()?Number(bundlePrice).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2})+' €':'— €'}

items.forEach((item,i)=>{const c=document.createElement('div');c.className='dish';c.innerHTML=`<div class="slot-label">0${i+1} · ${positions[i]}</div><div class="row"><label>Nome del piatto<input data-i="${i}" data-k="name" maxlength="65" placeholder="Nome della proposta"></label><label>Prezzo al pezzo €<input data-i="${i}" data-k="price" type="number" min="0" max="999" step="0.01" placeholder="0,00"></label></div><label class="desc">Descrizione · facoltativa<textarea data-i="${i}" data-k="desc" rows="2" maxlength="180" placeholder="Ingredienti o descrizione"></textarea></label>`;c.querySelectorAll('[data-k]').forEach(el=>el.value=item[el.dataset.k]);$('#fields').append(c)});
const canvas=$('#preview'),ctx=canvas.getContext('2d'),sheet=$('#sheet'),sc=sheet.getContext('2d');canvas.width=1480;canvas.height=1050;sheet.width=2970;sheet.height=2100;
const art=new Image();let ready=false,valid=false;
const burgundy='#8D1926';
function round(x,y,w,h,r=20){ctx.beginPath();ctx.roundRect(x,y,w,h,r)}
function write(s,x,y,size,color=burgundy,align='center',family='Bebas'){ctx.font=`${size}px ${family}`;ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(s,x,y)}
function wrap(s,width,size,family='Bebas'){ctx.font=`${size}px ${family}`;const out=[];for(const para of s.split(/\r?\n/)){let line='';for(const word of para.trim().split(/\s+/)){if(!word)continue;if(line&&ctx.measureText(line+' '+word).width>width){out.push(line);line=''}for(const ch of word){if(ctx.measureText(line+ch).width>width&&line){out.push(line);line=''}line+=ch}line+=' '}out.push(line.trim())}return out}
const layoutVersion='10.0';
function descriptionText(value){const s=value.trim();if(s&&s===s.toLocaleUpperCase('it-IT')&&s!==s.toLocaleLowerCase('it-IT')){const lower=s.toLocaleLowerCase('it-IT');return lower[0].toLocaleUpperCase('it-IT')+lower.slice(1)}return s}
function uniformBand(values,width,height,maxSize,minSize,family='Bebas'){
 for(let size=maxSize;size>=minSize;size--){const plans=values.map(value=>{const lines=value.trim()?wrap(value.trim(),width-16,size,family):[];ctx.font=`${size}px ${family}`;const ref=ctx.measureText('ÁÉÌÒÙgj'),ascent=Math.max(ref.actualBoundingBoxAscent||0,size*.8),descent=Math.max(ref.actualBoundingBoxDescent||0,size*.12),step=ascent+descent+5;return {lines,size,family,ascent,step,height:lines.length*step}});
  if(plans.every(plan=>plan.height<=height&&plan.lines.every(line=>{ctx.font=`${size}px ${family}`;const m=ctx.measureText(line);return Math.max(m.width,(m.actualBoundingBoxLeft||0)+(m.actualBoundingBoxRight||0))<=width-8})))return {plans,fits:true};
 }return {plans:[],fits:false};
}
function drawBand(plan,x,y,width,height){let baseline=y+(height-plan.height)/2+plan.ascent;for(const line of plan.lines){write(line,x+width/2,baseline,plan.size,burgundy,'center',plan.family);baseline+=plan.step}}

function drawBundleOffer(){
 const phrase='Perché assaggiarne una sola quando puoi averle tutte e 4 a',price=bundlePriceLabel();
 ctx.fillStyle=burgundy;ctx.strokeStyle=burgundy;ctx.lineWidth=2;round(90,899,1300,63,14);ctx.fill();ctx.stroke();
 let size=34,priceSize=44,phraseWidth,priceWidth;
 do{ctx.font=`${size}px Barlow`;phraseWidth=ctx.measureText(phrase).width;ctx.font=`${priceSize}px Bebas`;priceWidth=ctx.measureText(price).width;if(phraseWidth+priceWidth+16<=1252)break;size--;priceSize--}while(size>27);
 const start=(1480-phraseWidth-priceWidth-16)/2;
 write(phrase,start,942,size,'#fff','left','Barlow');write(price,start+phraseWidth+16,946,priceSize,'#fff','left','Bebas');
}
function ornate(inset){const x=inset,y=inset,w=1480-inset*2,h=1050-inset*2,r=38;ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.quadraticCurveTo(x+w-r,y+r,x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.quadraticCurveTo(x+w-r,y+h-r,x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.quadraticCurveTo(x+r,y+h-r,x,y+h-r);ctx.lineTo(x,y+r);ctx.quadraticCurveTo(x+r,y+r,x+r,y);ctx.closePath();ctx.stroke()}
function draw(){ctx.fillStyle='white';ctx.fillRect(0,0,1480,1050);ctx.strokeStyle=burgundy;ctx.lineWidth=3;ornate(31);ctx.lineWidth=2;ornate(42);
// Approved title and original logo remain fixed graphic elements; the proposals are live text.
if(ready){const title='L’APERITIVO DI OGGI';let size=112;ctx.font=`${size}px Captain`;while(ctx.measureText(title).width>1210&&size>60){size--;ctx.font=`${size}px Captain`}ctx.textAlign='center';ctx.fillStyle='#252626';ctx.fillText(title,746,154);ctx.fillStyle=burgundy;ctx.fillText(title,740,148);ctx.strokeStyle=burgundy;ctx.lineWidth=9;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(335,183);ctx.quadraticCurveTo(740,157,1145,183);ctx.stroke();ctx.lineCap='butt'}
const panels=[{x:58,y:221,w:674,h:320},{x:748,y:221,w:674,h:320},{x:58,y:560,w:674,h:320},{x:748,y:560,w:674,h:320}];
const titles=uniformBand(items.map(x=>x.name.trim()||'NOME DEL PIATTO'),594,86,78,38),descriptions=uniformBand(items.map(x=>descriptionText(x.desc)),594,94,40,27,'Barlow');let fits=titles.fits&&descriptions.fits;
panels.forEach((p,i)=>{ctx.strokeStyle=burgundy;ctx.lineWidth=4;round(p.x,p.y,p.w,p.h);ctx.stroke();
// The same three fixed bands are used in every panel, independent of its corner.
if(fits){if(items[i].desc.trim()){drawBand(titles.plans[i],p.x+40,p.y+40,594,86);drawBand(descriptions.plans[i],p.x+40,p.y+132,594,94);}else{drawBand(titles.plans[i],p.x+40,p.y+40,594,186);}}else write('ABBREVIA IL TESTO',p.x+p.w/2,p.y+140,35);
const bx=p.x+p.w/2-150,by=p.y+240;ctx.fillStyle=burgundy;round(bx,by,300,68,18);ctx.fill();const item=items[i],price=item.price.trim()!==''&&Number.isFinite(Number(item.price))?'€ '+Number(item.price).toLocaleString('it-IT',{minimumFractionDigits:2,maximumFractionDigits:2}):'€ —';ctx.font='46px Bebas';const priceWidth=ctx.measureText(price).width;ctx.font='28px Bebas';const labelWidth=ctx.measureText('AL PEZZO').width;const start=bx+(300-priceWidth-14-labelWidth)/2;write(price,start,by+48,46,'#fff','left');write('AL PEZZO',start+priceWidth+14,by+44,28,'#fff','left');});

ctx.fillStyle='white';ctx.fillRect(554,496,372,96);if(ready)ctx.drawImage(art,520,493,450,130,560,496,360,96);
drawBundleOffer();
write('LE NOSTRE TAPAS DALLE 18:00 ALLE 20:00',740,1000,40);ctx.strokeStyle=burgundy;ctx.lineWidth=3;for(const [a,b]of [[90,195],[1285,1390]]){ctx.beginPath();ctx.moveTo(a,984);ctx.lineTo(b,984);ctx.stroke()}
sc.fillStyle='white';sc.fillRect(0,0,2970,2100);for(const x of [5,1485])for(const y of [0,1050])sc.drawImage(canvas,x,y);sc.strokeStyle='#aaa';sc.lineWidth=1;sc.setLineDash([8,10]);sc.beginPath();sc.moveTo(1485,0);sc.lineTo(1485,2100);sc.moveTo(0,1050);sc.lineTo(2970,1050);sc.stroke();sc.setLineDash([]);
const complete=items.every(x=>x.name.trim()&&x.price.trim()!==''&&Number.isFinite(Number(x.price))&&Number(x.price)>=0&&Number(x.price)<=999);valid=ready&&complete&&fits&&bundlePriceValid();$('#download').disabled=!valid;const msg=!ready?'Caricamento della grafica…':!fits?'Un testo è troppo lungo: abbrevialo per mantenere tutto leggibile nel riquadro.':!complete?'Inserisci il nome e il prezzo di tutte e quattro le proposte.':!bundlePriceValid()?'Inserisci un prezzo valido per tutte e 4 le tapas.':'Pronto: il PDF contiene un A4 orizzontale con quattro copie identiche.';$('#notice').textContent=msg;$('#status').textContent=msg;$('#notice').classList.toggle('error',!fits);
}
function save(){try{localStorage.setItem(key,JSON.stringify(items));localStorage.setItem(bundleKey,bundlePrice)}catch(e){$('#status').textContent+=' Salvataggio nel browser non disponibile.'}}
$('#bundle-price').addEventListener('input',e=>{bundlePrice=e.target.value;draw();save()});
$('#fields').addEventListener('input',e=>{if(e.target.dataset.k){items[Number(e.target.dataset.i)][e.target.dataset.k]=e.target.value;draw();save()}});
$('#clear').onclick=()=>{if(confirm('Svuotare tutte e quattro le proposte?')){items=Array.from({length:4},()=>({name:'',desc:'',price:''}));document.querySelectorAll('[data-k]').forEach(el=>el.value='');draw();save()}};
function pdfBlob(){const raw=atob(canvas.toDataURL('image/jpeg',.98).split(',')[1]),jpeg=Uint8Array.from(raw,c=>c.charCodeAt(0)),enc=new TextEncoder(),parts=[],offsets=[0];let len=0;const add=v=>{const b=typeof v==='string'?enc.encode(v):v;parts.push(b);len+=b.length};const obj=(id,s)=>{offsets[id]=len;add(`${id} 0 obj\n${s}\nendobj\n`)};const mm=n=>n*72/25.4;add('%PDF-1.4\n');obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');obj(3,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${mm(297)} ${mm(210)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);offsets[4]=len;add(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1480 /Height 1050 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);add(jpeg);add('\nendstream\nendobj\n');let stream='';for(const x of [.5,148.5])for(const y of [0,105])stream+=`q\n${mm(148)} 0 0 ${mm(105)} ${mm(x)} ${mm(y)} cm\n/Im0 Do\nQ\n`;stream+=`0.7 G 0.3 w [2 3] 0 d\n${mm(148.5)} 0 m ${mm(148.5)} ${mm(210)} l S\n0 ${mm(105)} m ${mm(297)} ${mm(105)} l S\n`;obj(5,`<< /Length ${enc.encode(stream).length} >>\nstream\n${stream}endstream`);const pos=len;add('xref\n0 6\n0000000000 65535 f \n');for(let i=1;i<=5;i++)add(`${String(offsets[i]).padStart(10,'0')} 00000 n \n`);add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${pos}\n%%EOF`);return new Blob(parts,{type:'application/pdf'})}
$('#download').onclick=()=>{if(!valid)return;const url=URL.createObjectURL(pdfBlob()),a=document.createElement('a');a.href=url;a.download='Circolone-aperitivo-A4.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)};
async function init(){try{await Promise.all([document.fonts.load('50px Bebas'),document.fonts.load('100px Captain'),document.fonts.load('40px Barlow')]);await new Promise((resolve,reject)=>{art.onload=resolve;art.onerror=reject;art.src='grafica.png'});ready=true;draw()}catch(e){$('#notice').textContent='Impossibile caricare font o grafica: ricarica la pagina.';$('#download').disabled=true}}
const versionLabel=document.createElement('p');versionLabel.className='hint';versionLabel.textContent='Impaginazione 10.0';$('#fields').before(versionLabel);init();
