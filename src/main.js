
import './style.css';
const serviceImage1 = "https://www.maisonactu.fr/assets/photos/gros-oeuvre/panel-3.png";
const serviceImage2 = "https://sujeetengineering.solutions/image/finishing-works.webp";
const serviceImage3 = "https://files.cdn-files-a.com/uploads/10965932/800_69037cc163318.png";
const serviceImage4 = "https://contractors.net.za/_media/contrac/ceilings-drywall/pretoria-pta-east/bg.jpg";
const serviceImage5 = "https://www.radioromania.ro/img.php?c=1&h=540&u=https%3A%2F%2Fwww.radioromania.ro%2Fuploads%2Fmodules%2Fnews%2F0%2F2026%2F3%2F21%2F163290%2Fc177-75dc20aa-17740900753619634e.jpg&w=960";
const serviceImage6 = "https://d1aj1t8m7tqg8v.cloudfront.net/images/upload/2092/card/657df54c694a25.68909042.jpg";
const serviceImage7 = "https://www.ndinesipho.co.za/_next/image?q=75&url=%2Fimages%2Fservice-renovation.webp&w=3840";
const serviceImage8 = "https://static.ssb.ee/images/universal/TERVIKLIK-KATUSE-JA-FASSAADILAHENDUS-KATUSEEHITUS-KATUSEKATTE-PAIGALDUS-JA-SOOJUSTUSTOOD_00856033_m_xl.jpeg";
const serviceImage9 = "https://resize-image.vocus.cc/resize?norotation=true&quality=80&sign=V2ydO7rNQK9BKBY3NVWBVgrNDXK4aDPH4y2LIPWchvI&url=https%3A%2F%2Fimages.vocus.cc%2Fdcbd4bef-a802-4acb-afbc-682811313a3a.jpg&width=740";
const serviceImage10 = "https://www.tilecompany.com.au/cdn/shop/files/03_-_Marvel_Pro_Statuario_Select_450x900mm_Polished_Finish_Floor_Tile_1.215m2_box_-_Kitchen_or_Living_Scene_700x700.png?v=1782306749";
const serviceImage11 = "https://www.machmal38.de/uploads/subcategories/131/img_699ed95439bcf9.60878046.png";
const serviceImage12 = "https://www.cronista.com/resizer/v2/QKTL3QF675GPPGRBXX4OLKJQRI.jpg?auth=0e7c34dff098c2ea2e3f8d00368546d20d7c42202b57f313e17ccbcc07623ec4&height=630&quality=70&smart=true&width=1200";
const serviceImage13 = "https://www.goafricaonline.com/uploads/media/cms/0008/12/6a143ae47add3-article-gros-second-oeuvre-ci-second.png";
const serviceImage14 = "https://art.jsviat.edu.cn/_upload/article/images/ef/61/fb6e553a4170807a1a97eacccf50/4d183fe2-9cdc-4d47-84e4-5f30c7de5065.png";
const serviceImage15 = "https://www.maisonactu.fr/assets/photos/gros-oeuvre/panel-3.png";
const serviceImage16 = "https://www.sujeetengineering.solutions/image/finishing-works.webp";
import { initConstructionScene, updateSelectedConstructionObject } from './construction3d.js';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBytsMEYsQGL8B1mH8RbvmEG8JgMhBkI2A',
  authDomain: 'pro-build-3d-bca21.firebaseapp.com',
  projectId: 'pro-build-3d-bca21',
  storageBucket: 'pro-build-3d-bca21.firebasestorage.app',
  messagingSenderId: '929502066682',
  appId: '1:929502066682:android:49afc171b4ed8bd50a9643'
};
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const cloudDb = getFirestore(firebaseApp);
let currentUser = null;
let cloudReady = false;

const KEY = 'pro-build-3d-data-v1';

const initial = {
  projects: [],
  clients: [],
  workers: [],
  materials: [
    { id: 1, name: 'الإسمنت', unit: 'كيس 50 كغ', price: 750 },
    { id: 2, name: 'الرمل', unit: 'م³', price: 2500 },
    { id: 3, name: 'الحصى', unit: 'م³', price: 3000 },
    { id: 4, name: 'الآجر', unit: 'قطعة', price: 35 },
    { id: 5, name: 'البلوك', unit: 'قطعة', price: 90 },
    { id: 6, name: 'حديد التسليح', unit: 'كغ', price: 150 },
    { id: 7, name: 'بلاط الأرضيات', unit: 'م²', price: 1800 },
    { id: 8, name: 'طلاء داخلي', unit: 'لتر', price: 650 },
    { id: 9, name: 'لوح BA13', unit: 'لوح', price: 850 },
    { id: 10, name: 'سكة معدنية', unit: 'قطعة', price: 250 },
    { id: 11, name: 'قضيب معدني', unit: 'قطعة', price: 300 },
    { id: 12, name: 'معجون', unit: 'كغ', price: 120 },
    { id: 13, name: 'مادة عزل', unit: 'م²', price: 900 }
  ],
  documents: [],
  settings: { language: 'ar', currency: 'DZD' }
};

let data;
try {
  data = JSON.parse(localStorage.getItem(KEY)) || structuredClone(initial);
} catch {
  data = structuredClone(initial);
}

let page = 'home';
let calcResult = null;
let design = { width: 5, length: 4, type: 'ceiling', outline: null, mode: 'draw', selectedEdge: -1, wallHeight: 3 };
let toastTimer;

function save() {
  localStorage.setItem(KEY, JSON.stringify(data));
  if (currentUser && cloudReady) {
    setDoc(doc(cloudDb, 'users', currentUser.uid, 'appData', 'main'), {
      data,
      updatedAt: serverTimestamp()
    }).catch(error => {
      console.error('Cloud save failed:', error);
      notify('تعذر حفظ البيانات في السحابة؛ بياناتك المحلية محفوظة');
    });
  }
}

onAuthStateChanged(auth, async user => {
  currentUser = user;
  cloudReady = false;
  if (user) {
    try {
      const ref = doc(cloudDb, 'users', user.uid, 'appData', 'main');
      const snapshot = await getDoc(ref);
      if (snapshot.exists() && snapshot.data()?.data) {
        const remote = snapshot.data().data;
        const keys = ['projects', 'clients', 'workers', 'materials', 'documents'];
        if (keys.every(key => Array.isArray(remote[key]))) {
          data = { ...initial, ...remote, settings: { ...initial.settings, ...(remote.settings || {}) } };
          localStorage.setItem(KEY, JSON.stringify(data));
        }
      } else {
        await setDoc(ref, { data, updatedAt: serverTimestamp() });
      }
      cloudReady = true;
      notify('تم ربط الحساب ومزامنة البيانات');
    } catch (error) {
      console.error('Cloud sync failed:', error);
      notify('تعذر الاتصال بالسحابة؛ يمكنك استعمال التطبيق محلياً');
    }
  }
  render();
});

function id() {
  return Date.now() + Math.floor(Math.random() * 1000);
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;',
    '"': '&quot;', "'": '&#39;'
  })[c]);
}

function money(value) {
  return Number(value || 0).toLocaleString('fr-FR') + ' دج';
}

function notify(message) {
  let el = document.querySelector('#toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.className = 'pb-toast show';
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.className = 'pb-toast', 2600);
}


