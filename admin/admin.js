const db=supabase.createClient(CFG.url||'https://not-configured.invalid',CFG.key||'x'),$=s=>document.querySelector(s),main=$('#main'),dlg=$('#dlg');
const h=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const ST=['New','Pending','Contacted','Follow-up Required','Quotation Sent','Converted','Closed'],CAT='Factory,Manufacturing,Machinery,Products,Infrastructure,Events,Sustainability,Corporate Activities'.split(',');
const img='image/jpeg,image/png,image/webp',vid='video/mp4,video/webm';
const T={
Products:{t:'products',r:'content',o:'sort',f:{name:'text',category:['fibre','special','value'],description:'area',counts:'area',image_url:img,sort:'number',published:'check'}},
'Photo Gallery':{t:'media_gallery',r:'content',type:'photo',f:{title:'text',description:'area',category:CAT,file_url:img,published:'check'}},
'Video Gallery':{t:'media_gallery',r:'content',type:'video',f:{title:'text',description:'area',category:[...CAT,'About Section'],file_url:vid,thumb_url:img,published:'check'}},
Brochures:{t:'brochures',r:'content',f:{title:'text',description:'area',file_url:'application/pdf',cover_url:img,published:'check'}},
'Website Content':{t:'website_content',r:'content',f:{key:['hero_title','hero_text','about_text','sustainability_text'],value:'area',published:'check'}},
'Admin Users':{t:'admin_profiles',r:'super',fixed:1,f:{email:'readonly',role:['super','content','enquiry'],active:'check'}}};
let me;
const can=r=>me.role=='super'||me.role==r;
async function q(x){const{data,error}=await x;if(error){alert(error.message);throw error}return data}
function modal(html,save){dlg.innerHTML=`<form>${html}<p id="prog"></p>${save?'<button>Save</button>':''}<button type="button" id="x">Close</button></form>`;dlg.showModal();$('#x').onclick=()=>dlg.close();
dlg.querySelector('form').onsubmit=async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{await save(e.target);dlg.close()}catch(err){$('#prog').textContent=err.message}b.disabled=false}}
const field=(k,type,v)=>{const a=`name="${k}"`;return `<label>${k.replace('_url','').replace('_',' ')}`+(Array.isArray(type)?`<select ${a}>${type.map(o=>`<option ${o==v?'selected':''}>${o}</option>`).join('')}</select>`:type=='area'?`<textarea ${a}>${h(v)}</textarea>`:type=='check'?`<input type="checkbox" ${a} ${v?'checked':''}>`:type.includes('/')?`<input type="file" ${a} accept="${type}">${v?'<small>Choose a file only to replace the current one</small>':''}`:`<input ${a} type="${type}" value="${h(v)}" ${type=='readonly'?'readonly':''}>`)+'</label>'};
function check(file,accept){const max=file.type.startsWith('video')?50:file.type=='application/pdf'?20:5;
if(!accept.split(',').includes(file.type)||file.size>max*1048576)throw Error(`${file.name}: wrong type or over ${max} MB`)}
async function upload(file,accept){check(file,accept);
const path=crypto.randomUUID()+'.'+file.name.split('.').pop().toLowerCase(),{data}=await db.auth.getSession();
await new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('POST',`${CFG.url}/storage/v1/object/media/${path}`);x.setRequestHeader('Authorization','Bearer '+data.session.access_token);x.setRequestHeader('apikey',CFG.key);x.setRequestHeader('Content-Type',file.type);
x.upload.onprogress=e=>$('#prog').textContent=`Uploading ${file.name}: ${Math.round(e.loaded/e.total*100)}%`;x.onload=()=>x.status<300?ok():no(Error(x.responseText));x.onerror=()=>no(Error('Network error'));x.send(file)});
return db.storage.from('media').getPublicUrl(path).data.publicUrl}
const stored=u=>u?.split('/object/public/media/')[1];
async function list(name){const c=T[name];let s=db.from(c.t).select('*').order(c.o||'created_at');if(c.t=='website_content')s=db.from(c.t).select('*').order('id');if(c.type)s=s.eq('type',c.type);let rows=await q(s);if(c.t=='website_content')rows=rows.filter(r=>!r.key.startsWith('img_'));const first=Object.keys(c.f)[0];
main.innerHTML=`<h2>${name}</h2>${c.fixed?'<p>Invite users in Supabase → Authentication, then set role and activate here.</p>':'<button id="add">Add new</button>'}<div class="scroll"><table>${rows.map((r,i)=>`<tr><td>${h(r[first])}</td><td>${(c.fixed?r.active:r.published)?c.fixed?'Active':'Published':'Hidden'}</td><td><button data-e="${i}">Edit</button>${c.fixed?'':`<button class="del" data-d="${i}">Delete</button>`}</td></tr>`).join('')||'<tr><td>Nothing here yet.</td></tr>'}</table></div>`;
const edit=r=>{const multi=c.type=='photo'&&!r.id;modal(Object.entries(c.f).map(([k,t])=>field(k,t,r[k])).join(''),async f=>{const v={},files={};
for(const[k,t]of Object.entries(c.f)){const el=f.elements[k];if(typeof t=='string'&&t.includes('/'))files[k]=[...el.files];else if(t=='check')v[k]=el.checked;else if(t!='readonly')v[k]=t=='number'?+el.value:el.value}
if(c.type)v.type=c.type;if('title' in c.f&&!v.title.trim())throw Error('Title is required');
const batch=multi&&files.file_url.length?files.file_url:[null];
for(const k in files)for(const file of files[k])check(file,c.f[k]);
for(const[n,one]of batch.entries()){const row={...v};if(batch.length>1)row.title=`${v.title} ${n+1}`;
for(const k in files){const file=k=='file_url'&&one||files[k][0];if(file)row[k]=await upload(file,c.f[k]);else if(k=='file_url'&&!r.id)throw Error('Choose a file')}
await q(r.id?db.from(c.t).update(row).eq('id',r.id):db.from(c.t).insert(row))}
list(name)});if(multi)dlg.querySelector('[name=file_url]').multiple=true};
if($('#add'))$('#add').onclick=()=>edit({});
main.querySelector('table').onclick=async e=>{const d=e.target.dataset;if(d.e)edit(rows[d.e]);if(d.d&&confirm('Delete this item?')){const r=rows[d.d];await q(db.from(c.t).delete().eq('id',r.id));const old=[r.file_url,r.image_url,r.thumb_url,r.cover_url].map(stored).filter(Boolean);if(old.length)await db.storage.from('media').remove(old);list(name)}}}
async function photos(){const rows=await q(db.from('website_content').select('*')),row=k=>rows.find(r=>r.key==k);
const view=u=>/\.(mp4|webm)$/i.test(u)?`<video src="${h(u)}" width="120" muted></video>`:`<img src="${h(u)}" width="120" alt="">`;
main.innerHTML=`<h2>Site Photos</h2><p>Yarn catalogue photos are under Products.</p><div class="scroll"><table>${SLOTS.map(([k,label,src])=>`<tr><td>${view(row(k)?.value||'../'+src)}</td><td>${label}</td><td><button data-c="${k}">Change</button>${row(k)?`<button class="del" data-r="${k}">Reset to original</button>`:''}</td></tr>`).join('')}</table></div>`;
const drop=async u=>{const p=stored(u);if(p)await db.storage.from('media').remove([p])};
main.querySelector('table').onclick=async e=>{const d=e.target.dataset,k=d.c||d.r;if(!k)return;const old=row(k);
if(d.r&&confirm('Show the original picture again?')){await q(db.from('website_content').delete().eq('id',old.id));await drop(old.value);photos()}
if(d.c){const accept=k=='img_about'?img+','+vid:img;modal(field('file',accept,''),async f=>{const file=f.elements.file.files[0];if(!file)throw Error('Choose a file');
const v={key:k,value:await upload(file,accept),published:true};await q(old?db.from('website_content').update(v).eq('id',old.id):db.from('website_content').insert(v));if(old)await drop(old.value);photos()})}}}
async function enquiries(){const rows=await q(db.from('enquiries').select('*').order('created_at',{ascending:false}).limit(1000));
main.innerHTML=`<h2>Enquiries</h2><input id="s" placeholder="Search name, company, email, phone"><select id="st"><option value="">All statuses</option>${ST.map(x=>`<option>${x}</option>`).join('')}</select><input id="yt" placeholder="Yarn type"><label>From<input type="date" id="from"></label><label>To<input type="date" id="to"></label><button id="csv">Export CSV</button><div class="scroll"><table id="tb"></table></div>`;
let shown=rows;const draw=()=>{const v=i=>$('#'+i).value.toLowerCase(),day=r=>new Date(r.created_at).toLocaleDateString('en-CA');
shown=rows.filter(r=>[r.name,r.company,r.email,r.phone].join(' ').toLowerCase().includes(v('s'))&&(!v('st')||r.status.toLowerCase()==v('st'))&&(r.yarn_type||'').toLowerCase().includes(v('yt'))&&(!v('from')||day(r)>=v('from'))&&(!v('to')||day(r)<=v('to')));
$('#tb').innerHTML=shown.map(r=>`<tr><td>${day(r)}</td><td>${h(r.name)}<br>${h(r.company)}</td><td>${h(r.yarn_type)}</td><td>${h(r.status)}</td><td><button data-id="${r.id}">Open</button></td></tr>`).join('')||'<tr><td>No enquiries match.</td></tr>'};draw();
['s','st','yt','from','to'].forEach(i=>$('#'+i).oninput=draw);
$('#tb').onclick=e=>{const r=rows.find(x=>x.id==e.target.dataset.id);if(r)detail(r)};
$('#csv').onclick=()=>{if(!shown.length)return;const k=Object.keys(shown[0]),cell=x=>{let s=String(x??'');if(/^[=+\-@]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+[k,...shown.map(r=>k.map(x=>r[x]))].map(l=>l.map(cell).join(',')).join('\n')],{type:'text/csv'}));a.download='enquiries.csv';a.click()}}
async function detail(r){const[notes,hist]=await Promise.all(['enquiry_notes','enquiry_status_history'].map(t=>q(db.from(t).select('*').eq('enquiry_id',r.id).order('created_at'))));
const F={name:'text',company:'text',email:'email',phone:'tel',yarn_type:'text',yarn_count:'text',quantity:'number',message:'area',status:ST,follow_up:'date'},ph=r.phone.replace(/\D/g,''),when=d=>new Date(d).toLocaleString();
modal(`<a class="act" href="tel:${h(r.phone)}">Call</a><a class="act" href="mailto:${h(r.email)}">Email</a><a class="act" target="_blank" rel="noopener" href="https://wa.me/${ph.length==10?'91':''}${ph}">WhatsApp</a><p>${when(r.created_at)} · ${h(r.source)}</p>${Object.entries(F).map(([k,t])=>field(k,t,r[k])).join('')}<h3>Notes</h3>${notes.map(n=>`<p>${h(n.note)} <small>${when(n.created_at)}</small></p>`).join('')}<textarea name="note" placeholder="Add internal note"></textarea><h3>History</h3>${hist.map(x=>`<p>${h(x.status)} <small>${when(x.created_at)}</small></p>`).join('')}<button type="button" class="del" id="rm">Delete enquiry</button>`,async f=>{const v={};for(const k in F)v[k]=f.elements[k].value||null;await q(db.from('enquiries').update(v).eq('id',r.id));const note=f.elements.note.value.trim();if(note)await q(db.from('enquiry_notes').insert({enquiry_id:r.id,note}));enquiries()});
$('#rm').onclick=async()=>{if(confirm('Delete permanently?')){await q(db.from('enquiries').delete().eq('id',r.id));dlg.close();enquiries()}}}
async function dash(){const card=(l,n)=>`<div>${l}<b>${n}</b></div>`;let out='<h2>Dashboard</h2>';
if(can('content')){const n=async(t,k,v)=>(await db.from(t).select('*',{count:'exact',head:true}).eq(k,v)).count??0;out+=`<div class="cards">${card('Published products',await n('products','published',true))}${card('Photos',await n('media_gallery','type','photo'))}${card('Videos',await n('media_gallery','type','video'))}</div>`}
if(can('enquiry')){const e=await q(db.from('enquiries').select('name,status,created_at').order('created_at',{ascending:false})),c=s=>e.filter(x=>x.status==s).length,log=await q(db.from('enquiry_status_history').select('*').order('created_at',{ascending:false}).limit(6));
out+=`<h3>Enquiries</h3><div class="cards">${card('Total',e.length)}${card('New',c('New'))}${card('Pending',c('Pending'))}${card('Contacted',c('Contacted'))}${card('Completed',c('Converted')+c('Closed'))}</div><h3>By status</h3>${ST.map(s=>`<div>${s}: ${c(s)}<div class="bar" style="width:${e.length?c(s)/e.length*100:0}%"></div></div>`).join('')}<h3>Recent enquiries</h3>${e.slice(0,5).map(x=>`<p>${h(x.name)} · ${h(x.status)}</p>`).join('')}<h3>Recent activity</h3>${log.map(x=>`<p>Enquiry #${x.enquiry_id}: ${h(x.status)}, ${new Date(x.created_at).toLocaleString()}</p>`).join('')}`}
main.innerHTML=out}
(async()=>{const{data:{session}}=await db.auth.getSession();if(!session)return location.replace('login/');
me=(await db.from('admin_profiles').select('*').eq('id',session.user.id).maybeSingle()).data;
if(!me?.active){await db.auth.signOut();main.textContent='This account is not active. Ask a Super Admin.';return}
const pages={Dashboard:dash,...(can('enquiry')&&{Enquiries:enquiries})};for(const n in T)if(can(T[n].r))pages[n]=()=>list(n);
if(can('content'))pages['Site Photos']=photos;
pages.Settings=()=>{main.innerHTML='<h2>Change password</h2><button id="cp">Set new password</button>';$('#cp').onclick=()=>modal(field('password','password',''),async f=>{const{error}=await db.auth.updateUser({password:f.elements.password.value});if(error)throw error})};
pages.Logout=async()=>{await db.auth.signOut();location.replace('login/')};
$('#nav').innerHTML=Object.keys(pages).map(n=>`<button>${n}</button>`).join('');$('#nav').onclick=e=>pages[e.target.textContent]?.();dash();
db.auth.onAuthStateChange(ev=>{if(ev=='SIGNED_OUT')location.replace('login/')})})();
