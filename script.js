const $=s=>document.querySelector(s),F=s=>s.split(',');
const P=[
['Viscose Yarn','fibre','100% viscose, single and 2-ply, plus Vortex counts.',F('NE 6/1,10/1,12/1,16/1,20/1,24/1,27/1,30/1,36/1,40/1,60/1,2/16,2/20,2/24,2/30,2/40,2/60,20/1 Vortex,27/1 Vortex,30/1 Vortex,31/1 Vortex,40/1 Vortex')],
['Birla Excel Yarn','fibre','100% Birla Excel yarn.',F('NE 20/1,24/1,30/1,40/1,2/20,2/24,2/30,2/40')],
['Lenzing Tencel / Lyocell','fibre','100% Lenzing Tencel (lyocell) yarn.',F('NE 7/1,10/1,20/1,24/1,25/1,30/1,40/1,3/15,2/20,3/20,2/24,3/25,2/30,2/40')],
['Birla Micro Modal Yarn','fibre','100% Birla Micro Modal yarn. Counts are listed as Lenzing Micro Modal in the product list.',F('NE 30/1,40/1,60/1,2/60')],
['Lenzing Ecovero','fibre','100% Lenzing Ecovero yarn.',F('NE 20/1,30/1,36/1,40/1,60/1,2/30,2/40')],
['Birla Liva Eco Yarn','fibre','100% Birla Liva Eco yarn.',F('NE 20/1,24/1,27/1,30/1,36/1,40/1,60/1,2/30,2/40')],
['Bamboo Rayon Yarn','fibre','100% bamboo rayon yarn.',F('NE 20/1,30/1,40/1,2/20,2/30,2/40')],
['Viscose / Linen (70/30)','fibre','Viscose and linen blended yarn.',F('NE 6/1,9/1,12/1,15/1,2/9,2/12,2/15')],
['Cotton Linen Blended Yarn','fibre','Cotton and linen blended yarn.',[]],
['Ring Yarn','special','Speciality ring-spun yarn.',[]],
['Compact Yarn','special','Speciality compact-spun yarn.',[]],
['Siro Compact Yarn','special','Speciality siro compact yarn.',[]],
['Vortex Yarn','special','Speciality vortex yarn; Vortex counts listed under Viscose.',[]],
['High Twist Yarn','special','Speciality high twist yarn.',[]],
['Slub Yarn','special','Speciality slub yarn.',[]],
['Multi-Ply Yarn (TFO)','value','Value-added multi-ply yarn via TFO.',[]],
['Sewing Thread','value','Value-added sewing thread.',[]],
['Gassed Yarn','value','Value-added gassed yarn.',[]],
['Mercerised Yarn','value','Value-added mercerised yarn.',[]],
['Siro Yarn','value','Value-added siro yarn.',[]],
['MVS Yarn','value','Value-added MVS yarn.',[]],
['Hank Yarn','value','Value-added hank yarn.',[]]];
const I=['spools','shelf','cone','balls'],grid=$('#grid'),sel=$('#yarnSel');
sel.innerHTML='<option value="">Select yarn type</option>'+P.map(p=>`<option>${p[0]}</option>`).join('');
function render(f){grid.innerHTML=P.map((p,i)=>[p,i]).filter(([p])=>f=='all'||p[1]==f).map(([p,i])=>`<article><img loading="lazy" src="${p[4]||'img/'+I[i%4]+'.jpg'}" alt="Representative yarn photograph"><h3>${p[0]}</h3><p>${p[2]}</p>${p[3].length?`<details><summary>Available counts</summary><p>${p[3].join(', ').replace('NE ','Ne ')}</p></details>`:''}<a href="#contact" data-y="${p[0]}">Enquire about this yarn</a></article>`).join('')}
render('all');
$('#filters').onclick=e=>{const b=e.target.closest('button');if(!b)return;document.querySelectorAll('#filters button').forEach(x=>x.setAttribute('aria-pressed',x==b));render(b.dataset.f)};
grid.onclick=e=>{const a=e.target.closest('[data-y]');if(a)sel.value=a.dataset.y};
$('#burger').onclick=()=>$('#burger').setAttribute('aria-expanded',$('#menu').classList.toggle('open'));
$('#menu').onclick=()=>{$('#menu').classList.remove('open');$('#burger').setAttribute('aria-expanded',false)};
$('#view').onclick=()=>$('#viewer').showModal();$('#close').onclick=()=>$('#viewer').close();
const form=$('#form');
function text(){if(!form.reportValidity())return;return [...form.elements].filter(e=>e.name&&e.value).map(e=>e.name+': '+e.value).join('\n')}
form.onsubmit=e=>{e.preventDefault();const t=text();if(t)window.open('https://wa.me/917373855777?text='+encodeURIComponent(t),'_blank','noopener')};
$('#mail').onclick=()=>{const t=text();if(t)location.href='mailto:marketing@cheranspinnerlimited.com?subject=Yarn enquiry&body='+encodeURIComponent(t)};