const LANGUAGES = {
  ar: { name: 'العربية', dir: 'rtl', strings: {} },
  fr: { name: 'Français', dir: 'ltr', strings: {
    'الرئيسية':'Accueil','حاسبة أشغال البناء':'Calculateur de travaux','المشاريع':'Projets','الزبائن':'Clients','العمال':'Équipes','المواد والأسعار':'Matériaux et prix','الفواتير والعروض':'Factures et devis','التصميم الهندسي':'Conception 3D','النسخ الاحتياطي':'Sauvegarde','الإعدادات':'Paramètres','القائمة الرئيسية':'Menu principal','منصة البناء والديكور الاحترافية':'Plateforme professionnelle de construction et décoration','أدوات التطبيق':'Outils de l’application','جميع تخصصات البناء والتشطيب':'Tous les métiers du bâtiment et de la finition','مرحباً بك في PRO BUILD 3D':'Bienvenue sur PRO BUILD 3D','أنجز مشاريعك':'Réalisez vos projets','بدقة واحترافية':'avec précision et professionnalisme','ابدأ حساب الكميات':'Calculer les quantités','لغة الواجهة':'Langue de l’interface','الحساب والمزامنة السحابية':'Compte et synchronisation cloud','متصل بالإنترنت':'Connecté à Internet','غير متصل · وضع محلي':'Hors ligne · mode local'
  }},
  en: { name: 'English', dir: 'ltr', strings: {
    'الرئيسية':'Home','حاسبة أشغال البناء':'Construction calculator','المشاريع':'Projects','الزبائن':'Clients','العمال':'Workers','المواد والأسعار':'Materials & prices','الفواتير والعروض':'Invoices & quotes','التصميم الهندسي':'3D design','النسخ الاحتياطي':'Backup','الإعدادات':'Settings','القائمة الرئيسية':'Main menu','منصة البناء والديكور الاحترافية':'Professional construction platform','أدوات التطبيق':'App tools','جميع تخصصات البناء والتشطيب':'All construction and finishing trades','مرحباً بك في PRO BUILD 3D':'Welcome to PRO BUILD 3D','أنجز مشاريعك':'Build your projects','بدقة واحترافية':'with precision and professionalism','ابدأ حساب الكميات':'Calculate quantities','لغة الواجهة':'Interface language','الحساب والمزامنة السحابية':'Account & cloud sync','متصل بالإنترنت':'Online','غير متصل · وضع محلي':'Offline · local mode'
  }},
  es: { name: 'Español', dir: 'ltr', strings: {
    'الرئيسية':'Inicio','حاسبة أشغال البناء':'Calculadora de construcción','المشاريع':'Proyectos','الزبائن':'Clientes','العمال':'Trabajadores','المواد والأسعار':'Materiales y precios','الفواتير والعروض':'Facturas y presupuestos','التصميم الهندسي':'Diseño 3D','النسخ الاحتياطي':'Copia de seguridad','الإعدادات':'Ajustes','القائمة الرئيسية':'Menú principal','أدوات التطبيق':'Herramientas','جميع تخصصات البناء والتشطيب':'Todos los oficios de construcción y acabado','مرحباً بك في PRO BUILD 3D':'Bienvenido a PRO BUILD 3D','لغة الواجهة':'Idioma de la interfaz'
  }},
  de: { name: 'Deutsch', dir: 'ltr', strings: {
    'الرئيسية':'Startseite','حاسبة أشغال البناء':'Bau-Rechner','المشاريع':'Projekte','الزبائن':'Kunden','العمال':'Mitarbeiter','المواد والأسعار':'Materialien & Preise','الفواتير والعروض':'Rechnungen & Angebote','التصميم الهندسي':'3D-Entwurf','النسخ الاحتياطي':'Datensicherung','الإعدادات':'Einstellungen','القائمة الرئيسية':'Hauptmenü','أدوات التطبيق':'App-Werkzeuge','جميع تخصصات البناء والتشطيب':'Alle Bau- und Ausbaugewerke','مرحباً بك في PRO BUILD 3D':'Willkommen bei PRO BUILD 3D','لغة الواجهة':'Anzeigesprache'
  }},
  it: { name: 'Italiano', dir: 'ltr', strings: {
    'الرئيسية':'Home','حاسبة أشغال البناء':'Calcolatore edile','المشاريع':'Progetti','الزبائن':'Clienti','العمال':'Lavoratori','المواد والأسعار':'Materiali e prezzi','الفواتير والعروض':'Fatture e preventivi','التصميم الهندسي':'Progettazione 3D','النسخ الاحتياطي':'Backup','الإعدادات':'Impostazioni','القائمة الرئيسية':'Menu principale','أدوات التطبيق':'Strumenti app','جميع تخصصات البناء والتشطيب':'Tutti i mestieri edili e di finitura','مرحباً بك في PRO BUILD 3D':'Benvenuto in PRO BUILD 3D','لغة الواجهة':'Lingua dell’interfaccia'
  }},
  tr: { name: 'Türkçe', dir: 'ltr', strings: {
    'الرئيسية':'Ana sayfa','حاسبة أشغال البناء':'İnşaat hesaplayıcı','المشاريع':'Projeler','الزبائن':'Müşteriler','العمال':'Çalışanlar','المواد والأسعار':'Malzemeler ve fiyatlar','الفواتير والعروض':'Faturalar ve teklifler','التصميم الهندسي':'3B tasarım','النسخ الاحتياطي':'Yedekleme','الإعدادات':'Ayarlar','القائمة الرئيسية':'Ana menü','أدوات التطبيق':'Uygulama araçları','جميع تخصصات البناء والتشطيب':'Tüm inşaat ve bitirme işleri','مرحباً بك في PRO BUILD 3D':'PRO BUILD 3D’ye hoş geldiniz','لغة الواجهة':'Arayüz dili'
  }},
  pt: { name: 'Português', dir: 'ltr', strings: {
    'الرئيسية':'Início','حاسبة أشغال البناء':'Calculadora de construção','المشاريع':'Projetos','الزبائن':'Clientes','العمال':'Trabalhadores','المواد والأسعار':'Materiais e preços','الفواتير والعروض':'Faturas e orçamentos','التصميم الهندسي':'Projeto 3D','النسخ الاحتياطي':'Cópia de segurança','الإعدادات':'Configurações','القائمة الرئيسية':'Menu principal','أدوات التطبيق':'Ferramentas da aplicação','جميع تخصصات البناء والتشطيب':'Todos os ofícios de construção e acabamento','مرحباً بك في PRO BUILD 3D':'Bem-vindo ao PRO BUILD 3D','لغة الواجهة':'Idioma da interface'
  }},
  zh: { name: '中文', dir: 'ltr', strings: {
    'الرئيسية':'首页','حاسبة أشغال البناء':'建筑工程计算器','المشاريع':'项目','الزبائن':'客户','العمال':'工人','المواد والأسعار':'材料与价格','الفواتير والعروض':'发票与报价','التصميم الهندسي':'三维设计','النسخ الاحتياطي':'备份','الإعدادات':'设置','القائمة الرئيسية':'主菜单','أدوات التطبيق':'应用工具','جميع تخصصات البناء والتشطيب':'所有建筑与装修工种','مرحباً بك في PRO BUILD 3D':'欢迎使用 PRO BUILD 3D','لغة الواجهة':'界面语言'
  }}
};
const originalTextNodes = new WeakMap();
function applyLanguage() {
  const lang = LANGUAGES[data.settings.language] ? data.settings.language : 'ar';
  const config = LANGUAGES[lang];
  document.documentElement.lang = lang;
  document.documentElement.dir = config.dir;
  const root = document.querySelector('.pb-app');
  if (!root) return;
  root.dir = config.dir;
  const dict = config.strings || {};
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    if (!originalTextNodes.has(node)) originalTextNodes.set(node, node.nodeValue);
    const original = originalTextNodes.get(node);
    const trimmed = original.trim();
    if (dict[trimmed]) node.nodeValue = original.replace(trimmed, dict[trimmed]);
    else node.nodeValue = original;
  }
  root.querySelectorAll('[placeholder]').forEach(el => {
    const original = el.dataset.originalPlaceholder ?? el.placeholder;
    el.dataset.originalPlaceholder = original;
    el.placeholder = dict[original] || original;
  });
  root.querySelectorAll('[aria-label]').forEach(el => {
    const original = el.dataset.originalAriaLabel ?? el.getAttribute('aria-label');
    el.dataset.originalAriaLabel = original;
    el.setAttribute('aria-label', dict[original] || original);
  });
}

const nav = [
  ['home', 'الرئيسية', '⌂'],
  ['calculator', 'حاسبة أشغال البناء', '▦'],
  ['projects', 'المشاريع', '▤'],
  ['clients', 'الزبائن', '♙'],
  ['workers', 'العمال', '♧'],
  ['materials', 'المواد والأسعار', '▥'],
  ['documents', 'الفواتير والعروض', '▧'],
  ['design', 'التصميم الهندسي', '◇'],
  ['backup', 'النسخ الاحتياطي', '⇧'],
  ['settings', 'الإعدادات', '⚙']
];

function shell(content) {
  document.querySelector('#app').innerHTML = `
    <div class="pb-app" dir="rtl">
      <header class="pb-header">
        <div class="pb-brand">
          <div class="pb-logo">PB<span>3D</span></div>
          <div><strong>PRO BUILD 3D</strong><small>منصة البناء والديكور الاحترافية</small></div>
        </div>
        <div class="pb-network-status" id="networkStatus" role="status" aria-live="polite"><span class="pb-network-dot"></span><span>جارٍ فحص الاتصال…</span></div>
        <button class="pb-menu" id="menuBtn" aria-label="القائمة">☰</button>
      </header>
      <div class="pb-layout">
        <aside class="pb-sidebar" id="sidebar">
          <div class="pb-side-title">القائمة الرئيسية</div>
          ${nav.map(([key, label, icon]) => `
            <button class="pb-nav ${page === key ? 'active' : ''}" data-page="${key}">
              <span>${icon}</span>${label}
            </button>`).join('')}
          <div class="pb-side-foot">PRO BUILD 3D · الإصدار 1.0</div>
        </aside>
        <main class="pb-main">${content}</main>
      </div>
      <div id="toast" class="pb-toast"></div>
    </div>`;
}

function heading(title, subtitle = '') {
  return `<div class="pb-heading"><div><h1>${title}</h1><p>${subtitle}</p></div></div>`;
}

function stat(label, value, icon) {
  return `<div class="pb-stat"><span class="pb-stat-icon">${icon}</span><div><small>${label}</small><strong>${value}</strong></div></div>`;
}

function homePage() {
  const total = data.projects.length;
  const clients = data.clients.length;
  const materials = data.materials.length;
  const docs = data.documents.length;
  return `
    ${heading('مرحباً بك في PRO BUILD 3D', 'أدوات حساب وإدارة مختلف أشغال البناء والتشطيب والديكور.')}
    <section class="pb-hero">
      <div><span class="pb-kicker">PROFESSIONAL CONSTRUCTION</span>
        <h2>أنجز مشاريعك<br>بدقة واحترافية</h2>
        <p>احسب كميات الأشغال، نظّم مشاريعك، وتابع المواد والتكاليف.</p>
        <button class="pb-button" data-page="calculator">ابدأ حساب الكميات ←</button>
      </div>
      <div class="pb-hero-visual">
        <div class="pb-hero-visual-label"><span class="pb-live-dot"></span> معاينة بناء ثلاثية الأبعاد</div>
        <div class="pb-hero-scene" id="homeConstruction3d"><div class="pb-3d-loading">جارٍ تجهيز المشهد ثلاثي الأبعاد…</div></div>
        <div class="pb-hero-visual-foot"><span>تصميم · بناء · تشطيب</span><strong>PRO BUILD <b>3D</b></strong></div>
      </div>
    </section>
    <div class="pb-stats">
      ${stat('المشاريع', total, '▤')}
      ${stat('الزبائن', clients, '♙')}
      ${stat('المواد', materials, '▥')}
      ${stat('الفواتير والعروض', docs, '▧')}
    </div>
    <h2 class="pb-section-title">أدوات التطبيق</h2>
    <div class="pb-cards">
      ${nav.slice(1, 9).map(([key, label, icon]) => `
        <button class="pb-card" data-page="${key}">
          <span class="pb-card-icon">${icon}</span><strong>${label}</strong>
          <small>فتح القسم ←</small>
        </button>`).join('')}
    </div>
    <h2 class="pb-section-title">جميع تخصصات البناء والتشطيب</h2>
    <p class="pb-services-intro">من الأساسات إلى أدق تفاصيل الديكور والتجهيزات، في منصة واحدة.</p>
    <div class="pb-service-gallery">
      ${[
        ['الحفر والردم',serviceImage1,'excavation'],['الأساسات والخرسانة',serviceImage2,'footing_concrete'],['الحديد والتسليح',serviceImage3,'reinforcement'],['البناء بالطوب والحجر',serviceImage4,'brick_wall'],
        ['الأعمدة والجسور والسلالم',serviceImage5,'column_concrete'],['البلاكو والأسقف',serviceImage6,'ba13_ceiling'],['التلييس واللياسة',serviceImage7,'plaster'],['الجبس والديكور',serviceImage8,'ba13_wall'],
        ['العزل المائي والحراري',serviceImage9,'insulation'],['السيراميك والرخام',serviceImage10,'tiles'],['الطلاء والدهان',serviceImage11,'paint'],['الكهرباء والإنارة',serviceImage12,'electrical'],
        ['السباكة والصرف الصحي',serviceImage13,'plumbing'],['الأبواب والنوافذ والألمنيوم',serviceImage14,'openings'],['الواجهات الخارجية',serviceImage15,'facade'],['التدفئة والتكييف',serviceImage16,'hvac']
      ].map(([label,image,work]) => `
        <button class="pb-service-tile" data-work="${work}" type="button">
          <img src="${image}" alt="${label}" loading="lazy">
          <span>${label}</span><small>افتح ملف العمل ←</small>
        </button>`).join('')}
    </div>
    <div class="pb-note">الحاسبات والبيانات المحلية تعمل دون اتصال. تسجيل الدخول إلى Firebase يتيح مزامنة بياناتك عند توفر الإنترنت.</div>`;
}

function updateCalculatorFields(type) {
  const visible = new Set(['length', 'unitPrice', 'angle']);
  if (type !== 'reinforcement') visible.add('width');
  if (['concrete', 'screed'].includes(type)) visible.add('thickness');
  if (['paint', 'facade'].includes(type)) ['coverage', 'coats'].forEach(x => visible.add(x));
  if (type === 'tiles') visible.add('tileArea');
  if (['brick_wall', 'block_wall'].includes(type)) ['unitsPerM2', 'consumption'].forEach(x => visible.add(x));
  if (['plaster', 'insulation'].includes(type)) visible.add('consumption');
  if (['footing_concrete', 'column_concrete', 'beam_concrete', 'excavation'].includes(type)) visible.add('depth');
  if (type === 'reinforcement') ['diameter', 'barCount'].forEach(x => visible.add(x));
  if (['electrical', 'plumbing'].includes(type)) visible.add('linearRate');
  document.querySelectorAll('#calcForm [data-calc-field]').forEach(field => {
    field.hidden = !visible.has(field.dataset.calcField);
  });
}

