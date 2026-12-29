(async()=>{if(!CFG.url||!window.supabase)return;
const db=supabase.createClient(CFG.url,CFG.key,{auth:{persistSession:false}}),h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const form=document.querySelector('#form');
form.insertAdjacentHTML('beforeend','<input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px"><button class="btn red full">Submit enquiry</button><p class="full" role="status"></p>');
form.onsubmit=async e=>{e.preventDefault();if(e.submitter?.textContent.includes('WhatsApp')){const t=text();if(t)window.open('https://wa.me/917373855777?text='+encodeURIComponent(t),'_blank','noopener')}const v=n=>form.elements[n].value,s=form.querySelector('[role=status]');s.textContent='Sending…';
const{error}=await db.rpc('submit_enquiry',{p:{name:v('Name'),company:v('Company name'),email:v('Email'),phone:v('Phone number'),yarn_type:v('Yarn type'),yarn_count:v('Required yarn count'),quantity:v('Quantity (tonnes)'),message:v('Message'),website:v('website'),source:location.pathname+' contact form'}});
s.textContent=error?'Not sent: '+error.message:'Enquiry received. Thank you.';if(!error)form.reset()};
const get=(t,o)=>db.from(t).select('*').eq('published',true).order(o);
const[p,m,b,c]=await Promise.all([get('products','sort'),get('media_gallery','id'),get('brochures','id'),get('website_content','id')]);
[p,m,b,c].forEach(r=>r.error&&console.warn('CMS load failed:',r.error.message));
if(p.data){P.length=0;p.data.forEach(x=>P.push([h(x.name),x.category,h(x.description),x.counts?[h(x.counts)]:[],h(x.image_url)]));render('all');sel.innerHTML='<option value="">Select yarn type</option>'+P.map(x=>`<option>${x[0]}</option>`).join('')}
(c.data||[]).forEach(x=>{const el=document.querySelector({hero_title:'#home h1',hero_text:'#home p',about_text:'#about p',sustainability_text:'#sustainability p'}[x.key]||'#none');if(el)el.textContent=x.value});
const about=m.data?.filter(x=>x.type=='video'&&x.category=='About Section').pop();
if(about){document.querySelector('#about img').outerHTML=`<video controls playsinline preload="metadata" style="width:100%" aria-label="${h(about.title)}" src="${h(about.file_url)}${about.thumb_url?'':'#t=0.1'}"${about.thumb_url?` poster="${h(about.thumb_url)}"`:''}></video>`;m.data=m.data.filter(x=>x.category!='About Section')}
const saved=Object.fromEntries((c.data||[]).map(x=>[x.key,x.value]));
SLOTS.forEach(([k,,src])=>{const u=saved[k];if(!u)return;
if(k=='img_hero'){document.querySelector('.hero').style.backgroundImage=`linear-gradient(90deg,#10153aee,#10153a55),url("${u.replace(/["\\]/g,'')}")`;return}
if(k=='img_about'){const el=document.querySelector('#about img,#about video');el.outerHTML=/\.(mp4|webm)$/i.test(u)?`<video controls playsinline preload="metadata" style="width:100%" src="${h(u)}#t=0.1"></video>`:`<img src="${h(u)}" alt="About Cheran">`;return}
document.querySelectorAll(`img[src="${src}"]`).forEach(el=>{if(!el.closest('#grid'))el.src=u})});
if(m.data?.length)document.querySelector('#manufacturing').insertAdjacentHTML('afterend','<section id="gallery"><h2>Gallery</h2><div class="media">'+m.data.map(x=>`<figure>${x.type=='video'?`<video controls playsinline preload="metadata" src="${h(x.file_url)}${x.thumb_url?'':'#t=0.1'}"${x.thumb_url?` poster="${h(x.thumb_url)}"`:''}></video>`:`<img loading="lazy" src="${h(x.file_url)}" alt="${h(x.title)}">`}<figcaption><b>${h(x.title)}</b> ${h(x.category)}<br>${h(x.description)}</figcaption></figure>`).join('')+'</div></section>');
if(b.data)document.querySelector('#brochure div').innerHTML='<h2>Downloads</h2>'+b.data.map(x=>`<h3>${h(x.title)}</h3><p>${h(x.description)}</p><a class="btn" target="_blank" href="${h(x.file_url)}">View</a><a class="btn" download href="${h(x.file_url)}">Download</a>`).join('');
})();
