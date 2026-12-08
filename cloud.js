/* BunnyOffice v1.7 — authenticated Supabase REST, no SDK/CDN required. */
(()=>{
'use strict';
const URL='https://xmgdubuaedejbavrjofu.supabase.co';
const KEY='sb_publishable_gQReHfXJSaadoGSWJhyOcA_OyqtYks3';
const SESSION='bunnyoffice-cloud-session-v1';
let session=null,busy=false,timer=0,status='',lastSync=0;
try{session=JSON.parse(localStorage.getItem(SESSION)||'null')}catch{}
const owner=()=>session?.user?.id||null;
const owned=()=>drafts.filter(d=>d.cloud&&d.cloud.owner===owner());
function sessionSave(s){if(s){localStorage.setItem(SESSION,JSON.stringify(s));session=s}else{localStorage.removeItem(SESSION);session=null}}
function render(){
  $('cloudCapacity').textContent=owned().length+' / 4';
  $('cloudLogin').hidden=!!owner();$('cloudSync').hidden=$('cloudLogout').hidden=!owner();
  ['cloudLogin','cloudSync','cloudLogout'].forEach(id=>$(id).disabled=busy);
  const pending=owned().filter(d=>d.cloud.dirty).length, conflicts=owned().filter(d=>d.cloud.conflict).length;
  $('cloudStatus').textContent=(owner()?(session.user.email||'Login aktif')+' · ':'')+
    (!navigator.onLine?'Offline':busy?'Menyinkronkan…':status||(owner()?'Siap sync':'Belum login'))+
    (pending?' · '+pending+' menunggu':'')+(conflicts?' · '+conflicts+' konflik':'');
}
function schedule(){clearTimeout(timer);if(owner()&&navigator.onLine)timer=setTimeout(()=>sync(),1600)}
async function request(path,method='GET',body,token){
  const headers={apikey:KEY,Accept:'application/json'};
  if(token)headers.Authorization='Bearer '+token;
  if(body!==undefined)headers['Content-Type']='application/json';
  if(path.startsWith('/rest/'))headers.Prefer='return=representation';
  const res=await fetch(URL+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store'});
  const txt=await res.text();let result;
  try{result=txt?JSON.parse(txt):null}catch{result=null}
  if(!res.ok){const e=Error(result?.msg||result?.message||result?.error_description||result?.error||'HTTP '+res.status);e.code=res.status;throw e}
  return result;
}
async function token(force=false){
  if(!owner())throw Error('Login dulu');
  if(!force&&session.access_token&&session.expires_at>Date.now()/1000+60)return session.access_token;
  try{const s=await request('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:session.refresh_token});sessionSave({...s,user:s.user||session.user,expires_at:Date.now()/1000+(s.expires_in||3600)});return session.access_token}
  catch(e){if(e.code===400||e.code===401){sessionSave(null);throw Error('Sesi berakhir. Login kembali untuk membuka dan sync favorit.')}throw e}
}
async function api(q='',method='GET',body){
  let t=await token();const path='/rest/v1/bunnyoffice_favorites?'+q;
  try{return await request(path,method,body,t)}catch(e){if(e.code!==401)throw e;t=await token(true);return request(path,method,body,t)}
}
const eq=(k,v)=>k+'=eq.'+encodeURIComponent(String(v));
const query=(...parts)=>[eq('user_id',owner()),...parts].join('&');
const cond=(d,rev=d.cloud.revision)=>query(eq('slot',d.cloud.slot),eq('document_id',d.id),eq('revision',rev));
const content=d=>JSON.stringify([d.name,d.mode,d.data]);
const payload=d=>({document_id:d.id,name:d.name,mode:d.mode,data:d.data});
const get=id=>drafts.find(d=>d.id===id);
function persist(next){if(!writeDrafts(next,true))throw Error('Penyimpanan lokal penuh. Backup draft dan kosongkan ruang.');if(!current)drawDrafts()}
function replace(id,d){persist(drafts.map(x=>x.id===id?d:x))}
function remoteDoc(r){
  const safe=normalizeBackup({mode:r.mode,name:r.name,data:r.data});
  // Preserve the active sheet, plus the normalized v1.6 formatting and dimensions.
  if(safe.mode==='excel')safe.data.sheetIndex=Math.max(0,Math.min(safe.data.sheets.length-1,Number(r.data.sheetIndex)||0));
  return {...safe,id:r.document_id,updated:Date.parse(r.updated_at)||Date.now(),cloud:{owner:owner(),slot:r.slot,revision:r.revision,dirty:false}};
}
function conflict(d){if(!d.cloud.conflict)replace(d.id,{...d,cloud:{...d.cloud,conflict:true}})}
async function list(){return await api(query('select=*','order=slot.asc'))}
function ack(snapshot,row){
  const d=get(snapshot.id);if(!d)return;
  replace(d.id,{...d,cloud:{owner:owner(),slot:row.slot,revision:row.revision,dirty:content(d)!==content(snapshot)}});
}
async function push(d){
  const snap=clone(d);
  const result=await api(cond(snap),'PATCH',payload(snap));
  if(result?.length===1)ack(snap,result[0]);else if(get(d.id))conflict(get(d.id));
}
async function syncCore(){
  if(current&&!flush())throw Error('Draft belum tersimpan.');
  const rows=await list();
  for(const d of owned().slice()){
    const local=get(d.id);if(!local)continue;
    const row=rows.find(r=>r.document_id===d.id&&r.slot===d.cloud.slot);
    if(!row){conflict(local);continue}
    if(String(row.revision)!==String(local.cloud.revision)){
      if(local.cloud.dirty||local.cloud.conflict){if(content(local)===content({name:row.name,mode:row.mode,data:row.data})){ack(local,row)}else conflict(local)}
      else if(current!==local.id)replace(local.id,remoteDoc(row));
      // Never replace an open editor; a later edit will trigger a revision conflict.
    }else if(local.cloud.dirty&&!local.cloud.conflict)await push(local);
  }
  // A conflicting old occupant stays cached until the user resolves it.
  for(const row of rows){
    if(owned().some(d=>d.cloud.slot===row.slot||d.id===row.document_id))continue;
    if(get(row.document_id)){
      const d=get(row.document_id);
      if(!d.cloud){if(content(d)===content({name:row.name,mode:row.mode,data:row.data}))ack(d,row);else if(current!==d.id)replace(d.id,{...d,cloud:{owner:owner(),slot:row.slot,revision:row.revision,dirty:true,conflict:true}})}
    }else persist([remoteDoc(row),...drafts]);
  }
  lastSync=Date.now();status='Sync '+new Date(lastSync).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});
}
async function run(fn,notify=false){
  if(busy)return;
  if(!navigator.onLine){if(notify)toast('Offline. Perubahan favorit tetap tersimpan lokal.');render();return}
  busy=true;render();
  try{await fn()}catch(e){status='Sync gagal: '+e.message;if(notify)toast(status)}
  finally{busy=false;if(!current)drawDrafts();render()}
}
function sync(manual=false){if(!owner())return;return run(syncCore,manual)}
async function star(id){
  const d=get(id);if(!d||d.cloud)return;
  if(!owner()){$('cloudLogin').click();return}
  await run(async()=>{
    await syncCore();
    if(get(id)?.cloud)return;
    if(owned().length>=4)throw Error('4 slot cloud sudah penuh.');
    const rows=await list(),slot=[1,2,3,4].find(s=>!rows.some(r=>r.slot===s)&&!owned().some(x=>x.cloud.slot===s));
    if(!slot)throw Error('4 slot cloud sudah penuh.');
    const snap=clone(get(id));
    const result=await api('','POST',{...payload(snap),user_id:owner(),slot});
    if(result?.length!==1)throw Error('Favorit belum terkonfirmasi.');
    ack(snap,result[0]);status='Favorit tersimpan';toast('★ Favorit tersimpan ke cloud');
  },true)
}
async function remove(id,keep){
  if(!owner())return toast('Login kembali.');
  const d=get(id);if(!d?.cloud)return;
  if(keep&&localCount()>=MAX_DRAFTS)return toast('10 slot lokal penuh. Kosongkan satu slot dulu.');
  if(!confirm(keep?'Hapus bintang? Salinan cloud dihapus, draft tetap lokal.':'Hapus favorit dari perangkat dan cloud?'))return;
  await run(async()=>{
    const fresh=get(id);if(fresh.cloud.conflict)throw Error('Selesaikan konflik terlebih dahulu.');
    const res=await api(cond(fresh),'DELETE');
    if(res?.length!==1){conflict(fresh);throw Error('Versi cloud berubah. Selesaikan konflik dulu.')}
    if(keep){const {cloud,...local}=get(id);replace(id,local)}else persist(drafts.filter(x=>x.id!==id));
    status=keep?'Dipindah ke lokal':'Favorit dihapus';toast(status)
  },true)
}
async function resolve(id){
  await run(async()=>{
    let d=get(id);if(!d?.cloud)return;
    const rows=await list(),row=rows.find(r=>r.slot===d.cloud.slot);
    if(row?.document_id===d.id){
      const choice=prompt('Konflik versi '+d.name+'. Ketik LOKAL untuk unggah versi HP ini, atau CLOUD untuk ambil versi server. Batal untuk menunda.','');
      if(!choice)return;
      if(choice.trim().toUpperCase()==='LOKAL'){
        const snap=clone(get(id));const res=await api(cond(snap,row.revision),'PATCH',payload(snap));
        if(res?.length!==1)throw Error('Versi server berubah lagi, coba ulangi.');ack(snap,res[0])
      }else if(choice.trim().toUpperCase()==='CLOUD'){if(confirm('Ganti versi lokal dengan versi cloud? Perubahan lokal konflik akan hilang.'))replace(id,remoteDoc(row))}
      else toast('Ketik LOKAL atau CLOUD.');
    }else{
      const choice=prompt('Favorit ini sudah dihapus atau slot diisi file lain di cloud. Ketik LOKAL untuk menyelamatkan sebagai draft lokal (perlu slot kosong), atau HAPUS untuk membuang salinan ini.','');
      if(!choice)return;
      if(choice.trim().toUpperCase()==='LOKAL'){if(localCount()>=MAX_DRAFTS)throw Error('Slot lokal penuh. Backup JSON terlebih dahulu.');const {cloud,...local}=d;replace(id,local)}
      else if(choice.trim().toUpperCase()==='HAPUS'&&confirm('Hapus salinan lokal ini?'))persist(drafts.filter(x=>x.id!==id));
    }
    await syncCore();
  },true)
}
$('cloudLogin').onclick=()=>{$('cloudError').textContent='';$('cloudDialog').showModal()};
$('cloudCancel').onclick=()=>{$('cloudPassword').value='';$('cloudDialog').close()};
$('cloudForm').onsubmit=async e=>{
  e.preventDefault();const email=$('cloudEmail').value.trim(),password=$('cloudPassword').value;
  $('cloudSubmit').disabled=true;$('cloudError').textContent='Login…';
  try{
    const s=await request('/auth/v1/token?grant_type=password','POST',{email,password});
    if(drafts.some(d=>d.cloud&&d.cloud.owner!==s.user.id))throw Error('Ada favorit akun lain di perangkat. Login dengan akun lama agar draft tidak tercampur.');
    sessionSave({...s,expires_at:Date.now()/1000+(s.expires_in||3600)});
    $('cloudDialog').close();status='Login berhasil';drawDrafts();await sync(true)
  }catch(e){$('cloudError').textContent=e.message}finally{$('cloudPassword').value='';$('cloudSubmit').disabled=false}
};
$('cloudLogout').onclick=async()=>{
  if(busy)return;
  if(!confirm('Keluar dari Bunny Cloud? Favorit disembunyikan sampai kamu login kembali. Draft lokal tetap tersedia.'))return;
  if(navigator.onLine){await sync();if(busy)return}
  if(owned().some(d=>d.cloud.dirty)&&!confirm('Ada perubahan favorit belum sync. Tetap keluar? Salinan tetap ada di perangkat.'))return;
  sessionSave(null);status='Belum login';drawDrafts()
};
$('cloudSync').onclick=()=>sync(true);
window.bunnyCloud={owner,busy:()=>busy,render,schedule,action:(a,id)=>a==='star'?(get(id)?.cloud?remove(id,true):star(id)):a==='resolve'?resolve(id):remove(id,false)};
window.addEventListener('online',()=>{render();sync()});window.addEventListener('offline',render);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(document.visibilityState==='visible'&&owner()&&navigator.onLine)sync()},30000);
drawDrafts();if(owner())sync();
})();