const roomReferencePhotos = [
  { url:'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85', alt:'غرفة معيشة عصرية بإضاءة طبيعية', label:'غرفة معيشة عصرية' },
  { url:'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85', alt:'تصميم داخلي لمنزل حديث', label:'تصميم داخلي حديث' },
  { url:'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85', alt:'غرفة منزل بتشطيبات احترافية', label:'تشطيبات منزلية' }
];
const tileReferencePhotos = [
  { url:'https://www.tilecompany.com.au/cdn/shop/files/03_-_Marvel_Pro_Statuario_Select_450x900mm_Polished_Finish_Floor_Tile_1.215m2_box_-_Kitchen_or_Living_Scene_700x700.png?v=1782306749', alt:'أرضية رخام أبيض لامع في غرفة معيشة', label:'رخام أبيض لامع' },
  { url:'https://www.tilecompany.com.au/cdn/shop/files/04_-_Marvel_Pro_Statuario_Select_600x600mm_Polished_Finish_Floor_Tile_1.08m2_box_-_Detail_Lifestyle_Scene_700x700.png?v=1782306902', alt:'تفاصيل بلاط بورسلان بتأثير الرخام', label:'بورسلان تأثير الرخام' },
  { url:'https://mashreqy.com/images/webp-main/1005576-2.webp', alt:'سيراميك أبيض لامع بعروق رخامية', label:'سيراميك رخامي' }
];
function updateRoomPhotoPreview() {
  const form = document.querySelector('#calcForm');
  const gallery = document.querySelector('#roomReferenceGallery');
  if (!form || !gallery) return;
  const length = Number(form.elements.namedItem('length')?.value) || 0;
  const width = Number(form.elements.namedItem('width')?.value) || 0;
  const height = Number(form.elements.namedItem('depth')?.value) || Number(form.elements.namedItem('thickness')?.value) / 100 || 3;
  const type = form.elements.namedItem('type')?.value || 'room';
  const captions = { ba13_ceiling:'سقف جبس وبلاكو',ba13_wall:'جدار بلاكو',ba13_double:'جدار مزدوج',tiles:'أرضيات سيراميك ورخام',paint:'دهانات داخلية',plaster:'لياسة وتشطيب',insulation:'عزل المباني',brick_wall:'جدار آجر',block_wall:'جدار بلوك' };
  const caption = captions[type] || 'تصميم منزل وتشطيبات';
  gallery.querySelectorAll('.pb-room-photo').forEach((img,index) => {
    const photo = roomReferencePhotos[index % roomReferencePhotos.length];
    img.src = photo.url;
    img.alt = photo.alt;
  });
  const title = document.querySelector('#roomPhotoTitle');
  const meta = document.querySelector('#roomPhotoDimensions');
  if (title) title.textContent = caption;
  if (meta) meta.textContent = length.toFixed(2)+' م × '+width.toFixed(2)+' م · ارتفاع/عمق '+height.toFixed(2)+' م';
}
function calculatorPage(workType = null) {
  const content = `
    ${heading('حاسبة أشغال البناء', 'حساب كميات مختلف أشغال البناء والتشطيب دون نسبة هدر تلقائية.')}
    <form id="calcForm" class="pb-panel">
      <div class="pb-form-grid">
        <label>نوع العمل<select name="type">
          <option value="ba13_ceiling">بلاكو - سقف</option>
          <option value="ba13_wall">بلاكو - جدار</option>
          <option value="ba13_double">بلاكو - جدار مزدوج</option>
          <option value="tiles">التبليط</option><option value="brick_wall">بناء جدار بالآجر</option><option value="block_wall">بناء جدار بالبلوك</option><option value="paint">الطلاء</option>
          <option value="facade">طلاء الواجهة</option><option value="plaster">اللياسة والتلبيس</option>
          <option value="concrete">الخرسانة والبلاطات</option><option value="screed">تسوية الأرضية</option>
          <option value="footing_concrete">خرسانة القواعد والأساسات</option>
          <option value="column_concrete">خرسانة الأعمدة</option>
          <option value="beam_concrete">خرسانة الجسور</option>
          <option value="insulation">العزل</option>
          <option value="excavation">الحفر والردم</option>
          <option value="reinforcement">حديد التسليح</option>
          <option value="electrical">تقدير أطوال الكابلات الكهربائية</option>
          <option value="plumbing">تقدير أطوال أنابيب السباكة</option>
        </select></label>
        <label data-calc-field="length">الطول بالمتر<input name="length" type="number" min="0.01" step="0.01" value="5" required></label>
        <label data-calc-field="width">العرض أو الارتفاع بالمتر<input name="width" type="number" min="0.01" step="0.01" value="4"></label>
        <label data-calc-field="angle">زاوية الركن بالدرجة<input name="angle" type="number" min="45" max="135" step="1" value="90"></label>
        <label data-calc-field="thickness">السماكة بالسنتيمتر (للخرسانة والتسوية)<input name="thickness" type="number" min="0.1" step="0.1" value="10"></label>
        <label data-calc-field="coverage">معدل تغطية الطلاء م²/لتر<input name="coverage" type="number" min="0.01" step="0.01" value="10"></label>
        <label data-calc-field="coats">عدد طبقات الطلاء<input name="coats" type="number" min="1" step="1" value="2"></label>
        <label data-calc-field="tileArea">مساحة البلاطة الواحدة م²<input name="tileArea" type="number" min="0.01" step="0.01" value="0.36"></label>
        <label data-calc-field="unitsPerM2">عدد الآجر أو البلوك في المتر²<input name="unitsPerM2" type="number" min="1" step="1" value="25"></label>
        <label data-calc-field="consumption">استهلاك المادة كغ/م² (للياسة والعزل والمونة)<input name="consumption" type="number" min="0.1" step="0.1" value="12"></label>
        <label data-calc-field="depth">عمق الحفر أو سمك الطبقة بالمتر<input name="depth" type="number" min="0.01" step="0.01" value="0.5"></label>
        <label data-calc-field="diameter">قطر حديد التسليح بالملم<input name="diameter" type="number" min="1" max="50" step="1" value="12"></label>
        <label data-calc-field="barCount">عدد قضبان الحديد<input name="barCount" type="number" min="1" step="1" value="10"></label>
        <label data-calc-field="linearRate">معدل الكابل أو الأنبوب متر/م²<input name="linearRate" type="number" min="0.01" step="0.01" value="2"></label>
        <label>سعر الوحدة بالدينار (اختياري)<input name="unitPrice" type="number" min="0" step="1" value="0"></label>
      </div>
      <button class="pb-button" type="submit">احسب الكميات</button>
    </form>
    <section class="pb-panel pb-room-gallery-panel">
      <div class="pb-work-model-head"><div><h3>معاينة منازل وغرف حقيقية</h3><p id="roomPhotoTitle">تصميم منزل وتشطيبات</p></div><span class="pb-model-live">PHOTO REF</span></div>
      <div class="pb-room-gallery" id="roomReferenceGallery">
        <figure><img class="pb-room-photo" src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85" alt="غرفة معيشة عصرية" loading="lazy"><figcaption>غرف معيشة</figcaption></figure>
        <figure><img class="pb-room-photo" src="https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85" alt="تصميم داخلي حديث" loading="lazy"><figcaption>تصميم داخلي</figcaption></figure>
        <figure><img class="pb-room-photo" src="https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85" alt="تشطيبات منزلية" loading="lazy"><figcaption>تشطيبات احترافية</figcaption></figure>
      </div>
      <div class="pb-room-photo-meta"><span>مرجع بصري للتشطيب</span><strong id="roomPhotoDimensions">5.00 م × 4.00 م · ارتفاع/عمق 3.00 م</strong></div>
      <p class="pb-3d-hint">هذه صور فوتوغرافية مرجعية؛ تتحدث بيانات القياس المعروضة مع إدخالاتك، ولا تمثل نموذجاً هندسياً مطابقاً للصورة.</p>
    </section>
    <section class="pb-panel pb-work-model">
      <div class="pb-work-model-head"><div><h3>المجسّم التفاعلي للعمل</h3><p>اضغط على أي قياس في المجسّم لتعديله من لوحة الأرقام.</p></div><span class="pb-model-live">3D LIVE</span></div>
      <div class="pb-work-model-stage" id="workConstruction3d"><div class="pb-work-model-canvas" id="workConstructionCanvas"><div class="pb-3d-loading">جارٍ تجهيز المجسّم…</div></div>
        <button type="button" class="pb-dimension-chip pb-dim-length" data-focus-field="length"><span class="pb-dimension-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M5 16h22M5 12v8M27 12v8M10 13l-3 3 3 3M22 13l3 3-3 3"/></svg></span><span>الطول<b id="modelLengthValue">5.00 م</b></span></button>
        <button type="button" class="pb-dimension-chip pb-dim-width" data-focus-field="width"><span class="pb-dimension-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M16 5v22M12 5h8M12 27h8M13 10l3-3 3 3M13 22l3 3 3-3"/></svg></span><span>العرض<b id="modelWidthValue">4.00 م</b></span></button>
        <button type="button" class="pb-dimension-chip pb-dim-height" data-focus-field="thickness"><span class="pb-dimension-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M5 23 16 7l11 16H5Z"/><path d="M16 7v16M12 19h8"/></svg></span><span>السماكة/العمق<b id="modelDepthValue">0.50 م</b></span></button>
        <button type="button" class="pb-dimension-chip pb-dim-angle" data-focus-field="angle"><span class="pb-dimension-icon" aria-hidden="true"><svg viewBox="0 0 32 32"><path d="M6 25V7M6 25h20M6 25a19 19 0 0 0 19-19"/></svg></span><span>الزاوية<b id="modelAngleChip">90°</b></span></button>
      </div>
      <div class="pb-model-editor" id="selectedObjectEditor" hidden>
        <div class="pb-model-editor-head"><strong>تعديل العنصر المحدد</strong><span id="selectedObjectName">لم يتم تحديد عنصر</span></div>
        <div class="pb-model-editor-grid">
          <label>العرض (م)<input type="number" min="0.02" step="0.01" data-selected-prop="width" value="1"></label>
          <label>الارتفاع (م)<input type="number" min="0.02" step="0.01" data-selected-prop="height" value="1"></label>
          <label>السماكة/العمق (م)<input type="number" min="0.02" step="0.01" data-selected-prop="depth" value="0.2"></label>
          <label>الموقع X<input type="number" step="0.01" data-selected-prop="x" value="0"></label>
          <label>الموقع Y<input type="number" step="0.01" data-selected-prop="y" value="0"></label>
          <label>الموقع Z<input type="number" step="0.01" data-selected-prop="z" value="0"></label>
        </div>
        <p class="pb-3d-hint">اختر عنصراً من المجسّم لتعديل حجمه وموقعه. التعديلات الحالية للمعاينة.</p>
      </div>
      <div class="pb-model-angle"><span>زاوية الركن</span><strong id="modelAngleValue">90°</strong><small>عدّل زاوية الركن من خانة الزاوية؛ المعاينة تقديرية وليست مخططاً تنفيذياً.</small></div>
    </section>
    <div id="calcOutput">${calcResult || '<div class="pb-empty">أدخل القياسات ثم اضغط احسب الكميات.</div>'}</div>
    <div class="pb-note">لا تتم إضافة نسبة هدر تلقائياً. أدخل معدل التغطية الفعلي للمنتج عند حساب الطلاء. النتائج تقديرية حسب القياسات المدخلة.</div>`;
  if (!workType) return content;
  const labels = { excavation:'الحفر والردم', footing_concrete:'الأساسات والخرسانة', reinforcement:'الحديد والتسليح', brick_wall:'البناء بالطوب والحجر', column_concrete:'الأعمدة والجسور والسلالم', ba13_ceiling:'البلاكو والأسقف', plaster:'التلييس واللياسة', ba13_wall:'الجبس والديكور', insulation:'العزل المائي والحراري', tiles:'السيراميك والرخام', paint:'الطلاء والدهان', electrical:'الكهرباء والإنارة', plumbing:'السباكة والصرف الصحي', openings:'الأبواب والنوافذ والألمنيوم', facade:'الواجهات الخارجية', hvac:'التدفئة والتكييف' };
  const title = labels[workType] || 'حساب العمل';
  const selectStart = content.indexOf('<select name="type">');
  const selectEnd = content.indexOf('</select>', selectStart) + '</select>'.length;
  return (content.slice(0, selectStart) + '<select name="type"><option value="' + workType + '" selected>' + title + '</option></select>' + content.slice(selectEnd)).replace("حاسبة أشغال البناء", "حساب " + title);
}

