(function () {
const WA_NUMBER = '919493303939';
// ---------- DATA ----------
const SERVICES = [
{ title: 'Telemedicine', desc: 'Consult qualified doctors from home.', cta: 'Book Now →', nav: 'telemedicine', icon: 'video', color: 'blue' },
{ title: 'Pharmacy', desc: 'Genuine medicines with home delivery.', cta: 'Order Now →', nav: 'pharmacy', icon: 'pill', color: 'green' },
{ title: 'Health Packages', desc: 'Preventive health checkups for all ages.', cta: 'View Packages →', nav: 'packages', icon: 'heart-pulse', color: 'blue' },
{ title: 'Home Healthcare', desc: 'Nursing, post-operative care and elderly care.', cta: 'Know More →', booking: 'Home Healthcare (Nursing / Elderly Care)', icon: 'home', color: 'green' },
{ title: 'Diet & Nutrition', desc: 'Personalized diet plans for better health.', cta: 'Consult Now →', booking: 'Diet & Nutrition Consultation (Dr. Meena)', icon: 'salad', color: 'blue' },
{ title: 'Medical Camps', desc: 'Free medical camps in villages and communities.', cta: 'Request a Camp →', nav: 'camps', icon: 'tent', color: 'green' },
{ title: 'Post-Operative Care', desc: 'Rehabilitation and recovery programs.', cta: 'Know More →', booking: 'Post-Operative Care & Rehabilitation', icon: 'activity', color: 'blue' },
{ title: 'Preventive Care', desc: 'Regular checkups and early detection.', cta: 'Check Plans →', nav: 'packages', icon: 'shield-plus', color: 'green' },
{ title: 'Special Programs', desc: 'PCOD, Diabetes, Cardiac, Infertility and more.', cta: 'Explore →', nav: 'programs', icon: 'sparkles', color: 'blue' }
];
const PROGRAMS = [
{ title: 'PCOD / PCOS Care', icon: 'flower-2', accent: 'pink', points: ['Hormonal balance', 'Diet & lifestyle', 'Weight management', 'Regular follow-up'] },
{ title: 'Infertility Support', icon: 'heart-handshake', accent: 'blue', points: ['Preconception care', 'Fertility health check', 'Diet & lifestyle guidance', 'Emotional support'] },
{ title: 'Diabetes Care', icon: 'droplet', accent: 'green', points: ['Blood sugar control', 'Diet & exercise plans', 'Regular monitoring', 'Complication prevention'] },
{ title: 'Cardiac Health', icon: 'heart-pulse', accent: 'rose', points: ['Risk assessment', 'Lifestyle modification', 'Heart health packages', 'Regular follow-up'] },
{ title: 'General Health', icon: 'shield-check', accent: 'blue', points: ['Complete health checkups', 'Nutrition guidance', 'Preventive screening', 'For all age groups'] },
{ title: 'Post-Operative Rehabilitation', icon: 'accessibility', accent: 'green', points: ['Faster recovery', 'Physiotherapy support', 'Home care services', 'Personalized plans'] }
];
const DOCTORS = [
{ id: 'rammurthy', name: 'Dr. Rammurthy', role: 'General Physician', sub: 'Founder & CEO', initials: 'DR', icon: 'stethoscope', accent: 'blue' },
{ id: 'priya', name: 'Dr. Priya', role: 'Gynecology & Obstetrics', sub: 'Women & Maternal Care', initials: 'DP', icon: 'heart', accent: 'green' },
{ id: 'sreedhar', name: 'Dr. Sreedhar', role: 'Pediatrics', sub: 'Child & Adolescent Health', initials: 'DS', icon: 'baby', accent: 'blue' },
{ id: 'anitha', name: 'Dr. Anitha', role: 'Diabetologist', sub: 'Diabetes & Metabolic Care', initials: 'DA', icon: 'droplet', accent: 'green' },
{ id: 'karthik', name: 'Dr. Karthik', role: 'Cardiologist', sub: 'Heart & Preventive Cardiology', initials: 'DK', icon: 'heart-pulse', accent: 'blue' },
{ id: 'meena', name: 'Dr. Meena', role: 'Nutrition & Dietetics', sub: 'Clinical Diet & Lifestyle', initials: 'DM', icon: 'apple', accent: 'green' }
];
const SYMPTOM_MATCH = {
fever: { name: 'Dr. Rammurthy', role: 'General Physician • Founder & CEO' },
sugar: { name: 'Dr. Anitha', role: 'Diabetologist • Diabetes & Metabolic Care' },
heart: { name: 'Dr. Karthik', role: 'Cardiologist • Heart & Preventive Cardiology' },
women: { name: 'Dr. Priya', role: 'Gynecology & Obstetrics • PCOD & Women Care' },
child: { name: 'Dr. Sreedhar', role: 'Pediatrics • Child & Adolescent Health' },
diet: { name: 'Dr. Meena', role: 'Nutrition & Dietetics • Clinical Diet Plans' }
};
const PACKAGES = [
{ id: 'basic', name: 'Basic Health Checkup', price: '₹999', tags: ['All', 'Men Health', 'Women Health'], tests: 'CBC, Sugar, BP, Lipid Profile, LFT, RFT, Urine Analysis', badge: 'Popular' },
{ id: 'diabetes', name: 'Diabetes Package', price: '₹1,999', tags: ['All', 'Diabetes', 'Men Health', 'Senior Citizens'], tests: 'HbA1c, FBS, PPBS, Lipid Profile, LFT, RFT, Urine, ECG', badge: 'Sugar Care' },
{ id: 'cardiac', name: 'Cardiac Package', price: '₹2,499', tags: ['All', 'Cardiac', 'Men Health', 'Senior Citizens'], tests: 'ECG, 2D Echo (if required), Lipid Profile, Sugar, CBC', badge: 'Heart Care' },
{ id: 'women', name: 'Women Health Package', price: '₹2,999', tags: ['All', 'Women Health'], tests: 'CBC, Hormonal Profile, Thyroid, Vitamin D, B12, USG (if required)', badge: 'Women Care' },
{ id: 'senior', name: 'Senior Citizen Package', price: '₹2,499', tags: ['All', 'Senior Citizens', 'Diabetes', 'Cardiac'], tests: 'CBC, Sugar, Lipid, LFT, RFT, Thyroid, ECG, Urine Analysis', badge: 'Elder Care' },
{ id: 'executive', name: 'Executive Package', price: '₹4,999', tags: ['All', 'Men Health', 'Women Health', 'Cardiac', 'Diabetes'], tests: 'Complete Health Screening With Specialist Consultation', badge: 'Comprehensive' }
];
const PHARMACY_CATEGORIES = [
{ name: 'Prescription Medicines', icon: 'file-text' },
{ name: 'Over the Counter (OTC)', icon: 'pill' },
{ name: 'Healthcare Products', icon: 'heart-pulse' },
{ name: 'Personal Care', icon: 'sparkles' },
{ name: 'Baby Care', icon: 'baby' },
{ name: 'Diabetes Care', icon: 'droplet' },
{ name: 'Ayurveda & Wellness', icon: 'leaf' },
{ name: 'Medical Devices', icon: 'thermometer' }
];
const MEDICINES = [
{ id: 'm1', name: 'Paracetamol 650mg Strip', category: 'Over the Counter (OTC)', note: 'Fever & pain relief' },
{ id: 'm2', name: 'Metformin 500mg Tablets', category: 'Diabetes Care', note: 'Prescription required' },
{ id: 'm3', name: 'Blood Glucose Test Strips (50s)', category: 'Diabetes Care', note: 'Home sugar monitoring' },
{ id: 'm4', name: 'Digital BP Monitor', category: 'Medical Devices', note: 'Automatic upper-arm monitor' },
{ id: 'm5', name: 'Vitamin D3 + Calcium Capsules', category: 'Healthcare Products', note: 'Bone & immunity support' },
{ id: 'm6', name: 'Prescription Refill Pack', category: 'Prescription Medicines', note: 'Monthly chronic care pack' },
{ id: 'm7', name: 'Gentle Baby Lotion & Care Kit', category: 'Baby Care', note: 'Pediatrician-friendly' },
{ id: 'm8', name: 'Ashwagandha & Chyawanprash', category: 'Ayurveda & Wellness', note: 'Daily wellness & stamina' },
{ id: 'm9', name: 'Antiseptic Hand & Skin Wash', category: 'Personal Care', note: 'Daily hygiene care' },
{ id: 'm10', name: 'Infrared Digital Thermometer', category: 'Medical Devices', note: 'Fast contactless reading' },
{ id: 'm11', name: 'ORS Electrolyte Sachets (Pack of 10)', category: 'Over the Counter (OTC)', note: 'Instant hydration' },
{ id: 'm12', name: 'Daily Multivitamin & Omega-3', category: 'Healthcare Products', note: 'Complete family nutrition' }
];
// ---------- STATE ----------
let currentPage = 'home';
let currentLang = 'en';
let activePackageFilter = 'All';
let activePharmacyCat = 'All';
let pharmacySearchTerm = '';
let cart = {};
let uploadedRxName = '';
let leafletMap = null;
let toastTimer = null;
let currentRecommendedPkg = PACKAGES[0];
let currentMatchedDoc = SYMPTOM_MATCH.fever;
try {
const savedCart = localStorage.getItem('mediyodha_demo_cart');
if (savedCart) cart = JSON.parse(savedCart) || {};
} catch (e) {}
function saveCart() {
try { localStorage.setItem('mediyodha_demo_cart', JSON.stringify(cart)); } catch (e) {}
}
function showToast(msg) {
const el = document.getElementById('toast');
el.textContent = msg;
el.classList.remove('hidden');
if (toastTimer) clearTimeout(toastTimer);
toastTimer = setTimeout(() => el.classList.add('hidden'), 3200);
}
function refreshIcons() {
if (window.lucide && typeof window.lucide.createIcons === 'function') {
window.lucide.createIcons();
}
}
// ---------- BILINGUAL TOGGLE (EN / తెలుగు) ----------
function applyLanguage() {
const isTe = currentLang === 'te';
document.getElementById('langToggleLabel').textContent = isTe ? 'English' : 'తెలుగు';
document.getElementById('brandTagline').textContent = isTe
? 'ప్రజల ఆరోగ్యం. మా లక్ష్యం.'
: 'People Care. Your Health. Our Mission.';
document.getElementById('heroTitle').innerHTML = isTe
? 'మీ ఇంటి వద్దకే,<br class="hidden sm:inline" /><span class="text-medblue-600">పూర్తి వైద్య సేవలు</span>'
: 'Complete Healthcare,<br class="hidden sm:inline" /><span class="text-medblue-600">Closer to You</span>';
document.getElementById('ctaConsult').textContent = isTe ? 'డాక్టర్ అపాయింట్‌మెంట్' : 'Book Consultation';
document.getElementById('ctaPharmacy').textContent = isTe ? 'మందులు ఆర్డర్ చేయండి' : 'Order Medicines';
}
// ---------- SCROLL REVEAL & COUNTERS ----------
function initRevealObserver() {
const items = document.querySelectorAll('.reveal-item');
if (!('IntersectionObserver' in window)) {
items.forEach((el) => el.classList.add('is-visible'));
return;
}
const obs = new IntersectionObserver((entries) => {
entries.forEach((entry) => {
if (entry.isIntersecting) {
entry.target.classList.add('is-visible');
obs.unobserve(entry.target);
}
});
}, { threshold: 0.12 });
items.forEach((el) => obs.observe(el));
}
function animateCounters() {
document.querySelectorAll('.stat-counter').forEach((el) => {
const target = parseInt(el.getAttribute('data-target'), 10);
if (isNaN(target)) return;
let cur = 0;
const step = Math.max(1, Math.ceil(target / 24));
const timer = setInterval(() => {
cur += step;
if (cur >= target) {
el.textContent = target;
clearInterval(timer);
} else {
el.textContent = cur;
}
}, 28);
});
}
// ---------- SMART PACKAGE FINDER ----------
function updatePackageRecommendation() {
const age = document.getElementById('finderAge').value;
const focus = document.getElementById('finderFocus').value;
const w = parseFloat(document.getElementById('finderWeight').value);
const h = parseFloat(document.getElementById('finderHeight').value);
let rec = PACKAGES[0]; // Basic
if (focus === 'executive') rec = PACKAGES[5];
else if (focus === 'women') rec = PACKAGES[3];
else if (focus === 'cardiac') rec = PACKAGES[2];
else if (focus === 'diabetes') rec = PACKAGES[1];
else if (age === 'senior') rec = PACKAGES[4];
else if (age === '45to60') rec = PACKAGES[1];
currentRecommendedPkg = rec;
document.getElementById('finderPkgName').textContent = `${rec.name} — ${rec.price}`;
document.getElementById('finderPkgTests').textContent = rec.tests;
const bmiBadge = document.getElementById('bmiBadge');
if (w > 20 && h > 90) {
const bmi = (w / ((h / 100) * (h / 100))).toFixed(1);
const status = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy' : bmi < 30 ? 'Overweight' : 'Consult Dietitian';
bmiBadge.textContent = `BMI ${bmi} (${status})`;
bmiBadge.classList.remove('hidden');
} else {
bmiBadge.classList.add('hidden');
}
}
// ---------- NAVIGATION (SEPARATE 10 PAGES) ----------
function navigateTo(pageId, shouldScroll) {
const validPages = ['home', 'about', 'services', 'programs', 'telemedicine', 'pharmacy', 'camps', 'doctors', 'packages', 'contact'];
if (!validPages.includes(pageId)) pageId = 'home';
currentPage = pageId;
document.querySelectorAll('.page-section').forEach((sec) => {
sec.classList.toggle('active', sec.id === 'page-' + pageId);
});
document.querySelectorAll('.nav-btn[data-nav]').forEach((btn) => {
const isActive = btn.getAttribute('data-nav') === pageId;
btn.classList.toggle('active', isActive);
if (isActive && shouldScroll !== false && btn.scrollIntoView) {
btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}
});
if (shouldScroll !== false) {
window.scrollTo({ top: 0, behavior: 'smooth' });
}
if (pageId === 'contact') {
setTimeout(initOrResizeMap, 120);
}
}
// ---------- MAP (KAKINADA) ----------
function initOrResizeMap() {
const mapEl = document.getElementById('kakinadaMap');
if (!mapEl || typeof window.L === 'undefined') return;
if (!leafletMap) {
leafletMap = L.map('kakinadaMap').setView([16.9604, 82.2381], 13);
L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
attribution: 'Tiles &copy; Esri &mdash; Kakinada, Andhra Pradesh',
maxZoom: 18
}).addTo(leafletMap);
L.marker([16.9604, 82.2381]).addTo(leafletMap)
.bindPopup('<strong>Mediyodha Health Care Pvt. Ltd.</strong><br/>Kakinada, Andhra Pradesh<br/>Call/WhatsApp: 94933 03939')
.openPopup();
} else {
leafletMap.invalidateSize();
}
}
// ---------- RENDERERS ----------
function renderServices() {
const grid = document.getElementById('servicesGrid');
grid.innerHTML = SERVICES.map((s) => {
const iconBg = s.color === 'green' ? 'bg-medgreen-50 text-medgreen-600' : 'bg-medblue-50 text-medblue-600';
const btnAttr = s.nav ? `data-nav="${s.nav}"` : `data-open-booking="${s.booking}"`;
return `
<div class="lift-card bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-4">
<div>
<div class="w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center mb-4">
<i data-lucide="${s.icon}" class="w-6 h-6"></i>
</div>
<h3 class="text-lg font-extrabold text-medblue-900">${s.title}</h3>
<p class="text-sm text-slate-600 mt-1.5">${s.desc}</p>
</div>
<div>
<button type="button" ${btnAttr} class="inline-flex items-center gap-1 text-sm font-bold text-medblue-600 hover:text-medgreen-600 transition">
${s.cta}
</button>
</div>
</div>
`;
}).join('');
}
function renderPrograms() {
const grid = document.getElementById('programsGrid');
grid.innerHTML = PROGRAMS.map((p) => {
const badgeClass = p.accent === 'green'
? 'bg-medgreen-50 text-medgreen-600'
: p.accent === 'pink'
? 'bg-pink-50 text-pink-600'
: p.accent === 'rose'
? 'bg-rose-50 text-rose-600'
: 'bg-medblue-50 text-medblue-600';
const bullets = p.points.map((pt) =>
`<li class="flex items-center gap-2 text-sm text-slate-600"><i data-lucide="check" class="w-4 h-4 text-medgreen-600 shrink-0"></i><span>${pt}</span></li>`
).join('');
return `
<div class="lift-card bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between gap-5">
<div>
<div class="flex items-center gap-3 mb-4">
<div class="w-11 h-11 rounded-xl ${badgeClass} flex items-center justify-center shrink-0">
<i data-lucide="${p.icon}" class="w-5 h-5"></i>
</div>
<h3 class="text-lg font-extrabold text-medblue-900">${p.title}</h3>
</div>
<ul class="space-y-2">${bullets}</ul>
</div>
<button type="button" data-open-booking="Special Program: ${p.title}"
class="w-full bg-medblue-600 hover:bg-medblue-700 text-white font-bold text-sm py-2.5 px-4 rounded-xl transition">
Know More →
</button>
</div>
`;
}).join('');
}
function renderDoctors() {
const grid = document.getElementById('doctorsGrid');
grid.innerHTML = DOCTORS.map((d) => {
const avatarGrad = d.accent === 'green'
? 'from-medgreen-600 to-teal-700'
: 'from-medblue-600 to-medblue-800';
return `
<div class="lift-card bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm text-center flex flex-col justify-between gap-4">
<div>
<div class="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${avatarGrad} text-white flex flex-col items-center justify-center shadow-md mb-4">
<i data-lucide="${d.icon}" class="w-6 h-6 opacity-90"></i>
<span class="text-sm font-extrabold mt-0.5">${d.initials}</span>
</div>
<h3 class="text-lg font-extrabold text-medblue-900">${d.name}</h3>
<div class="text-sm font-semibold text-medblue-600 mt-0.5">${d.role}</div>
<div class="text-xs text-slate-500 mt-0.5">${d.sub}</div>
</div>
<button type="button" data-open-booking="Appointment with ${d.name} (${d.role})"
class="w-full bg-medgreen-600 hover:bg-medgreen-700 text-white font-bold text-sm py-2.5 px-4 rounded-xl transition">
Book Appointment
</button>
</div>
`;
}).join('');
}
function renderPackages() {
const grid = document.getElementById('packagesGrid');
const list = PACKAGES.filter((pkg) => activePackageFilter === 'All' || pkg.tags.includes(activePackageFilter));
grid.innerHTML = list.map((pkg) => `
<div class="lift-card bg-white rounded-2xl border border-medblue-100 p-6 shadow-sm flex flex-col justify-between gap-5">
<div>
<div class="flex items-center justify-between gap-2 mb-2">
<span class="text-[11px] font-bold uppercase tracking-wider bg-medblue-50 text-medblue-700 px-2.5 py-1 rounded-full">${pkg.badge}</span>
<span class="text-2xl font-extrabold text-medgreen-600">${pkg.price}</span>
</div>
<h3 class="text-lg font-extrabold text-medblue-900">${pkg.name}</h3>
<p class="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">${pkg.tests}</p>
</div>
<button type="button" data-open-booking="Health Package: ${pkg.name} (${pkg.price})"
class="w-full bg-medgreen-600 hover:bg-medgreen-700 text-white font-bold text-sm py-2.5 px-4 rounded-xl transition">
Book Now
</button>
</div>
`).join('');
refreshIcons();
}
function renderPharmacyCategories() {
const el = document.getElementById('pharmacyCategories');
el.innerHTML = PHARMACY_CATEGORIES.map((c) => {
const activeClass = activePharmacyCat === c.name ? 'active' : '';
return `
<button type="button" data-pharma-cat="${c.name}"
class="cat-tile ${activeClass} bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-medblue-400 transition text-left flex items-center gap-3">
<div class="w-10 h-10 rounded-xl bg-medblue-50 text-medblue-600 flex items-center justify-center shrink-0">
<i data-lucide="${c.icon}" class="w-5 h-5"></i>
</div>
<span class="text-xs sm:text-sm font-bold text-medblue-900 leading-snug">${c.name}</span>
</button>
`;
}).join('');
refreshIcons();
}
function renderMedicineCatalog() {
const grid = document.getElementById('medicineCatalog');
const q = pharmacySearchTerm.trim().toLowerCase();
const filtered = MEDICINES.filter((m) => {
const matchCat = activePharmacyCat === 'All' || m.category === activePharmacyCat;
const matchQ = !q || m.name.toLowerCase().includes(q) || m.category.toLowerCase().includes(q) || m.note.toLowerCase().includes(q);
return matchCat && matchQ;
});
document.getElementById('medResultCount').textContent = `${filtered.length} item${filtered.length === 1 ? '' : 's'} shown`;
if (!filtered.length) {
grid.innerHTML = `
<div class="col-span-full bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-2">
<div class="font-bold text-medblue-900">Not listed in demo catalog?</div>
<p class="text-xs text-slate-500">Send the medicine name directly to our Kakinada pharmacist on WhatsApp.</p>
<a href="https://wa.me/${WA_NUMBER}?text=${encodeURIComponent('Hello Mediyodha Pharmacy, I am looking for: ' + pharmacySearchTerm)}" target="_blank" rel="noopener noreferrer"
class="inline-flex items-center gap-1.5 bg-medgreen-600 text-white text-xs font-bold px-4 py-2 rounded-xl mt-2">
Ask Pharmacist on WhatsApp
</a>
</div>
`;
return;
}
grid.innerHTML = filtered.map((m) => {
const qty = cart[m.id] || 0;
return `
<div class="lift-card bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between gap-3 shadow-sm">
<div>
<span class="text-[10px] font-bold uppercase tracking-wider text-medblue-600 bg-medblue-50 px-2 py-0.5 rounded-full">${m.category}</span>
<h3 class="font-bold text-sm text-medblue-900 mt-2">${m.name}</h3>
<p class="text-xs text-slate-500 mt-0.5">${m.note}</p>
</div>
<div class="flex items-center justify-between pt-2 border-t border-slate-100">
${qty > 0 ? `
<div class="inline-flex items-center gap-2">
<button type="button" data-cart-dec="${m.id}" class="w-7 h-7 rounded-lg bg-slate-100 hover:bg-slate-200 font-bold text-slate-700">-</button>
<span class="text-xs font-extrabold text-medblue-900 w-5 text-center">${qty}</span>
<button type="button" data-cart-inc="${m.id}" class="w-7 h-7 rounded-lg bg-medblue-600 hover:bg-medblue-700 font-bold text-white">+</button>
</div>
<span class="text-[11px] font-semibold text-medgreen-600">In Order List</span>
` : `
<button type="button" data-cart-inc="${m.id}" class="w-full py-2 rounded-xl bg-medblue-50 hover:bg-medblue-600 text-medblue-700 hover:text-white text-xs font-bold transition">
+ Add to Order List
</button>
`}
</div>
</div>
`;
}).join('');
}
function updateCartUI() {
const total = Object.values(cart).reduce((sum, n) => sum + n, 0);
document.getElementById('cartCount').textContent = `${total} item${total === 1 ? '' : 's'}`;
document.getElementById('clearCartBtn').classList.toggle('hidden', total === 0);
saveCart();
}
// ---------- BOOKING MODAL ----------
function openBookingModal(serviceLabel) {
const modal = document.getElementById('bookingModal');
document.getElementById('modalTitle').textContent = serviceLabel.startsWith('Request') || serviceLabel.startsWith('Host') ? 'Medical Camp Request' : 'Book Appointment / Service';
document.getElementById('bService').value = serviceLabel;
const today = new Date().toISOString().split('T')[0];
const dateEl = document.getElementById('bDate');
if (!dateEl.value) dateEl.value = today;
document.getElementById('bookingForm').classList.remove('hidden');
document.getElementById('bookingConfirmation').classList.add('hidden');
modal.classList.remove('hidden');
refreshIcons();
}
function closeBookingModal() {
document.getElementById('bookingModal').classList.add('hidden');
}
// ---------- EVENT LISTENERS ----------
document.addEventListener('click', (e) => {
const navBtn = e.target.closest('[data-nav]');
if (navBtn) {
navigateTo(navBtn.getAttribute('data-nav'));
return;
}
const bookBtn = e.target.closest('[data-open-booking]');
if (bookBtn) {
openBookingModal(bookBtn.getAttribute('data-open-booking'));
return;
}
const pkgFilter = e.target.closest('[data-pkg-filter]');
if (pkgFilter) {
activePackageFilter = pkgFilter.getAttribute('data-pkg-filter');
document.querySelectorAll('.pkg-filter').forEach((b) => b.classList.toggle('active', b === pkgFilter));
renderPackages();
return;
}
const symChip = e.target.closest('[data-symptom]');
if (symChip) {
const key = symChip.getAttribute('data-symptom');
document.querySelectorAll('.symptom-chip').forEach((b) => b.classList.toggle('active', b === symChip));
currentMatchedDoc = SYMPTOM_MATCH[key] || SYMPTOM_MATCH.fever;
document.getElementById('matchedDocName').textContent = currentMatchedDoc.name;
document.getElementById('matchedDocRole').textContent = currentMatchedDoc.role;
return;
}
const catBtn = e.target.closest('[data-pharma-cat]');
if (catBtn) {
const picked = catBtn.getAttribute('data-pharma-cat');
activePharmacyCat = activePharmacyCat === picked ? 'All' : picked;
renderPharmacyCategories();
renderMedicineCatalog();
return;
}
const incBtn = e.target.closest('[data-cart-inc]');
if (incBtn) {
const id = incBtn.getAttribute('data-cart-inc');
cart[id] = (cart[id] || 0) + 1;
updateCartUI();
renderMedicineCatalog();
showToast('Added item to your Pharmacy order list.');
return;
}
const decBtn = e.target.closest('[data-cart-dec]');
if (decBtn) {
const id = decBtn.getAttribute('data-cart-dec');
if (cart[id] > 1) cart[id] -= 1;
else delete cart[id];
updateCartUI();
renderMedicineCatalog();
return;
}
const socialBtn = e.target.closest('[data-social]');
if (socialBtn) {
showToast(`Connect with Mediyodha on ${socialBtn.getAttribute('data-social')} — official link ready to plug in.`);
}
});
document.getElementById('langToggleBtn').addEventListener('click', () => {
currentLang = currentLang === 'en' ? 'te' : 'en';
applyLanguage();
showToast(currentLang === 'te' ? 'తెలుగు మోడ్ ఆన్ అయింది' : 'Switched to English');
});
document.getElementById('scrollToFinderBtn').addEventListener('click', () => {
document.getElementById('smartCareTools').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
['finderAge', 'finderFocus', 'finderWeight', 'finderHeight'].forEach((id) => {
document.getElementById(id).addEventListener('input', updatePackageRecommendation);
document.getElementById(id).addEventListener('change', updatePackageRecommendation);
});
document.getElementById('finderBookBtn').addEventListener('click', () => {
openBookingModal(`Health Package: ${currentRecommendedPkg.name} (${currentRecommendedPkg.price})`);
});
document.getElementById('matchedDocBookBtn').addEventListener('click', () => {
openBookingModal(`Appointment with ${currentMatchedDoc.name} (${currentMatchedDoc.role})`);
});
document.getElementById('medicineSearch').addEventListener('input', (e) => {
pharmacySearchTerm = e.target.value;
renderMedicineCatalog();
});
document.getElementById('clearMedSearchBtn').addEventListener('click', () => {
pharmacySearchTerm = '';
activePharmacyCat = 'All';
document.getElementById('medicineSearch').value = '';
renderPharmacyCategories();
renderMedicineCatalog();
});
document.getElementById('showAllCatBtn').addEventListener('click', () => {
activePharmacyCat = 'All';
renderPharmacyCategories();
renderMedicineCatalog();
});
document.getElementById('clearCartBtn').addEventListener('click', () => {
cart = {};
updateCartUI();
renderMedicineCatalog();
showToast('Order list cleared.');
});
document.getElementById('orderCartWhatsAppBtn').addEventListener('click', () => {
const items = Object.entries(cart).map(([id, qty]) => {
const found = MEDICINES.find((m) => m.id === id);
return found ? `- ${found.name} x${qty}` : '';
}).filter(Boolean);
const msg = items.length
? `Hello Mediyodha Pharmacy, I would like to order:\n${items.join('\n')}${uploadedRxName ? '\nPrescription attached: ' + uploadedRxName : ''}`
: 'Hello Mediyodha Pharmacy, I would like to order medicines.';
window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
});
document.getElementById('rxFileInput').addEventListener('change', (e) => {
const file = e.target.files && e.target.files[0];
if (!file) return;
uploadedRxName = file.name;
document.getElementById('rxFileName').textContent = file.name;
document.getElementById('rxPreviewBox').classList.remove('hidden');
const thumb = document.getElementById('rxThumb');
if (file.type && file.type.startsWith('image/')) {
const reader = new FileReader();
reader.onload = (ev) => {
thumb.src = ev.target.result;
thumb.classList.remove('hidden');
};
reader.readAsDataURL(file);
} else {
thumb.classList.add('hidden');
}
showToast(`Prescription "${file.name}" attached.`);
});
document.getElementById('removeRxBtn').addEventListener('click', () => {
uploadedRxName = '';
document.getElementById('rxFileInput').value = '';
document.getElementById('rxPreviewBox').classList.add('hidden');
});
document.getElementById('sendRxWhatsAppBtn').addEventListener('click', () => {
const msg = uploadedRxName
? `Hello Mediyodha Pharmacy, I have my prescription (${uploadedRxName}) ready. Please help me order these medicines for home delivery.`
: 'Hello Mediyodha Pharmacy, I want to share my prescription and order medicines.';
window.open(`https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener,noreferrer');
});
document.getElementById('toggleUpcomingCampsBtn').addEventListener('click', () => {
const panel = document.getElementById('upcomingCampsPanel');
panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
showToast('Showing upcoming Kakinada medical camps.');
});
document.getElementById('closeModalBtn').addEventListener('click', closeBookingModal);
document.getElementById('doneModalBtn').addEventListener('click', closeBookingModal);
document.getElementById('bookingModal').addEventListener('click', (e) => {
if (e.target.id === 'bookingModal') closeBookingModal();
});
document.getElementById('bookingForm').addEventListener('submit', (e) => {
e.preventDefault();
const service = document.getElementById('bService').value;
const name = document.getElementById('bName').value.trim();
const phone = document.getElementById('bPhone').value.trim();
const date = document.getElementById('bDate').value;
const mode = document.getElementById('bMode').value;
const notes = document.getElementById('bNotes').value.trim();
const summary = `${service} for ${name} (${phone}) on ${date} — ${mode}.`;
document.getElementById('bookingSummaryText').textContent = summary;
const waMsg = `Hello Mediyodha Health Care,\nBooking Request:\n- Service: ${service}\n- Name: ${name}\n- Mobile: ${phone}\n- Date: ${date}\n- Mode: ${mode}${notes ? '\n- Notes: ' + notes : ''}`;
document.getElementById('bookingWaBtn').href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waMsg)}`;
document.getElementById('bookingForm').classList.add('hidden');
document.getElementById('bookingConfirmation').classList.remove('hidden');
showToast('Booking request prepared!');
});
document.getElementById('contactForm').addEventListener('submit', (e) => {
e.preventDefault();
const name = document.getElementById('cName').value.trim();
const phone = document.getElementById('cPhone').value.trim();
const email = document.getElementById('cEmail').value.trim();
const msg = document.getElementById('cMsg').value.trim();
const waText = `Hello Mediyodha Health Care,\nEnquiry from Website:\n- Name: ${name}\n- Mobile: ${phone}${email ? '\n- Email: ' + email : ''}\n- Message: ${msg}`;
document.getElementById('contactWaLink').href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(waText)}`;
document.getElementById('contactSuccess').classList.remove('hidden');
document.getElementById('contactForm').reset();
showToast('Enquiry submitted! Our team will contact you soon.');
});
// ---------- OPENING CURTAIN REVEAL ----------
(function initCurtain() {
const overlay = document.getElementById('curtainOverlay');
if (!overlay) return;
const openNow = () => {
if (overlay.classList.contains('curtain-open')) return;
overlay.classList.add('curtain-open');
setTimeout(() => overlay.classList.add('curtain-done'), 1100);
};
overlay.addEventListener('click', openNow);
setTimeout(openNow, 950);
})();
// ---------- INIT ----------
renderServices();
renderPrograms();
renderDoctors();
renderPackages();
renderPharmacyCategories();
renderMedicineCatalog();
updateCartUI();
updatePackageRecommendation();
applyLanguage();
navigateTo('home', false);
refreshIcons();
initRevealObserver();
animateCounters();
})();