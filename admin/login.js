const db=supabase.createClient(CFG.url||'https://not-configured.invalid',CFG.key||'x'),$=s=>document.querySelector(s),say=t=>$('#msg').textContent=t;
let recovery=location.hash.includes('type=recovery');
if(!CFG.url)say('Add your Supabase URL and key in config.js');
if(recovery){$('#em').closest('label').remove();$('#reset').remove();say('Enter a new password')}
$('#f').onsubmit=async e=>{e.preventDefault();const password=$('#pw').value;
const{error}=recovery?await db.auth.updateUser({password}):await db.auth.signInWithPassword({email:$('#em').value,password});
if(error)say(error.message);else location.href='../'};
$('#reset')?.addEventListener('click',async()=>{const{error}=await db.auth.resetPasswordForEmail($('#em').value,{redirectTo:location.origin+location.pathname});say(error?error.message:'Check your email for the reset link')});