let selectedWork = null;
function workPage() {
  const trades = {
    excavation: {title:'الحفر والردم', image:serviceImage1, subtitle:'تخطيط الحفر وحساب أحجام التربة والأعمال الترابية.', tools:['حساب حجم الحفر','مراجعة العمق والمساحة','معاينة شكل منطقة العمل'], material:'التربة · الردم · طبقات الإحلال'},
    footing_concrete: {title:'الأساسات والخرسانة', image:serviceImage2, subtitle:'حساب أحجام القواعد والخرسانة ومراجعة أبعاد العناصر.', tools:['حساب حجم الخرسانة','تحديد أبعاد القاعدة','مراجعة السماكة والعمق'], material:'الإسمنت · الرمل · الحصى · الماء'},
    reinforcement: {title:'الحديد والتسليح', image:serviceImage3, subtitle:'حساب أطوال القضبان وأوزان الحديد حسب القطر والعدد.', tools:['حساب وزن الحديد','تغيير القطر والعدد','مراجعة الطول الإجمالي'], material:'قضبان التسليح · أسلاك الربط'},
    brick_wall: {title:'البناء بالطوب والحجر', image:serviceImage4, subtitle:'حساب مساحة الجدران وعدد وحدات الآجر أو الحجر والمونة.', tools:['حساب عدد الآجر','تحديد أبعاد الجدار','تقدير استهلاك المونة'], material:'الآجر · الحجر · المونة'},
    column_concrete: {title:'الأعمدة والجسور والسلالم', image:serviceImage5, subtitle:'حساب أحجام العناصر الخرسانية وفق الأبعاد المدخلة.', tools:['حساب حجم العنصر','تعديل الأبعاد','معاينة ثلاثية الأبعاد'], material:'الخرسانة · حديد التسليح · القوالب'},
    ba13_ceiling: {title:'البلاكو والأسقف', image:serviceImage6, subtitle:'تخطيط الأسقف المستعارة وألواح BA13 والهياكل المعدنية.', tools:['حساب ألواح السقف','مراجعة مساحة السقف','معاينة السقف ثلاثي الأبعاد'], material:'ألواح BA13 · سكك · قضبان · معجون'},
    plaster: {title:'التلييس واللياسة', image:serviceImage7, subtitle:'حساب مساحات الجدران ومعدلات استهلاك مواد اللياسة.', tools:['حساب كمية اللياسة','تحديد معدل الاستهلاك','مراجعة مساحة الجدار'], material:'الإسمنت · الرمل · الجبس · مواد التهيئة'},
    ba13_wall: {title:'الجبس والديكور', image:serviceImage8, subtitle:'تصميم الجدران والديكورات الجبسية وحساب الألواح.', tools:['حساب ألواح الجدار','معاينة الديكور','تعديل أبعاد الجدار'], material:'ألواح BA13 · هياكل · زوايا · معجون'},
    insulation: {title:'العزل المائي والحراري', image:serviceImage9, subtitle:'حساب مساحات العزل ومعدلات استهلاك مواد الحماية.', tools:['حساب مساحة العزل','تحديد استهلاك المادة','مراجعة السماكة'], material:'لفائف العزل · ألواح حرارية · مواد لاصقة'},
    tiles: {title:'السيراميك والرخام', image:serviceImage10, subtitle:'حساب البلاط وتوزيع الأرضيات والجدران حسب المساحة.', tools:['حساب عدد البلاطات','تحديد مقاس البلاطة','معاينة الأرضية'], material:'السيراميك · الرخام · لاصق البلاط · الجص'},
    paint: {title:'الطلاء والدهان', image:serviceImage11, subtitle:'حساب كميات الطلاء حسب المساحة والتغطية وعدد الطبقات.', tools:['حساب كمية الطلاء','تحديد عدد الطبقات','مراجعة مساحة الطلاء'], material:'طلاء داخلي · أساس · معجون · أدوات الدهان'},
    electrical: {title:'الكهرباء والإنارة', image:serviceImage12, subtitle:'تقدير أطوال الكابلات وتخطيط نقاط الإنارة والتوصيلات.', tools:['تقدير أطوال الكابلات','تعديل معدل التمديد','معاينة مخطط العمل'], material:'كابلات · قواطع · مفاتيح · مقابس'},
    plumbing: {title:'السباكة والصرف الصحي', image:serviceImage13, subtitle:'تقدير أطوال الأنابيب ومراجعة مسارات المياه والصرف.', tools:['تقدير أطوال الأنابيب','تعديل معدل التمديد','معاينة مسار الشبكة'], material:'أنابيب · وصلات · محابس · تجهيزات صحية'},
    openings: {title:'الأبواب والنوافذ والألمنيوم', image:serviceImage14, subtitle:'حصر الفتحات ومراجعة أبعاد الأبواب والنوافذ.', tools:['مراجعة أبعاد الفتحات','حساب مساحة الفتحات','معاينة الجدار'], material:'أبواب · نوافذ · ألمنيوم · زجاج'},
    facade: {title:'الواجهات الخارجية', image:serviceImage15, subtitle:'حساب مساحات الواجهات والطلاء الخارجي وطبقات التشطيب.', tools:['حساب مساحة الواجهة','تقدير كمية الطلاء','مراجعة أبعاد الواجهة'], material:'طلاء خارجي · عزل · كسوة · سقالات'},
    hvac: {title:'التدفئة والتكييف', image:serviceImage16, subtitle:'تقدير أولي لمساحات العمل ومسارات تجهيزات التدفئة والتكييف.', tools:['مراجعة مساحة المكان','تقدير أطوال المسارات','معاينة منطقة العمل'], material:'أنابيب · قنوات هواء · عوازل · وحدات'}
  };
  const trade = trades[selectedWork] || trades.ba13_ceiling;
  const toolCards = trade.tools.map((label, index) => '<button type="button" class="pb-trade-tool" data-work-jump="' + (index === 2 ? 'model' : 'calculator') + '"><span>0' + (index + 1) + '</span><strong>' + label + '</strong><small>فتح الأداة ←</small></button>').join('');
  return '<button class="pb-button pb-work-back" data-page="home" type="button">← الرجوع إلى مكتبة الأعمال</button>' +
    '<section class="pb-trade-hero"><img src="' + trade.image + '" alt="' + trade.title + '" loading="lazy"><div class="pb-trade-shade"></div><div class="pb-trade-hero-copy"><span class="pb-kicker">PRO BUILD 3D · WORKSPACE</span><h1>' + trade.title + '</h1><p>' + trade.subtitle + '</p><span class="pb-trade-materials">المواد الرئيسية: ' + trade.material + '</span></div></section>' +
    '<section class="pb-trade-tools"><div class="pb-trade-section-title"><div><h2>أدوات ' + trade.title + '</h2><p>اختر الأداة التي تريد العمل بها.</p></div><span>مساحة عمل متخصصة</span></div><div class="pb-trade-tool-grid">' + toolCards + '</div></section>' +
    '<div id="tradeCalculator">' + calculatorPage(selectedWork) + '</div>';
}
function projectsPage() {
  return `
    ${heading('إدارة المشاريع', 'أنشئ مشاريعك وتابع معلوماتها.')}
    <form id="projectForm" class="pb-panel pb-inline-form">
      <label>اسم المشروع<input name="name" required placeholder="مثال: سقف منزل"></label>
      <label>الموقع<input name="location" placeholder="المدينة أو العنوان"></label>
      <label>المساحة بالمتر²<input name="area" type="number" min="0" step="0.01"></label>
      <button class="pb-button">إضافة مشروع</button>
    </form>
    <div class="pb-list">${data.projects.length ? data.projects.map(p => `
      <article class="pb-item"><div><strong>${esc(p.name)}</strong>
      <small>${esc(p.location || 'دون موقع')} · ${Number(p.area || 0)} م²</small></div>
      <button class="pb-danger" data-delete="projects" data-id="${p.id}">حذف</button></article>`).join('') : '<div class="pb-empty">لا توجد مشاريع بعد.</div>'}</div>`;
}

function peoplePage(kind) {
  const isClient = kind === 'clients';
  const title = isClient ? 'الزبائن' : 'العمال';
  const arr = data[kind];
  return `
    ${heading(`إدارة ${title}`, 'أضف معلومات الأشخاص المرتبطين بأعمالك.')}
    <form id="personForm" class="pb-panel pb-inline-form" data-kind="${kind}">
      <label>الاسم<input name="name" required placeholder="الاسم الكامل"></label>
      <label>رقم الهاتف<input name="phone" type="tel" placeholder="رقم الهاتف"></label>
      <label>${isClient ? 'العنوان' : 'المهنة'}<input name="extra" placeholder="${isClient ? 'العنوان' : 'مثال: مركّب جبس'}"></label>
      <button class="pb-button">إضافة</button>
    </form>
    <div class="pb-list">${arr.length ? arr.map(p => `
      <article class="pb-item"><div><strong>${esc(p.name)}</strong>
      <small>${esc(p.phone || 'دون هاتف')} · ${esc(p.extra || '')}</small></div>
      <button class="pb-danger" data-delete="${kind}" data-id="${p.id}">حذف</button></article>`).join('') : '<div class="pb-empty">لا توجد بيانات بعد.</div>'}</div>`;
}

