// Isi URL dan anon/public key dari Supabase Project Settings > API.
const SUPABASE_URL = "https://reljoxlyefbbavuzcydt.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable__tguoGrjw19gwwdRI8-Few_AwHLsyfS";
const BUCKETS = [
 {id:"bucket-akademik",desc:"Penyimpanan data mahasiswa",folders:["Data_Mahasiswa","Data_Nilai","Kartu_Rencana_Studi","Transkrip_Nilai"]},
 {id:"bucket-dosen",desc:"Penyimpanan data dosen",folders:["Data_Dosen","RPS","Materi_Pengajaran"]},
 {id:"bucket-materi",desc:"Penyimpanan materi perkuliahan",folders:["Materi_Kuliah","Modul","Presentasi"]},
 {id:"bucket-administrasi",desc:"Dokumen administrasi",folders:["Surat_Masuk","Surat_Keluar","Keuangan"]},
 {id:"bucket-arsip",desc:"Penyimpanan arsip akademik",folders:["Arsip_Nilai","Arsip_Kelulusan","Arsip_Lama"]}
];
const $=id=>document.getElementById(id);
let client=null,activeBucket=null,currentPath="",items=[];
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2800)}
function configured(){return SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("ISI_") && !SUPABASE_ANON_KEY.includes("ISI_")}
function renderNav(){
 $("bucketNav").innerHTML=BUCKETS.map(b=>`<button class="bucket-link ${activeBucket===b.id?"selected":""}" data-bucket="${b.id}"><span class="bucket-icon">▣</span><span>${b.id}</span><small>›</small></button>`).join("");
 document.querySelectorAll("[data-bucket]").forEach(btn=>btn.onclick=()=>selectBucket(btn.dataset.bucket));
 $("bucketCount").textContent=BUCKETS.length;
}
function selectBucket(id){activeBucket=id;currentPath="";$("bucketTitle").textContent=id;$("bucketDescription").textContent=BUCKETS.find(b=>b.id===id).desc;$("activeBucketLabel").textContent=id;renderNav();loadItems()}
function pathFor(name){return currentPath?currentPath+"/"+name:name}
function isFolder(obj){return obj.id===null || obj.metadata===null}
async function loadItems(){
 if(!client||!activeBucket){$("fileGrid").innerHTML='<div class="empty">Pilih bucket untuk melihat isi penyimpanan.</div>';return}
 $("breadcrumb").textContent="/"+activeBucket+(currentPath?"/"+currentPath:"");
 const {data,error}=await client.storage.from(activeBucket).list(currentPath,{limit:200,sortBy:{column:"name",order:"asc"}});
 if(error){toast("Gagal memuat: "+error.message);return}
 items=data||[];renderItems()
}
function renderItems(){
 const q=$("searchInput").value.trim().toLowerCase();
 const filtered=items.filter(x=>x.name.toLowerCase().includes(q));
 $("fileCount").textContent=items.filter(x=>!isFolder(x)).length;$("itemCount").textContent=filtered.length+" item";
 if(!filtered.length){$("fileGrid").innerHTML='<div class="empty">Belum ada file atau folder yang cocok. Buat folder atau unggah file.</div>';return}
 $("fileGrid").innerHTML=filtered.map(x=>{
  const folder=isFolder(x),ext=(x.name.split(".").pop()||"FILE").toUpperCase().slice(0,4);
  return `<div class="file-card"><div class="file-symbol">${folder?"DIR":ext}</div><div class="file-meta"><b title="${escapeHtml(x.name)}">${escapeHtml(x.name)}</b><small>${folder?"Folder":"Dokumen"}</small></div><div class="file-actions">${folder?`<button class="icon-btn" title="Buka folder" data-open="${encodeURIComponent(x.name)}">↗</button>`:`<button class="icon-btn" title="Lihat/unduh" data-download="${encodeURIComponent(x.name)}">↓</button>`}<button class="icon-btn" title="Hapus" data-delete="${encodeURIComponent(x.name)}" data-folder="${folder}">×</button></div></div>`
 }).join("");
 document.querySelectorAll("[data-open]").forEach(b=>b.onclick=()=>{currentPath=pathFor(decodeURIComponent(b.dataset.open));loadItems()});
 document.querySelectorAll("[data-download]").forEach(b=>b.onclick=()=>downloadFile(decodeURIComponent(b.dataset.download)));
 document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>deleteItem(decodeURIComponent(b.dataset.delete),b.dataset.folder==="true"));
}
function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
async function uploadFiles(files){
 if(!activeBucket||!client)return toast("Pilih bucket dan konfigurasi Supabase terlebih dahulu.");
 const allowed=["pdf","docx","xlsx","jpg","jpeg"];
 for(const f of files){
  const ext=f.name.split(".").pop().toLowerCase();
  if(!allowed.includes(ext)){toast("Format tidak didukung: "+f.name);continue}
  const dest=pathFor(f.name);
  const {error}=await client.storage.from(activeBucket).upload(dest,f,{upsert:false});
  if(error)toast("Gagal upload "+f.name+": "+error.message);else toast("Berhasil upload: "+f.name);
 }
 loadItems()
}
async function createFolder(){
 if(!activeBucket||!client)return toast("Konfigurasi Supabase terlebih dahulu.");
 const name=prompt("Nama folder baru (tanpa garis miring):");
 if(!name)return;if(name.includes("/")||name==="."||name==="..")return toast("Nama folder tidak valid.");
 const marker=pathFor(name)+"/.folder";
 const {error}=await client.storage.from(activeBucket).upload(marker,new Blob(["folder"],{type:"text/plain"}),{upsert:true,contentType:"text/plain"});
 if(error)toast("Gagal membuat folder: "+error.message);else toast("Folder berhasil dibuat.");
 loadItems()
}
async function downloadFile(name) {
  try {
    const { data, error } = await client.storage
      .from(activeBucket)
      .createSignedUrl(pathFor(name), 60);

    if (error) {
      return toast("Gagal membuat link: " + error.message);
    }

    const response = await fetch(data.signedUrl);

    if (!response.ok) {
      throw new Error("File gagal diambil dari Supabase.");
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = name;

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 10000);

    toast("File berhasil diunduh: " + name);

  } catch (error) {
    toast("Download gagal: " + error.message);
    console.error(error);
  }
}
async function deleteItem(name,folder){
 if(!confirm("Hapus "+name+"?"))return;
 const target=pathFor(name);
 let paths=[target];
 if(folder){
  const {data,error}=await client.storage.from(activeBucket).list(target,{limit:1000});
  if(error)return toast(error.message);
  paths=(data||[]).filter(x=>x.name!==".emptyFolderPlaceholder").map(x=>target+"/"+x.name);
  paths.push(target+"/.folder");
 }
 const {error}=await client.storage.from(activeBucket).remove(paths);
 if(error)toast("Gagal menghapus: "+error.message);else toast("Item berhasil dihapus.");
 loadItems()
}
$("fileInput").addEventListener("change",e=>{uploadFiles([...e.target.files]);e.target.value=""});
$("newFolderBtn").onclick=createFolder;$("searchInput").oninput=renderItems;
$("refreshBtn").onclick=()=>activeBucket?loadItems():toast("Pilih bucket terlebih dahulu.");
const dz=$("dropZone");
["dragenter","dragover"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.add("drag")}));
["dragleave","drop"].forEach(ev=>dz.addEventListener(ev,e=>{e.preventDefault();dz.classList.remove("drag")}));
dz.addEventListener("drop",e=>uploadFiles([...e.dataTransfer.files]));
if(configured()){client=window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);$("connectionStatus").textContent="Supabase siap dikonfigurasi";$("connectionStatus").style.color="#087f70"}
else{$("connectionStatus").textContent="Atur kredensial Supabase";toast("Isi URL dan anon key Supabase di app.js, lalu deploy ulang.")}
renderNav();selectBucket(BUCKETS[0].id);
