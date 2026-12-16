const STORAGE_KEY = "origincheck_products_v1";
const ACTIVITY_KEY = "origincheck_activity_v1";
const $ = (id) => document.getElementById(id);
const demoProducts = [
 {id:"OC-IPH16-001",name:"iPhone 16 Pro",brand:"Apple",category:"Electronics",serial:"OC-IPH16-001",origin:"China",importDate:"2026-01-14",importer:"Lanka Digital Imports (Demo)",batch:"APL-16P-01",certificate:"DEMO-INV-1001",notes:"Sample training record.",status:"verified",createdAt:Date.now()-500000},
 {id:"OC-SAM-S25-002",name:"Galaxy S25",brand:"Samsung",category:"Electronics",serial:"OC-SAM-S25-002",origin:"South Korea",importDate:"2026-02-02",importer:"Metro Tech Traders (Demo)",batch:"SAM-S25-02",certificate:"DEMO-INV-1002",notes:"Sample training record.",status:"verified",createdAt:Date.now()-400000},
 {id:"OC-SONY-XM-003",name:"WH-1000XM6 Headphones",brand:"Sony",category:"Electronics",serial:"OC-SONY-XM-003",origin:"Malaysia",importDate:"2026-02-20",importer:"Audio World (Demo)",batch:"SONY-XM-03",certificate:"DEMO-INV-1003",notes:"Sample record flagged for review.",status:"flagged",createdAt:Date.now()-300000}
];
function load(key,fallback){try{const x=JSON.parse(localStorage.getItem(key));return x??fallback}catch{return fallback}}
function save(key,data){localStorage.setItem(key,JSON.stringify(data))}
let products=load(STORAGE_KEY,demoProducts);
if(!localStorage.getItem(STORAGE_KEY))save(STORAGE_KEY,products);
let activity=load(ACTIVITY_KEY,[]);
let lastQrData="";
let scanner=null;
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function go(view){document.querySelectorAll(".view").forEach(v=>v.classList.remove("active"));$("view-"+view).classList.add("active");document.querySelectorAll(".nav-link[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===view));$("pageName").textContent=({overview:"Overview",verify:"Verify a product",catalog:"Product registry",register:"Register product",activity:"Verification activity",about:"About this demo"})[view];$("sidebar").classList.remove("open");if(view==="overview")renderOverview();if(view==="catalog")renderCatalog();if(view==="activity")renderActivity();window.scrollTo({top:0,behavior:"smooth"})}
document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.view)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));
function renderOverview(){
 $("statProducts").textContent=products.length;
 $("statVerified").textContent=products.filter(p=>p.status==="verified").length;
 $("statFlagged").textContent=products.filter(p=>p.status==="flagged").length;
 $("statChecks").textContent=activity.length;
 $("recentProducts").innerHTML=products.slice().sort((a,b)=>b.createdAt-a.createdAt).slice(0,4).map(p=>`<div class="recent-item"><div class="product-thumb">${escapeHtml(p.brand.slice(0,1).toUpperCase())}</div><div><b>${escapeHtml(p.name)}</b><small>${escapeHtml(p.serial)}</small></div><span class="status-pill ${p.status==="verified"?"status-verified":"status-flagged"}">${p.status==="verified"?"Verified":"Flagged"}</span></div>`).join("")||'<p class="muted">No products registered yet.</p>';
}
function renderCatalog(){
 const q=($("catalogSearch").value||"").toLowerCase(),f=$("statusFilter").value;
 const rows=products.filter(p=>(f==="all"||p.status===f)&&[p.name,p.brand,p.serial,p.origin,p.importer].join(" ").toLowerCase().includes(q));
 $("catalogBody").innerHTML=rows.map(p=>`<tr><td><div class="table-product"><div class="product-thumb">${escapeHtml(p.brand.slice(0,1).toUpperCase())}</div><div><b>${escapeHtml(p.name)}</b><div class="muted">${escapeHtml(p.brand)} · ${escapeHtml(p.category)}</div></div></div></td><td>${escapeHtml(p.serial)}</td><td>${escapeHtml(p.origin)}</td><td>${escapeHtml(p.importer)}</td><td><span class="status-pill ${p.status==="verified"?"status-verified":"status-flagged"}">${p.status==="verified"?"Verified":"Flagged"}</span></td><td><button data-inspect="${escapeHtml(p.serial)}">View</button></td></tr>`).join("");
 $("catalogEmpty").classList.toggle("hidden",rows.length>0);
 document.querySelectorAll("[data-inspect]").forEach(b=>b.addEventListener("click",()=>{go("verify");$("serialInput").value=b.dataset.inspect;verify(b.dataset.inspect)}));
}
$("catalogSearch").addEventListener("input",renderCatalog);$("statusFilter").addEventListener("change",renderCatalog);
function addActivity(serial,result){activity.unshift({serial,result,time:Date.now()});activity=activity.slice(0,100);save(ACTIVITY_KEY,activity)}
function verify(serial){
 const clean=serial.trim().toUpperCase();if(!clean)return;
 const p=products.find(x=>x.serial.toUpperCase()===clean||x.id.toUpperCase()===clean);
 const prior=activity.filter(a=>a.serial===clean).length;
 addActivity(clean,p?(p.status==="verified"?"verified":"flagged"):"not-found");
 $("resultPlaceholder").classList.add("hidden");$("resultCard").classList.remove("hidden");
 let cls=p?(p.status==="verified"?"":"flagged"):"unknown";
 let heading=p?(p.status==="verified"?"Record found":"Record flagged for review"):"No matching record";
 let desc=p?(p.status==="verified"?"This serial number matches a product record in the demo registry.":"This record has been flagged by the registry administrator. Further checks are required."):"This serial number is not registered in the current demo database.";
 $("resultCard").innerHTML=`<div class="result-banner ${cls}"><span class="result-check">${p?(p.status==="verified"?"✓":"!"):"?"}</span><div><b>${heading}</b><small>${desc}</small></div></div><div class="result-content">${p?`<p class="eyebrow">REGISTERED PRODUCT</p><h3>${escapeHtml(p.name)}</h3><p class="serial">${escapeHtml(p.serial)}</p><div class="detail-grid"><div><small>BRAND</small><b>${escapeHtml(p.brand)}</b></div><div><small>CATEGORY</small><b>${escapeHtml(p.category)}</b></div><div><small>COUNTRY OF ORIGIN</small><b>${escapeHtml(p.origin)}</b></div><div><small>IMPORTER</small><b>${escapeHtml(p.importer)}</b></div><div><small>IMPORT DATE</small><b>${escapeHtml(p.importDate||"Not provided")}</b></div><div><small>BATCH NUMBER</small><b>${escapeHtml(p.batch||"Not provided")}</b></div><div><small>CERTIFICATE REFERENCE</small><b>${escapeHtml(p.certificate||"Not provided")}</b></div><div><small>PREVIOUS LOOKUPS</small><b>${prior}</b></div></div>`:`<p class="muted">No product details are available for <b>${escapeHtml(clean)}</b>. Check the serial number or contact the seller/importer for supporting evidence.</p>`}<div class="result-disclaimer">OriginCheck only compares the entered details with records stored in this demo application. A matching record is not proof that the physical product is genuine. Confirm with the manufacturer or an authorized importer.</div></div>`;
 renderOverview();
}
$("verifyForm").addEventListener("submit",e=>{e.preventDefault();verify($("serialInput").value)});
$("registerForm").addEventListener("submit",e=>{
 e.preventDefault();const d=Object.fromEntries(new FormData(e.currentTarget).entries());
 d.serial=d.serial.trim().toUpperCase();if(products.some(p=>p.serial.toUpperCase()===d.serial)){toast("That serial number is already registered.");return}
 d.id=d.serial;d.status="verified";d.createdAt=Date.now();products.unshift(d);save(STORAGE_KEY,products);
 const qrPayload=JSON.stringify({app:"OriginCheck",id:d.id,serial:d.serial});lastQrData=qrPayload;
 $("qrcode").innerHTML="";$("qrPlaceholder").classList.add("hidden");$("qrOutput").classList.remove("hidden");
 if(window.QRCode){new QRCode($("qrcode"),{text:qrPayload,width:180,height:180,colorDark:"#101827",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.H});$("qrProductName").textContent=d.name;$("qrSerial").textContent=d.serial}else{$("qrcode").textContent="QR library unavailable. Check internet connection."}
 e.currentTarget.reset();toast("Product registered and QR generated.");renderOverview();
});
$("downloadQr").addEventListener("click",()=>{const img=$("qrcode").querySelector("img")||$("qrcode").querySelector("canvas");if(!img){toast("QR code is not ready.");return}const url=img.tagName==="IMG"?img.src:img.toDataURL("image/png");const a=document.createElement("a");a.href=url;a.download="origincheck-qr.png";a.click()});
function renderActivity(){
 $("activityList").innerHTML=activity.map(a=>`<div class="activity-row"><div class="activity-symbol">⌕</div><div><b>${escapeHtml(a.serial)}</b><small>${new Date(a.time).toLocaleString()}</small></div><span class="status-pill ${a.result==="verified"?"status-verified":a.result==="flagged"?"status-flagged":""}">${a.result==="verified"?"Record found":a.result==="flagged"?"Flagged":"Not found"}</span></div>`).join("");
 $("activityEmpty").classList.toggle("hidden",activity.length>0);
}
$("clearActivity").addEventListener("click",()=>{if(confirm("Clear all verification history in this browser?")){activity=[];save(ACTIVITY_KEY,activity);renderActivity();renderOverview();toast("Activity history cleared.")}});
$("scanBtn").addEventListener("click",async()=>{
 if(!window.Html5Qrcode){toast("Camera scanner library could not load. Enter the serial number manually.");return}
 if(scanner){try{await scanner.stop();scanner.clear()}catch{}scanner=null;$("scanBtn").textContent="Open camera scanner";return}
 scanner=new Html5Qrcode("reader");
 try{await scanner.start({facingMode:"environment"},{fps:10,qrbox:{width:220,height:220}},decoded=>{
   let serial=decoded;try{const data=JSON.parse(decoded);serial=data.serial||data.id||decoded}catch{}
   $("serialInput").value=serial;scanner.stop().then(()=>{scanner.clear();scanner=null;$("scanBtn").textContent="Open camera scanner";verify(serial)}).catch(()=>verify(serial));
 },()=>{});$("scanBtn").textContent="Stop camera scanner"}
 catch(err){scanner=null;toast("Camera could not start. Allow camera access or use HTTPS/localhost.");}
});
renderOverview();