function materialsPage() {
  return `
    ${heading('المواد والأسعار', 'أضف مواد البناء وعدّل أسعارها بالدينار الجزائري.')}
    <form id="materialForm" class="pb-panel pb-inline-form">
      <label>اسم المادة<input name="name" required placeholder="اسم المادة"></label>
      <label>الوحدة<input name="unit" required placeholder="لوح، قطعة، كغ..."></label>
      <label>السعر بالدينار<input name="price" type="number" min="0" required></label>
      <button class="pb-button">إضافة مادة</button>
    </form>
    <div class="pb-table-wrap"><table class="pb-table">
      <thead><tr><th>المادة</th><th>الوحدة</th><th>السعر</th><th>إجراء</th></tr></thead>
      <tbody>${data.materials.map(m => `<tr>
        <td>${esc(m.name)}</td><td>${esc(m.unit)}</td><td>${money(m.price)}</td>
        <td><div class="pb-actions"><button class="pb-button pb-small" data-edit-material="${m.id}">تعديل السعر</button><button class="pb-danger" data-delete="materials" data-id="${m.id}">حذف</button></div></td>
      </tr>`).join('')}</tbody>
    </table></div>`;
}

function documentsPage() {
  return `
    ${heading('الفواتير وعروض الأسعار', 'أنشئ وثيقة بسيطة واحفظها واطبعها بصيغة PDF.')}
    <form id="documentForm" class="pb-panel">
      <div class="pb-form-grid">
        <label>نوع الوثيقة<select name="type"><option value="عرض سعر">عرض سعر</option><option value="فاتورة">فاتورة</option></select></label>
        <label>اسم الزبون<input name="client" placeholder="اسم الزبون"></label>
        <label>وصف العمل<input name="description" required placeholder="مثال: تركيب سقف BA13"></label>
        <label>الكمية<input name="quantity" type="number" min="0.01" step="0.01" value="1" required></label>
        <label>سعر الوحدة بالدينار<input name="price" type="number" min="0" value="0" required></label>
      </div>
      <button class="pb-button">حفظ الوثيقة</button>
    </form>
    <div class="pb-list">${data.documents.length ? data.documents.map(d => `
      <article class="pb-item"><div><strong>${esc(d.type)} · ${esc(d.client || 'زبون غير محدد')}</strong>
      <small>${esc(d.description)} · ${money(d.total)} · ${esc(d.date)}</small></div>
      <div class="pb-actions"><button class="pb-button pb-small" data-print="${d.id}">طباعة PDF</button>
      <button class="pb-danger" data-delete="documents" data-id="${d.id}">حذف</button></div></article>`).join('') : '<div class="pb-empty">لا توجد فواتير أو عروض أسعار.</div>'}</div>`;
}

function makeFootprint(shape, length, width) {
  const x = length / 2, z = width / 2;
  const presets = {
    rectangle: [[-x,-z],[x,-z],[x,z],[-x,z]],
    l: [[-x,-z],[x/3,-z],[x/3,0],[x,0],[x,z],[-x,z]],
    u: [[-x,-z],[x,-z],[x,z],[x/3,z],[x/3,-z/3],[-x/3,-z/3],[-x/3,z],[-x,z]],
    t: [[-x,-z],[-x/3,-z],[-x/3,-z/3],[x/3,-z/3],[x/3,-z],[x,-z],[x,z/3],[x/3,z/3],[x/3,z],[-x/3,z],[-x/3,z/3],[-x,z/3]],
    hexagon: [[-x/2,-z],[x/2,-z],[x,0],[x/2,z],[-x/2,z],[-x,0]]
  };
  return (presets[shape] || presets.rectangle).map(([px,pz]) => ({x:px,z:pz}));
}
function parseFootprint(value) {
  const points = String(value || '').split(';').map(pair => pair.trim().split(/[，,]/).map(Number))
    .filter(pair => pair.length === 2 && pair.every(Number.isFinite))
    .map(([x,z]) => ({x,z}));
  if (points.length < 3 || points.length > 32) throw new Error('أدخل من 3 إلى 32 نقطة بالشكل: x,z; x,z; x,z');
  return points;
}
function attachFootprintDrawing() {
  const canvas=document.querySelector('#footprintDrawCanvas');
  if(!canvas || canvas.dataset.bound) return;
  canvas.dataset.bound='1';
  let drawing=false, draggingVertex=-1, last={x:0,y:0};
  const worldPoint=e=>{
    const rect=canvas.getBoundingClientRect(), dpr=canvas.width/Math.max(1,rect.width);
    const p={x:(e.clientX-rect.left)*dpr,y:(e.clientY-rect.top)*dpr};
    const scale=Math.min((canvas.width-70)/14,(canvas.height-70)/10);
    return {screen:p,world:{x:(p.x-canvas.width/2)/scale,z:(p.y-canvas.height/2)/scale}};
  };
  const nearestVertex=p=>{
    let best=-1,dist=22*(window.devicePixelRatio||1);
    (design.outline||[]).forEach((v,i)=>{const q=footprintCanvasPoint(v,canvas),d=Math.hypot(q.x-p.x,q.y-p.y);if(d<dist){dist=d;best=i;}});
    return best;
  };
  canvas.addEventListener('pointerdown',e=>{
    e.preventDefault(); canvas.setPointerCapture?.(e.pointerId);
    const p=worldPoint(e);
    if(design.mode==='draw'){
      if(!design.isDrawing){design.outline=[];design.isDrawing=true;}
      if(design.outline.length<32) design.outline.push(p.world);
      drawing=true; last=p.screen; drawFootprintCanvas(); return;
    }
    draggingVertex=nearestVertex(p.screen);
    if(draggingVertex<0){
      let best=Infinity,edge=-1; const pts=design.outline||[];
      for(let i=0;i<pts.length;i++){const a=footprintCanvasPoint(pts[i],canvas),b=footprintCanvasPoint(pts[(i+1)%pts.length],canvas);
        const dx=b.x-a.x,dy=b.y-a.y,t=Math.max(0,Math.min(1,((p.screen.x-a.x)*dx+(p.screen.y-a.y)*dy)/(dx*dx+dy*dy||1)));
        const d=Math.hypot(p.screen.x-(a.x+t*dx),p.screen.y-(a.y+t*dy));if(d<best){best=d;edge=i;}}
      if(best<24*(window.devicePixelRatio||1)){design.selectedEdge=edge;const a=pts[edge],b=pts[(edge+1)%pts.length];const field=document.querySelector('#edgeLengthInput');if(field)field.value=Math.hypot(b.x-a.x,b.z-a.z).toFixed(2);}
    }
    drawing=draggingVertex>=0; last=p.screen; drawFootprintCanvas();
  });
  canvas.addEventListener('pointermove',e=>{
    if(!drawing)return; e.preventDefault(); const p=worldPoint(e);
    if(design.mode==='draw'){
      if(Math.hypot(p.screen.x-last.x,p.screen.y-last.y)>16*(window.devicePixelRatio||1) && design.outline.length<32){design.outline.push(p.world);last=p.screen;drawFootprintCanvas();}
    } else if(draggingVertex>=0){design.outline[draggingVertex]=p.world;drawFootprintCanvas();}
  });
  const stop=()=>{drawing=false;draggingVertex=-1;};
  canvas.addEventListener('pointerup',stop);canvas.addEventListener('pointercancel',stop);
}
function updateDesignPreview() {
  const outline = design.outline?.length >= 3 ? design.outline : makeFootprint('rectangle', design.length, design.width);
  const height = Math.min(8, Math.max(2, Number(document.querySelector('#sceneHeight')?.value) || design.wallHeight || 3));
  design.wallHeight = height;
  const finish = document.querySelector('#sceneFinish')?.value || 'plaster';
  initConstructionScene(document.querySelector('#construction3d'), {
    length: design.length, width: design.width, height, type: 'room', finish, outline
  });
  const dims = document.querySelector('#sceneDimensions');
  if (dims) dims.textContent = design.length.toFixed(2) + ' م × ' + design.width.toFixed(2) + ' م · ' + outline.length + ' أضلاع';
  drawFootprintCanvas();
}
function footprintCanvasPoint(point, canvas) {
  const scale = Math.min((canvas.width - 70) / 14, (canvas.height - 70) / 10);
  return { x: canvas.width / 2 + point.x * scale, y: canvas.height / 2 + point.z * scale };
}
function drawFootprintCanvas() {
  const canvas = document.querySelector('#footprintDrawCanvas');
  if (!canvas) return;
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(320, Math.round(rect.width * dpr));
  const h = Math.max(260, Math.round(rect.height * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#111820'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#ffffff12'; ctx.lineWidth = 1;
  const grid = 25 * dpr;
  for (let x = 0; x < w; x += grid) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,h); ctx.stroke(); }
  for (let y = 0; y < h; y += grid) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(w,y); ctx.stroke(); }
  const points = design.outline || [];
  if (!points.length) {
    ctx.fillStyle = '#d9c18a'; ctx.font = (13*dpr)+'px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('ارسم حدود الغرفة بإصبعك هنا', w/2, h/2);
    return;
  }
  const screen = points.map(p => footprintCanvasPoint(p, canvas));
  ctx.lineWidth = 3*dpr; ctx.strokeStyle = '#e0b85e'; ctx.fillStyle = '#d6ad55';
  ctx.beginPath(); ctx.moveTo(screen[0].x, screen[0].y);
  screen.slice(1).forEach(p => ctx.lineTo(p.x,p.y));
  if (!design.isDrawing && screen.length >= 3) ctx.closePath();
  ctx.stroke();
  if (!design.isDrawing && screen.length >= 3) { ctx.globalAlpha=.13; ctx.fill(); ctx.globalAlpha=1; }
  screen.forEach((p,i) => {
    ctx.beginPath(); ctx.arc(p.x,p.y,5*dpr,0,Math.PI*2);
    ctx.fillStyle = '#fff0c5'; ctx.fill();
    ctx.fillStyle = '#17130c'; ctx.font = (10*dpr)+'px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle'; ctx.fillText(String(i+1),p.x,p.y);
  });
  const count = design.isDrawing ? screen.length-1 : screen.length;
  for(let i=0;i<count;i++){
    const a=screen[i], b=screen[(i+1)%screen.length];
    const mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};
    const length=Math.hypot(points[(i+1)%points.length].x-points[i].x,points[(i+1)%points.length].z-points[i].z);
    ctx.font=(11*dpr)+'px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillStyle=i===design.selectedEdge?'#ffe49b':'#ffffff';
    ctx.fillText(length.toFixed(2)+' m',mid.x,mid.y-10*dpr);
    if(i===design.selectedEdge){ctx.strokeStyle='#6bc7ff';ctx.lineWidth=7*dpr;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  }
}
function commitFootprint() {
  if (!design.outline || design.outline.length < 3) return notify('ارسم ثلاثة أضلاع على الأقل ثم اضغط إنهاء الرسم');
  design.isDrawing = false;
  const xs=design.outline.map(p=>p.x), zs=design.outline.map(p=>p.z);
  design.length=Math.max(1,Math.max(...xs)-Math.min(...xs));
  design.width=Math.max(1,Math.max(...zs)-Math.min(...zs));
  const lengthField=document.querySelector('#sceneLength'); if(lengthField) lengthField.value=design.length.toFixed(2);
  const widthField=document.querySelector('#sceneWidth'); if(widthField) widthField.value=design.width.toFixed(2);
  updateDesignPreview();
  notify('تم تحويل الرسم إلى مجسم ثلاثي الأبعاد');
}
function designPage() {
  return `
    ${heading('التصميم ثلاثي الأبعاد', 'ارسم مخطط غرفتك بإصبعك ثم حوّله مباشرة إلى مجسم قابل للتعديل.')}
    <section class="pb-panel pb-drawing-panel">
      <div class="pb-drawing-toolbar">
        <button class="pb-button pb-small" id="drawModeBtn" type="button">✎ وضع الرسم</button>
        <button class="pb-button pb-small" id="selectModeBtn" type="button">تعديل النقاط والأضلاع</button>
        <button class="pb-button pb-small" id="undoFootprintBtn" type="button">تراجع</button>
        <button class="pb-button pb-small" id="finishFootprintBtn" type="button">إنهاء الرسم</button>
        <button class="pb-danger" id="clearFootprintBtn" type="button">مسح</button>
      </div>
      <div class="pb-drawing-help" id="drawingHelp">ارسم بإصبعك داخل الشبكة. ارسم حدود الغرفة بشكل متصل، ثم اضغط «إنهاء الرسم».</div>
      <div class="pb-footprint-canvas-wrap"><canvas id="footprintDrawCanvas" aria-label="مساحة رسم مخطط الغرفة"></canvas></div>
      <div class="pb-drawing-dimensions">
        <label>ارتفاع الجدران (م)<input id="sceneHeight" type="number" min="2" max="8" step="0.05" value="${design.wallHeight || 3}"></label>
        <label>طول الضلع المحدد (م)<input id="edgeLengthInput" type="number" min="0.2" max="30" step="0.05" value=""></label>
        <button class="pb-button pb-small" id="applyEdgeLengthBtn" type="button">تطبيق طول الضلع</button>
      </div>
      <div class="pb-form-grid pb-3d-controls">
        <label>الطول الكلي (م)<input id="sceneLength" type="number" min="1" max="30" step="0.1" value="${design.length}"></label>
        <label>العرض الكلي (م)<input id="sceneWidth" type="number" min="1" max="30" step="0.1" value="${design.width}"></label>
        <label>الخامة<select id="sceneFinish"><option value="plaster">لياسة بيضاء</option><option value="concrete">خرسانة</option><option value="tile">بلاط</option><option value="wood">خشب</option><option value="ba13">ألواح BA13</option></select></label>
      </div>
      <div class="pb-3d-toolbar">
        <button class="pb-button pb-small" id="sceneReset" type="button">إعادة ضبط الكاميرا</button>
        <button class="pb-button pb-small" id="sceneCeiling" type="button">إظهار/إخفاء السقف</button>
        <span class="pb-3d-hint">اسحب المجسم لتدويره وقرّب بإصبعين.</span>
      </div>
      <div class="pb-3d-stage" id="construction3d"><div class="pb-3d-loading">جارٍ تجهيز النموذج ثلاثي الأبعاد…</div></div>
      <div class="pb-3d-caption"><strong>المجسم الهندسي الناتج عن رسمك</strong><span id="sceneDimensions">${design.length} م × ${design.width} م</span></div>
      <p class="pb-note">يمكنك تحديد ضلع في وضع التعديل ثم إدخال طوله، أو سحب نقاط الزوايا لتغيير شكل الغرفة. المجسم الهندسي يتبع الرسم والقياسات؛ التصيير الفوتوغرافي بالذكاء الاصطناعي يحتاج خدمة توليد صور متصلة بمفتاح API آمن.</p>
    </section>`;
}

function backupPage() {
  return `
    ${heading('النسخ الاحتياطي', 'احتفظ بنسخة من بياناتك أو استرجع نسخة سابقة.')}
    <div class="pb-panel">
      <h3>تصدير البيانات</h3><p>حمّل نسخة JSON تشمل المشاريع والزبائن والمواد والوثائق.</p>
      <button class="pb-button" id="exportBtn">تصدير نسخة احتياطية</button>
      <hr>
      <h3>استيراد نسخة احتياطية</h3>
      <p>تنبيه: الاستيراد يستبدل البيانات الحالية بالبيانات الموجودة في الملف.</p>
      <input type="file" id="importFile" accept=".json,application/json">
    </div>`;
}

function settingsPage() {
  return `
    ${heading('الإعدادات', 'إعدادات التطبيق واللغة.')}
    <div class="pb-panel">
      <h3>الحساب والمزامنة السحابية</h3>
      ${currentUser
        ? '<p>الحساب المتصل: <strong>' + esc(currentUser.email || 'حساب المستخدم') + '</strong></p><p class="pb-note">تُحفظ تغييراتك تلقائياً في حسابك السحابي عند توفر الإنترنت.</p><button class="pb-danger" id="cloudSignOut" type="button">تسجيل الخروج</button>'
        : '<p>أنشئ حساباً أو سجّل الدخول لحفظ بيانات المشاريع والمواد والوثائق في السحابة.</p><form id="authForm" class="pb-form-grid"><label>البريد الإلكتروني<input name="email" type="email" autocomplete="email" required placeholder="name@example.com"></label><label>كلمة المرور<input name="password" type="password" minlength="6" autocomplete="current-password" required placeholder="6 أحرف على الأقل"></label><label>العملية<select name="mode"><option value="login">تسجيل الدخول</option><option value="signup">إنشاء حساب جديد</option></select></label><button class="pb-button" type="submit">متابعة</button></form>'}
      <hr>
      <label>لغة الواجهة
        <select id="languageSelect">
          ${Object.entries(LANGUAGES).map(([code, info]) => `<option value="${code}" ${data.settings.language === code ? 'selected' : ''}>${info.name}</option>`).join('')}
        </select>
      </label>
      <p class="pb-note">يمكنك تغيير اللغة في أي وقت. تتغير اتجاهات الواجهة تلقائياً حسب اللغة، ويتم حفظ اختيارك على هذا الجهاز.</p>
      <p>العملة المعتمدة: الدينار الجزائري DZD.</p>
      <p>حفظ البيانات: على هذا الجهاز عبر التخزين المحلي.</p>
    </div>`;
}

function updateNetworkStatus() {
  const online = navigator.onLine;
  const el = document.querySelector('#networkStatus');
  if (!el) return;
  el.classList.toggle('offline', !online);
  el.innerHTML = '<span class="pb-network-dot"></span><span>' +
    (online ? 'متصل بالإنترنت' : 'غير متصل · وضع محلي') + '</span>';
}

window.addEventListener('online', updateNetworkStatus);
window.addEventListener('offline', updateNetworkStatus);

function render() {
  const pages = {
    home: homePage,
    calculator: calculatorPage,
    work: workPage,
    projects: projectsPage,
    clients: () => peoplePage('clients'),
    workers: () => peoplePage('workers'),
    materials: materialsPage,
    documents: documentsPage,
    design: designPage,
    backup: backupPage,
    settings: settingsPage
  };
  shell((pages[page] || homePage)());
  updateNetworkStatus();
  applyLanguage();
  if (page === 'home') initConstructionScene(document.querySelector('#homeConstruction3d'), { length: 5, width: 4, height: 3, type: 'room', finish: 'tile' });
  if (page === 'calculator' || page === 'work') { updateCalculatorFields(document.querySelector('#calcForm [name="type"]')?.value || selectedWork || 'ba13_ceiling'); updateRoomPhotoPreview(); }
  if (page === 'work') {
    const type = selectedWork || 'ba13_ceiling';
    const sceneType = type === 'ba13_ceiling' ? 'ceiling' : type === 'tiles' ? 'floor'
      : ['brick_wall','block_wall'].includes(type) ? 'masonry'
      : type === 'reinforcement' ? 'rebar'
      : ['electrical','plumbing'].includes(type) ? type
      : type === 'footing_concrete' ? 'footing'
      : type === 'column_concrete' ? 'column'
      : type === 'beam_concrete' ? 'beam'
      : type === 'excavation' ? 'excavation'
      : ['ba13_wall','paint','plaster'].includes(type) ? 'wall' : 'room';
    const finish = type === 'tiles' ? 'tile' : type.startsWith('ba13_') ? 'ba13'
      : ['footing_concrete','column_concrete','beam_concrete','excavation'].includes(type) ? 'concrete' : 'plaster';
    const modelHeight = ['footing_concrete','column_concrete','beam_concrete','excavation'].includes(type) ? 0.5 : 3;
    initConstructionScene(document.querySelector('#workConstructionCanvas'), {
      length: 5, width: 4, height: modelHeight, type: sceneType, finish, angle: 90,
      onSelect: info => {
        const editor = document.querySelector('#selectedObjectEditor');
        if (!editor) return;
        editor.hidden = !info;
        if (!info) return;
        const title = document.querySelector('#selectedObjectName');
        if (title) title.textContent = info.name;
        const values = { width: info.width, height: info.height, depth: info.depth, x: info.x, y: info.y, z: info.z };
        Object.entries(values).forEach(([key,value]) => {
          const field = editor.querySelector('[data-selected-prop="' + key + '"]');
          if (field) field.value = Number(value).toFixed(2);
        });
      }
    });
    updateWorkModelDimensions();
  }
  if (page === 'design') { updateDesignPreview(); attachFootprintDrawing(); }
}

function updateWorkModelDimensions() {
  const form = document.querySelector('#calcForm');
  if (!form) return;
  const read = name => Number(form.elements.namedItem(name)?.value) || 0;
  const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value.toFixed(2) + ' م'; };
  set('modelLengthValue', read('length'));
  set('modelWidthValue', read('width'));
  set('modelDepthValue', read('depth') || (Number(form.elements.namedItem('thickness')?.value) / 100) || 0.5);
  const angle = document.getElementById('modelAngleValue');
  const angleChip = document.getElementById('modelAngleChip');
  if (angle) angle.textContent = Math.max(45, Math.min(135, read('angle') || 90)) + '°';
  if (angleChip) angleChip.textContent = Math.max(45, Math.min(135, read('angle') || 90)) + '°';
  updateRoomPhotoPreview();
}
document.addEventListener('click', event => {
  const chip = event.target.closest('[data-focus-field]');
  if (!chip) return;
  let field = document.querySelector('#calcForm [name="' + chip.dataset.focusField + '"]');
  if (field?.closest('[hidden]')) field = document.querySelector('#calcForm [data-calc-field="depth"]:not([hidden]) input') || document.querySelector('#calcForm [data-calc-field="thickness"]:not([hidden]) input') || document.querySelector('#calcForm [data-calc-field="width"]:not([hidden]) input');
  if (field && !field.closest('[hidden]')) { field.focus(); field.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
});
let workModelTimer = null;
document.addEventListener('input', event => {
  const selectedField = event.target.closest('#selectedObjectEditor [data-selected-prop]');
  if (selectedField) {
    const editor = document.querySelector('#selectedObjectEditor');
    const read = key => Number(editor?.querySelector('[data-selected-prop="' + key + '"]')?.value);
    updateSelectedConstructionObject({
      width: read('width'), height: read('height'), depth: read('depth'),
      x: read('x'), y: read('y'), z: read('z')
    });
    return;
  }
  if (event.target.form?.id === 'calcForm' && ['length','width','depth','thickness','angle'].includes(event.target.name)) {
    updateWorkModelDimensions();
    if (page === 'work') {
      clearTimeout(workModelTimer);
      workModelTimer = setTimeout(() => {
        const form = document.querySelector('#calcForm');
        const type = selectedWork || 'ba13_ceiling';
        const sceneType = type === 'ba13_ceiling' ? 'ceiling' : type === 'tiles' ? 'floor'
          : ['brick_wall','block_wall'].includes(type) ? 'masonry'
          : type === 'reinforcement' ? 'rebar'
          : ['electrical','plumbing'].includes(type) ? type
          : type === 'footing_concrete' ? 'footing'
          : type === 'column_concrete' ? 'column'
          : type === 'beam_concrete' ? 'beam'
          : type === 'excavation' ? 'excavation'
          : ['ba13_wall','paint','plaster'].includes(type) ? 'wall' : 'room';
        const finish = type === 'tiles' ? 'tile' : type.startsWith('ba13_') ? 'ba13'
          : ['footing_concrete','column_concrete','beam_concrete','excavation'].includes(type) ? 'concrete' : 'plaster';
        initConstructionScene(document.querySelector('#workConstructionCanvas'), {
          length: Math.max(1, Math.min(30, Number(form.elements.namedItem('length')?.value) || 5)),
          width: Math.max(1, Math.min(30, Number(form.elements.namedItem('width')?.value) || 4)),
          height: ['footing_concrete','column_concrete','beam_concrete','excavation'].includes(type)
            ? Math.max(0.2, Math.min(8, Number(form.elements.namedItem('depth')?.value) || 0.5))
            : 3,
          type: sceneType, finish,
          onSelect: info => {
            const editor = document.querySelector('#selectedObjectEditor');
            if (!editor) return;
            editor.hidden = !info;
            if (!info) return;
            const title = document.querySelector('#selectedObjectName');
            if (title) title.textContent = info.name;
            const values = { width: info.width, height: info.height, depth: info.depth, x: info.x, y: info.y, z: info.z };
            Object.entries(values).forEach(([key,value]) => {
              const field = editor.querySelector('[data-selected-prop="' + key + '"]');
              if (field) field.value = Number(value).toFixed(2);
            });
          }
        });
      }, 320);
    }
  }
});

document.addEventListener('change', event => {
  if (event.target.form?.id === 'calcForm' && event.target.name === 'type') { updateRoomPhotoPreview(); return; }
  if (event.target.id === 'sceneShape') {
    const shape = event.target.value;
    const outline = document.querySelector('#sceneOutline');
    if (shape !== 'custom' && outline) {
      outline.value = makeFootprint(shape, design.length, design.width).map(p => p.x + ',' + p.z).join('; ');
      updateDesignPreview();
    }
    return;
  }
  if (['sceneLength','sceneWidth','sceneHeight','sceneFinish','sceneOutline'].includes(event.target.id)) {
    if (event.target.id === 'sceneLength' || event.target.id === 'sceneWidth') {
      const shape = document.querySelector('#sceneShape')?.value || 'rectangle';
      if (shape !== 'custom') {
        const length = Number(document.querySelector('#sceneLength')?.value) || design.length;
        const width = Number(document.querySelector('#sceneWidth')?.value) || design.width;
        const outline = document.querySelector('#sceneOutline');
        if (outline) outline.value = makeFootprint(shape, length, width).map(p => p.x + ',' + p.z).join('; ');
      }
    }
    updateDesignPreview();
    return;
  }
  if (event.target.id === 'languageSelect') {
    const selected = event.target.value;
    if (!LANGUAGES[selected]) return;
    data.settings.language = selected;
    save();
    render();
    notify('تم تغيير لغة الواجهة');
  }
});

document.addEventListener('click', event => {
  const jumpButton = event.target.closest('[data-work-jump]');
  if (jumpButton) {
    const target = jumpButton.dataset.workJump === 'model'
      ? document.querySelector('#workConstruction3d')
      : document.querySelector('#calcForm');
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (jumpButton.dataset.workJump === 'calculator') {
      const firstField = document.querySelector('#calcForm [name="length"]');
      firstField?.focus({ preventScroll: true });
    }
    return;
  }
  const workButton = event.target.closest('[data-work]');
  if (workButton) {
    selectedWork = workButton.dataset.work;
    calcResult = '';
    page = 'work';
    render();
    return;
  }
  const pageButton = event.target.closest('[data-page]');
  if (pageButton) {
    page = pageButton.dataset.page;
    render();
    return;
  }

  if (event.target.closest('#menuBtn')) {
    document.querySelector('#sidebar')?.classList.toggle('open');
    return;
  }

  const del = event.target.closest('[data-delete]');
  if (del) {
    const kind = del.dataset.delete;
    const recordId = Number(del.dataset.id);
    if (!confirm('هل تريد حذف هذا العنصر؟')) return;
    data[kind] = data[kind].filter(item => item.id !== recordId);
    save();
    render();
    notify('تم الحذف');
    return;
  }

  const editMaterial = event.target.closest('[data-edit-material]');
  if (editMaterial) {
    const material = data.materials.find(item => item.id === Number(editMaterial.dataset.editMaterial));
    if (!material) return;
    const entered = prompt('أدخل السعر الجديد بالدينار للمادة: ' + material.name, String(material.price));
    if (entered === null) return;
    const price = Number(entered);
    if (!Number.isFinite(price) || price < 0) return notify('السعر غير صحيح');
    material.price = price;
    save(); render(); notify('تم تحديث سعر المادة');
    return;
  }

  const print = event.target.closest('[data-print]');
  if (print) {
    const doc = data.documents.find(d => d.id === Number(print.dataset.print));
    if (doc) printDocument(doc);
    return;
  }

  if (event.target.closest('#cloudSignOut')) {
    signOut(auth).then(() => notify('تم تسجيل الخروج')).catch(() => notify('تعذر تسجيل الخروج'));
    return;
  }
  if (event.target.closest('#exportBtn')) exportBackup();
  if (event.target.closest('#drawModeBtn')) { design.mode='draw'; notify('وضع الرسم: ارسم حدود الغرفة بإصبعك'); }
  if (event.target.closest('#selectModeBtn')) { design.mode='select'; design.isDrawing=false; notify('وضع التعديل: اسحب الزوايا أو اختر ضلعاً'); drawFootprintCanvas(); }
  if (event.target.closest('#undoFootprintBtn')) { if(design.outline?.length){design.outline.pop();drawFootprintCanvas();} }
  if (event.target.closest('#clearFootprintBtn')) { design.outline=[];design.isDrawing=false;design.selectedEdge=-1;drawFootprintCanvas(); }
  if (event.target.closest('#finishFootprintBtn')) commitFootprint();
  if (event.target.closest('#applyEdgeLengthBtn')) {
    const i=design.selectedEdge, pts=design.outline||[], entered=Number(document.querySelector('#edgeLengthInput')?.value);
    if(i<0||pts.length<3)return notify('اختر ضلعاً أولاً في وضع التعديل');
    if(!(entered>0.1&&entered<=30))return notify('أدخل طولاً صحيحاً بين 0.1 و30 متر');
    const a=pts[i], j=(i+1)%pts.length, b=pts[j], old=Math.hypot(b.x-a.x,b.z-a.z);
    if(old<0.001)return notify('تعذر تعديل هذا الضلع');
    const dx=(b.x-a.x)/old*entered-b.x+a.x, dz=(b.z-a.z)/old*entered-b.z+a.z;
    if(j===0){pts[0]={x:b.x+dx,z:b.z+dz};}
    else for(let k=j;k<pts.length;k++)pts[k]={x:pts[k].x+dx,z:pts[k].z+dz};
    updateDesignPreview();notify('تم تحديث طول الضلع والمجسم');
  }
  if (event.target.closest('#sceneReset')) document.dispatchEvent(new CustomEvent('pb3d:reset'));
  if (event.target.closest('#sceneCeiling')) document.dispatchEvent(new CustomEvent('pb3d:toggle-ceiling'));
});

document.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const fd = new FormData(form);

  if (form.id === 'authForm') {
    const email = String(fd.get('email') || '').trim();
    const password = String(fd.get('password') || '');
    const mode = fd.get('mode');
    try {
      if (mode === 'signup') await createUserWithEmailAndPassword(auth, email, password);
      else await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      const messages = {
        'auth/email-already-in-use': 'هذا البريد مسجل مسبقاً. اختر تسجيل الدخول.',
        'auth/invalid-email': 'البريد الإلكتروني غير صحيح.',
        'auth/weak-password': 'كلمة المرور ضعيفة؛ استعمل 6 أحرف على الأقل.',
        'auth/invalid-credential': 'البريد أو كلمة المرور غير صحيحة.',
        'auth/network-request-failed': 'تحقق من اتصال الإنترنت وحاول مجدداً.',
        'auth/operation-not-allowed': 'تسجيل البريد وكلمة المرور غير مفعّل في Firebase Authentication. فعّل Email/Password من لوحة Firebase.',
        'auth/unauthorized-domain': 'هذا النطاق غير مسموح في Firebase. أضف نطاق التطبيق إلى Authorized domains.',
        'auth/user-disabled': 'تم تعطيل هذا الحساب. تواصل مع مسؤول المشروع.',
        'auth/too-many-requests': 'محاولات كثيرة. انتظر قليلاً ثم أعد المحاولة.',
        'auth/missing-password': 'أدخل كلمة المرور.',
        'auth/invalid-email': 'تحقق من كتابة البريد الإلكتروني بشكل صحيح.'
      };
      notify(messages[error.code] || 'تعذر إكمال العملية. تحقق من إعدادات Firebase وحاول مجدداً.');
    }
    return;
  }

  if (form.id === 'calcForm') {
    const length = Number(fd.get('length'));
    const width = Number(fd.get('width'));
    const type = fd.get('type');
    const area = length * width;
    const thickness = Number(fd.get('thickness')) || 0;
    const depth = Number(fd.get('depth')) || 0;
    const diameter = Number(fd.get('diameter')) || 0;
    const barCount = Math.max(1, Math.floor(Number(fd.get('barCount')) || 1));
    const linearRate = Number(fd.get('linearRate')) || 0;
    const coverage = Number(fd.get('coverage')) || 0;
    const coats = Math.max(1, Math.floor(Number(fd.get('coats')) || 1));
    const tileArea = Number(fd.get('tileArea')) || 0;
    const unitPrice = Math.max(0, Number(fd.get('unitPrice')) || 0);
    if (!(length > 0) || (type !== 'reinforcement' && !(width > 0))) return notify('أدخل قياسات صحيحة');
    let quantity = area, unit = 'م²', label = '', detail = '';
    if (type.startsWith('ba13_')) {
      const layers = type === 'ba13_double' ? 2 : 1;
      quantity = Math.ceil(area / 3.6) * layers;
      unit = 'لوح BA13';
      label = type === 'ba13_ceiling' ? 'بلاكو سقف' : type === 'ba13_double' ? 'بلاكو جدار مزدوج' : 'بلاكو جدار';
      detail = 'مساحة العمل: ' + area.toFixed(2) + ' م². مساحة اللوح المعتمدة: 3.6 م². عدد الطبقات: ' + layers + '. دون إضافة نسبة هدر.';
    } else if (type === 'tiles') {
      if (!(tileArea > 0)) return notify('أدخل مساحة صحيحة للبلاطة');
      quantity = Math.ceil(area / tileArea);
      unit = 'بلاطة'; label = 'التبليط';
      detail = 'مساحة البلاطة: ' + tileArea.toFixed(2) + ' م². دون نسبة هدر أو احتياط.';
    } else if (type === 'brick_wall' || type === 'block_wall') {
      const unitsPerM2 = Number(fd.get('unitsPerM2')) || 0;
      const mortarRate = Number(fd.get('consumption')) || 0;
      if (!(unitsPerM2 > 0 && mortarRate > 0)) return notify('أدخل معدل الوحدات واستهلاك المونة بشكل صحيح');
      quantity = Math.ceil(area * unitsPerM2);
      unit = type === 'brick_wall' ? 'حبة آجر' : 'حبة بلوك';
      label = type === 'brick_wall' ? 'بناء جدار بالآجر' : 'بناء جدار بالبلوك';
      detail = 'المساحة: ' + area.toFixed(2) + ' م². عدد الوحدات: ' + quantity + '. تقدير المونة: ' + (area * mortarRate).toFixed(1) + ' كغ حسب معدل الاستهلاك المدخل، دون هدر.';
    } else if (type === 'paint' || type === 'facade') {
      if (!(coverage > 0)) return notify('أدخل معدل تغطية صحيح');
      quantity = area * coats / coverage;
      unit = 'لتر تقريباً'; label = type === 'facade' ? 'طلاء الواجهة' : 'الطلاء';
      detail = 'المساحة: ' + area.toFixed(2) + ' م². الطبقات: ' + coats + '. التغطية: ' + coverage + ' م²/لتر.';
    } else if (type === 'concrete' || type === 'screed') {
      if (!(thickness > 0)) return notify('أدخل السماكة بالسنتيمتر');
      quantity = area * thickness / 100;
      unit = 'م³'; label = type === 'concrete' ? 'الخرسانة' : 'تسوية الأرضية';
      detail = 'المساحة: ' + area.toFixed(2) + ' م². السماكة: ' + thickness + ' سم.';
    } else if (['footing_concrete', 'column_concrete', 'beam_concrete'].includes(type)) {
      if (!(depth > 0)) return notify('أدخل العمق أو البعد الثاني بالمتر');
      quantity = length * width * depth;
      unit = 'م³';
      label = type === 'footing_concrete' ? 'خرسانة القواعد والأساسات' : type === 'column_concrete' ? 'خرسانة الأعمدة' : 'خرسانة الجسور';
      detail = 'الأبعاد المدخلة: ' + length.toFixed(2) + ' × ' + width.toFixed(2) + ' × ' + depth.toFixed(2) + ' م. الحجم الهندسي قبل خصم الفتحات أو احتساب أي زيادات تنفيذية.';
    } else if (type === 'excavation') {
      if (!(depth > 0)) return notify('أدخل عمق الحفر بالمتر');
      quantity = area * depth;
      unit = 'م³';
      label = 'الحفر والردم';
      detail = 'المساحة الأفقية: ' + area.toFixed(2) + ' م². العمق: ' + depth.toFixed(2) + ' م. الحجم الهندسي لا يشمل انتفاش التربة أو ميول جوانب الحفر.';
    } else if (type === 'reinforcement') {
      if (!(length > 0 && diameter > 0)) return notify('أدخل طول الحديد وقطره بشكل صحيح');
      quantity = barCount * length * diameter * diameter / 162;
      unit = 'كغ تقريباً';
      label = 'حديد التسليح';
      detail = 'عدد القضبان: ' + barCount + '. طول القضيب: ' + length.toFixed(2) + ' م. الطول الإجمالي: ' + (barCount * length).toFixed(2) + ' م. القطر: ' + diameter + ' ملم. الوزن النظري = العدد × الطول × القطر² ÷ 162. لا يشمل التراكب أو الخطافات أو تفاصيل القص والثني.';
    } else if (type === 'openings' || type === 'hvac') {
      quantity = area;
      unit = 'م² تقديري';
      label = type === 'openings' ? 'الأبواب والنوافذ والألمنيوم' : 'التدفئة والتكييف';
      detail = 'المساحة الهندسية المدخلة فقط. يلزم إدخال عدد الفتحات أو مخطط التوزيع والمواصفات للحصول على حصر تنفيذي دقيق.';
    } else if (type === 'electrical' || type === 'plumbing') {
      if (!(linearRate > 0)) return notify('أدخل معدل الأطوال بالمتر لكل متر مربع');
      quantity = area * linearRate;
      unit = 'متر طولي تقريباً';
      label = type === 'electrical' ? 'الكابلات الكهربائية' : 'أنابيب السباكة';
      detail = 'المساحة المرجعية: ' + area.toFixed(2) + ' م². المعدل المدخل: ' + linearRate + ' متر/م². هذا تقدير أولي فقط؛ الطول الحقيقي يتحدد بمسارات التركيب والمخططات.';
    } else {
      const consumption = Number(fd.get('consumption')) || 0;
      if (!(consumption > 0)) return notify('أدخل معدل استهلاك المادة');
      quantity = area * consumption;
      unit = 'كغ تقريباً';
      label = type === 'plaster' ? 'اللياسة والتلبيس' : 'العزل';
      detail = 'المساحة: ' + area.toFixed(2) + ' م². معدل الاستهلاك: ' + consumption + ' كغ/م². الكمية تقديرية وتتغير حسب نوع المنتج والسماكة وتعليمات الشركة.';
    }
    const cost = quantity * unitPrice;
    calcResult = '<div class="pb-result"><h2>نتيجة الحساب · ' + label + '</h2><div class="pb-stats">' +
      stat(type === 'reinforcement' ? 'الطول الإجمالي للقضبان' : 'مساحة العمل', type === 'reinforcement' ? (barCount * length).toFixed(2) + ' م' : area.toFixed(2) + ' م²', '▦') +
      stat('الكمية المطلوبة', (Number.isInteger(quantity) ? quantity : quantity.toFixed(2)) + ' ' + unit, '▤') +
      stat('التكلفة التقديرية', unitPrice > 0 ? money(cost) : 'لم يُدخل السعر', 'دج') +
      '</div><p>' + detail + '</p><p class="pb-note">لا تشمل النتيجة تلقائياً مواد التثبيت أو اللواصق أو الإكسسوارات أو اليد العاملة. أدخل الأسعار والاستهلاك الفعلي للحصول على تقدير أدق.</p></div>';
    render();
    return;
  }
  if (form.id === 'projectForm') {
    data.projects.push({ id: id(), name: fd.get('name').trim(), location: fd.get('location').trim(), area: Number(fd.get('area')) || 0 });
    save(); render(); notify('تمت إضافة المشروع');
    return;
  }

  if (form.id === 'personForm') {
    const kind = form.dataset.kind;
    data[kind].push({ id: id(), name: fd.get('name').trim(), phone: fd.get('phone').trim(), extra: fd.get('extra').trim() });
    save(); render(); notify('تمت الإضافة');
    return;
  }

  if (form.id === 'materialForm') {
    data.materials.push({ id: id(), name: fd.get('name').trim(), unit: fd.get('unit').trim(), price: Number(fd.get('price')) || 0 });
    save(); render(); notify('تمت إضافة المادة');
    return;
  }

  if (form.id === 'documentForm') {
    const quantity = Number(fd.get('quantity'));
    const price = Number(fd.get('price'));
    if (!(quantity > 0 && price >= 0)) return notify('تحقق من الكمية والسعر');
    data.documents.push({
      id: id(), type: fd.get('type'), client: fd.get('client').trim(),
      description: fd.get('description').trim(), quantity, price,
      total: quantity * price, date: new Date().toLocaleDateString('fr-FR')
    });
    save(); render(); notify('تم حفظ الوثيقة');
  }
});

document.addEventListener('change', event => {
  if (event.target.form?.id === 'calcForm' && event.target.name === 'type') updateCalculatorFields(event.target.value);
  if (event.target.id === 'sceneHeight' || event.target.id === 'sceneFinish') { updateDesignPreview(); }
  if (['sceneType', 'sceneLength', 'sceneWidth', 'sceneHeight', 'sceneFinish'].includes(event.target.id)) {
    if (event.target.id === 'sceneLength') design.length = Math.min(30, Math.max(1, Number(event.target.value) || 1));
    if (event.target.id === 'sceneWidth') design.width = Math.min(30, Math.max(1, Number(event.target.value) || 1));
    const stage = document.querySelector('#construction3d');
    if (stage) initConstructionScene(stage, {
      length: design.length, width: design.width,
      height: Math.min(8, Math.max(2, Number(document.querySelector('#sceneHeight')?.value) || 3)),
      type: document.querySelector('#sceneType')?.value || 'room',
      finish: document.querySelector('#sceneFinish')?.value || 'plaster'
    });
    const dims = document.querySelector('#sceneDimensions');
    if (dims) dims.textContent = `${design.length} م × ${design.width} م`;
  }

  if (event.target.id === 'importFile' && event.target.files?.[0]) {
    importBackup(event.target.files[0]);
  }
});

function exportBackup() {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'pro-build-3d-backup.json';
  a.click();
  URL.revokeObjectURL(url);
  notify('تم تجهيز النسخة الاحتياطية');
}

function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const incoming = JSON.parse(reader.result);
      const keys = ['projects', 'clients', 'workers', 'materials', 'documents'];
      if (!incoming || !keys.every(k => Array.isArray(incoming[k]))) throw new Error('invalid');
      if (!confirm('سيتم استبدال البيانات الحالية. هل تريد المتابعة؟')) return;
      data = {
        ...initial,
        ...incoming,
        settings: { ...initial.settings, ...(incoming.settings || {}) }
      };
      save(); render(); notify('تم استرجاع النسخة الاحتياطية');
    } catch {
      notify('الملف غير صالح أو ليس نسخة من التطبيق');
    }
  };
  reader.readAsText(file);
}

function printDocument(doc) {
  const w = window.open('', '_blank');
  if (!w) return notify('اسمح بفتح نافذة الطباعة من المتصفح');
  w.document.write(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">
    <title>${esc(doc.type)}</title><style>
    body{font-family:Arial,sans-serif;padding:35px;color:#222}
    h1{color:#9b762b}table{width:100%;border-collapse:collapse;margin-top:25px}
    td,th{border:1px solid #bbb;padding:12px;text-align:right}
    .total{font-size:22px;font-weight:bold;margin-top:25px}
    </style><h1>PRO BUILD 3D</h1><h2>${esc(doc.type)}</h2>
    <p>الزبون: ${esc(doc.client || 'غير محدد')}</p>
    <p>التاريخ: ${esc(doc.date)}</p>
    <table><tr><th>الوصف</th><th>الكمية</th><th>سعر الوحدة</th></tr>
    <tr><td>${esc(doc.description)}</td><td>${doc.quantity}</td><td>${money(doc.price)}</td></tr></table>
    <p class="total">المجموع: ${money(doc.total)}</p>
    <script>window.onload=()=>window.print()<\/script></html>`);
  w.document.close();
}

render();
