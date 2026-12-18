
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
  designs: [],
  settings: { language: 'ar', currency: 'DZD' }
};

let data;
try {
  const stored = JSON.parse(localStorage.getItem(KEY)) || {};
  data = { ...structuredClone(initial), ...stored, settings: { ...initial.settings, ...(stored.settings || {}) } };
  for (const key of ['projects','clients','workers','materials','documents','designs']) if (!Array.isArray(data[key])) data[key] = structuredClone(initial[key]);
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
          data = { ...initial, ...remote, designs: Array.isArray(remote.designs) ? remote.designs : [], settings: { ...initial.settings, ...(remote.settings || {}) } };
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
const EXTRA_TRANSLATIONS = {"fr":{"مساحة العمل":"Espace de travail","مساعد PRO BUILD الذكي":"Assistant intelligent PRO BUILD","مساعد الذكاء الاصطناعي":"Assistant IA","تحليل القياسات · اقتراح المواد · أفكار التصميم":"Analyse des mesures · matériaux · idées de conception","اكتب سؤالك أو وصف العمل":"Saisissez votre question ou décrivez les travaux","إرسال إلى المساعد الذكي ✧":"Envoyer à l’assistant IA ✧","افتح مساحة التخصص":"Ouvrir l’espace métier","التصميم 3D":"Conception 3D","أعمال البلاكو وحساباته":"Travaux BA13 et calculs","الرسم الهندسي والمجسمات":"Plans techniques et modèles 3D","مشاريعك المحفوظة":"Vos projets enregistrés","المواد والتكاليف":"Matériaux et coûts","إدارة العملاء":"Gestion des clients","التقارير وعروض الأسعار":"Rapports et devis","فتح مساحة العمل":"Ouvrir l’espace de travail","ارسم مخططك 2D وحوّله إلى مجسم قابل للتعديل.":"Dessinez votre plan 2D et transformez-le en modèle modifiable.","اسم المشروع":"Nom du projet","الموقع":"Emplacement","المساحة بالمتر²":"Surface en m²","إضافة مشروع":"Ajouter un projet","حفظ":"Enregistrer","حذف":"Supprimer","تعديل":"Modifier","اسم الزبون":"Nom du client","رقم الهاتف":"Téléphone","السعر بالدينار":"Prix en DZD","نوع الوثيقة":"Type de document","عرض سعر":"Devis","فاتورة":"Facture","نوع العمل":"Type de travaux","الطول بالمتر":"Longueur (m)","العرض بالمتر":"Largeur (m)","السماكة بالسنتيمتر":"Épaisseur (cm)","حساب":"Calculer","النتيجة":"Résultat","المساحة":"Surface","الكمية":"Quantité","المواد المطلوبة":"Matériaux nécessaires"},"en":{"مساحة العمل":"Workspace","مساعد PRO BUILD الذكي":"PRO BUILD Smart Assistant","مساعد الذكاء الاصطناعي":"AI Assistant","تحليل القياسات · اقتراح المواد · أفكار التصميم":"Measurement analysis · material suggestions · design ideas","اكتب سؤالك أو وصف العمل":"Enter your question or describe the work","إرسال إلى المساعد الذكي ✧":"Send to AI assistant ✧","افتح مساحة التخصص":"Open trade workspace","التصميم 3D":"3D design","أعمال البلاكو وحساباته":"BA13 work and calculations","الرسم الهندسي والمجسمات":"Technical drawings and 3D models","مشاريعك المحفوظة":"Your saved projects","المواد والتكاليف":"Materials and costs","إدارة العملاء":"Client management","التقارير وعروض الأسعار":"Reports and quotations","فتح مساحة العمل":"Open workspace","ارسم مخططك 2D وحوّله إلى مجسم قابل للتعديل.":"Draw your 2D plan and convert it into an editable model.","اسم المشروع":"Project name","الموقع":"Location","المساحة بالمتر²":"Area in m²","إضافة مشروع":"Add project","حفظ":"Save","حذف":"Delete","تعديل":"Edit","اسم الزبون":"Client name","رقم الهاتف":"Phone number","السعر بالدينار":"Price in DZD","نوع الوثيقة":"Document type","عرض سعر":"Quotation","فاتورة":"Invoice","نوع العمل":"Work type","الطول بالمتر":"Length (m)","العرض بالمتر":"Width (m)","السماكة بالسنتيمتر":"Thickness (cm)","حساب":"Calculate","النتيجة":"Result","المساحة":"Area","الكمية":"Quantity","المواد المطلوبة":"Required materials"},"es":{"مساحة العمل":"Espacio de trabajo","مساعد PRO BUILD الذكي":"Asistente inteligente PRO BUILD","مساعد الذكاء الاصطناعي":"Asistente de IA","تحليل القياسات · اقتراح المواد · أفكار التصميم":"Análisis de medidas · sugerencias de materiales · ideas de diseño","اكتب سؤالك أو وصف العمل":"Escribe tu pregunta o describe el trabajo","إرسال إلى المساعد الذكي ✧":"Enviar al asistente IA ✧","افتح مساحة التخصص":"Abrir espacio del oficio","التصميم 3D":"Diseño 3D","أعمال البلاكو وحساباته":"Trabajos BA13 y cálculos","الرسم الهندسي والمجسمات":"Planos técnicos y modelos 3D","مشاريعك المحفوظة":"Tus proyectos guardados","المواد والتكاليف":"Materiales y costes","إدارة العملاء":"Gestión de clientes","التقارير وعروض الأسعار":"Informes y presupuestos","فتح مساحة العمل":"Abrir espacio de trabajo","ارسم مخططك 2D وحوّله إلى مجسم قابل للتعديل.":"Dibuja tu plano 2D y conviértelo en un modelo editable.","اسم المشروع":"Nombre del proyecto","الموقع":"Ubicación","المساحة بالمتر²":"Superficie en m²","إضافة مشروع":"Añadir proyecto","حفظ":"Guardar","حذف":"Eliminar","تعديل":"Editar","اسم الزبون":"Nombre del cliente","رقم الهاتف":"Teléfono","السعر بالدينار":"Precio en DZD","نوع الوثيقة":"Tipo de documento","عرض سعر":"Presupuesto","فاتورة":"Factura","نوع العمل":"Tipo de trabajo","الطول بالمتر":"Longitud (m)","العرض بالمتر":"Anchura (m)","السماكة بالسنتيمتر":"Espesor (cm)","حساب":"Calcular","النتيجة":"Resultado","المساحة":"Superficie","الكمية":"Cantidad","المواد المطلوبة":"Materiales necesarios"},"de":{"مساحة العمل":"Arbeitsbereich","مساعد PRO BUILD الذكي":"PRO BUILD KI-Assistent","مساعد الذكاء الاصطناعي":"KI-Assistent","تحليل القياسات · اقتراح المواد · أفكار التصميم":"Maßanalyse · Materialvorschläge · Gestaltungsideen","اكتب سؤالك أو وصف العمل":"Geben Sie Ihre Frage ein oder beschreiben Sie die Arbeit","إرسال إلى المساعد الذكي ✧":"An KI-Assistent senden ✧","افتح مساحة التخصص":"Gewerk-Arbeitsbereich öffnen","التصميم 3D":"3D-Entwurf","أعمال البلاكو وحساباته":"BA13-Arbeiten und Berechnungen","الرسم الهندسي والمجسمات":"Technische Zeichnungen und 3D-Modelle","مشاريعك المحفوظة":"Ihre gespeicherten Projekte","المواد والتكاليف":"Materialien und Kosten","إدارة العملاء":"Kundenverwaltung","التقارير وعروض الأسعار":"Berichte und Angebote","فتح مساحة العمل":"Arbeitsbereich öffnen","ارسم مخططك 2D وحوّله إلى مجسم قابل للتعديل.":"Zeichnen Sie Ihren 2D-Plan und wandeln Sie ihn in ein bearbeitbares Modell um.","اسم المشروع":"Projektname","الموقع":"Standort","المساحة بالمتر²":"Fläche in m²","إضافة مشروع":"Projekt hinzufügen","حفظ":"Speichern","حذف":"Löschen","تعديل":"Bearbeiten","اسم الزبون":"Kundenname","رقم الهاتف":"Telefonnummer","السعر بالدينار":"Preis in DZD","نوع الوثيقة":"Dokumenttyp","عرض سعر":"Angebot","فاتورة":"Rechnung","نوع العمل":"Arbeitstyp","الطول بالمتر":"Länge (m)","العرض بالمتر":"Breite (m)","السماكة بالسنتيمتر":"Dicke (cm)","حساب":"Berechnen","النتيجة":"Ergebnis","المساحة":"Fläche","الكمية":"Menge","المواد المطلوبة":"Benötigte Materialien"},"it":{"مساحة العمل":"Area di lavoro","مساعد PRO BUILD الذكي":"Assistente intelligente PRO BUILD","مساعد الذكاء الاصطناعي":"Assistente IA","تحليل القياسات · اقتراح المواد · أفكار التصميم":"Analisi delle misure · suggerimenti sui materiali · idee di design","اكتب سؤالك أو وصف العمل":"Scrivi la tua domanda o descrivi il lavoro","إرسال إلى المساعد الذكي ✧":"Invia all’assistente IA ✧","افتح مساحة التخصص":"Apri lo spazio del mestiere","التصميم 3D":"Progettazione 3D","أعمال البلاكو وحساباته":"Lavori BA13 e calcoli","الرسم الهندسي والمجسمات":"Disegni tecnici e modelli 3D","مشاريعك المحفوظة":"I tuoi progetti salvati","المواد والتكاليف":"Materiali e costi","إدارة العملاء":"Gestione clienti","التقارير وعروض الأسعار":"Rapporti e preventivi","فتح مساحة العمل":"Apri area di lavoro","ارسم مخططك 2D وحوّله إلى مجسم قابل للتعديل.":"Disegna la pianta 2D e trasformala in un modello modificabile.","اسم المشروع":"Nome progetto","الموقع":"Posizione","المساحة بالمتر²":"Superficie in m²","إضافة مشروع":"Aggiungi progetto","حفظ":"Salva","حذف":"Elimina","تعديل":"Modifica","اسم الزبون":"Nome cliente","رقم الهاتف":"Numero di telefono","السعر بالدينار":"Prezzo in DZD","نوع الوثيقة":"Tipo di documento","عرض سعر":"Preventivo","فاتورة":"Fattura","نوع العمل":"Tipo di lavoro","الطول بالمتر":"Lunghezza (m)","العرض بالمتر":"Larghezza (m)","السماكة بالسنتيمتر":"Spessore (cm)","حساب":"Calcola","النتيجة":"Risultato","المساحة":"Superficie","الكمية":"Quantità","المواد المطلوبة":"Materiali necessari"},"tr":{"مساحة العمل":"Çalışma alanı","مساعد PRO BUILD الذكي":"PRO BUILD Akıllı Asistanı","مساعد الذكاء الاصطناعي":"Yapay zekâ asistanı","تحليل القياسات · اقتراح المواد · أفكار التصميم":"Ölçüm analizi · malzeme önerileri · tasarım fikirleri","اكتب سؤالك أو وصف العمل":"Sorunuzu yazın veya işi açıklayın","إرسال إلى المساعد الذكي ✧":"Yapay zekâ asistanına gönder ✧","افتح مساحة التخصص":"Uzmanlık çalışma alanını aç","التصميم 3D":"3B tasarım","أعمال البلاكو وحساباته":"BA13 işleri ve hesaplamaları","الرسم الهندسي والمجسمات":"Teknik çizimler ve 3B modeller","مشاريعك المحفوظة":"Kaydedilen projeleriniz","المواد والتكاليف":"Malzemeler ve maliyetler","إدارة العملاء":"Müşteri yönetimi","التقارير وعروض الأسعار":"Raporlar ve teklifler","فتح مساحة العمل":"Çalışma alanını aç","ارسم مخططك 2D وحوّله إلى مجسم قابل للتعديل.":"2B planınızı çizin ve düzenlenebilir bir modele dönüştürün.","اسم المشروع":"Proje adı","الموقع":"Konum","المساحة بالمتر²":"m² cinsinden alan","إضافة مشروع":"Proje ekle","حفظ":"Kaydet","حذف":"Sil","تعديل":"Düzenle","اسم الزبون":"Müşteri adı","رقم الهاتف":"Telefon numarası","السعر بالدينار":"DZD cinsinden fiyat","نوع الوثيقة":"Belge türü","عرض سعر":"Teklif","فاتورة":"Fatura","نوع العمل":"İş türü","الطول بالمتر":"Uzunluk (m)","العرض بالمتر":"Genişlik (m)","السماكة بالسنتيمتر":"Kalınlık (cm)","حساب":"Hesapla","النتيجة":"Sonuç","المساحة":"Alan","الكمية":"Miktar","المواد المطلوبة":"Gerekli malzemeler"},"pt":{"مساحة العمل":"Espaço de trabalho","مساعد PRO BUILD الذكي":"Assistente inteligente PRO BUILD","مساعد الذكاء الاصطناعي":"Assistente de IA","تحليل القياسات · اقتراح المواد · أفكار التصميم":"Análise de medidas · sugestões de materiais · ideias de design","اكتب سؤالك أو وصف العمل":"Escreva sua pergunta ou descreva o trabalho","إرسال إلى المساعد الذكي ✧":"Enviar ao assistente IA ✧","افتح مساحة التخصص":"Abrir espaço da especialidade","التصميم 3D":"Design 3D","أعمال البلاكو وحساباته":"Trabalhos BA13 e cálculos","الرسم الهندسي والمجسمات":"Desenhos técnicos e modelos 3D","مشاريعك المحفوظة":"Seus projetos salvos","المواد والتكاليف":"Materiais e custos","إدارة العملاء":"Gestão de clientes","التقارير وعروض الأسعار":"Relatórios e orçamentos","فتح مساحة العمل":"Abrir espaço de trabalho","ارسم مخططك 2D وحوّله إلى مجسم قابل للتعديل.":"Desenhe sua planta 2D e converta-a em um modelo editável.","اسم المشروع":"Nome do projeto","الموقع":"Localização","المساحة بالمتر²":"Área em m²","إضافة مشروع":"Adicionar projeto","حفظ":"Guardar","حذف":"Eliminar","تعديل":"Editar","اسم الزبون":"Nome do cliente","رقم الهاتف":"Telefone","السعر بالدينار":"Preço em DZD","نوع الوثيقة":"Tipo de documento","عرض سعر":"Orçamento","فاتورة":"Fatura","نوع العمل":"Tipo de trabalho","الطول بالمتر":"Comprimento (m)","العرض بالمتر":"Largura (m)","السماكة بالسنتيمتر":"Espessura (cm)","حساب":"Calcular","النتيجة":"Resultado","المساحة":"Área","الكمية":"Quantidade","المواد المطلوبة":"Materiais necessários"},"zh":{"مساحة العمل":"工作区","مساعد PRO BUILD الذكي":"PRO BUILD 智能助手","مساعد الذكاء الاصطناعي":"人工智能助手","تحليل القياسات · اقتراح المواد · أفكار التصميم":"测量分析 · 材料建议 · 设计创意","اكتب سؤالك أو وصف العمل":"输入问题或描述施工内容","إرسال إلى المساعد الذكي ✧":"发送给 AI 助手 ✧","افتح مساحة التخصص":"打开专业工作区","التصميم 3D":"三维设计","أعمال البلاكو وحساباته":"BA13 工程与计算","الرسم الهندسي والمجسمات":"技术图纸与三维模型","مشاريعك المحفوظة":"已保存的项目","المواد والتكاليف":"材料与成本","إدارة العملاء":"客户管理","التقارير وعروض الأسعار":"报告与报价","فتح مساحة العمل":"打开工作区","ارسم مخططك 2D وحوّله إلى مجسم قابل للتعديل.":"绘制二维平面图并转换为可编辑模型。","اسم المشروع":"项目名称","الموقع":"位置","المساحة بالمتر²":"面积（平方米）","إضافة مشروع":"添加项目","حفظ":"保存","حذف":"删除","تعديل":"编辑","اسم الزبون":"客户名称","رقم الهاتف":"电话号码","السعر بالدينار":"DZD 价格","نوع الوثيقة":"文档类型","عرض سعر":"报价单","فاتورة":"发票","نوع العمل":"工作类型","الطول بالمتر":"长度（米）","العرض بالمتر":"宽度（米）","السماكة بالسنتيمتر":"厚度（厘米）","حساب":"计算","النتيجة":"结果","المساحة":"面积","الكمية":"数量","المواد المطلوبة":"所需材料"}};
Object.entries(EXTRA_TRANSLATIONS).forEach(([code, strings]) => { if (LANGUAGES[code]) Object.assign(LANGUAGES[code].strings, strings); });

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
  ['ai', 'مساعد الذكاء الاصطناعي', '✧'],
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
        <button class="pb-language-shortcut" data-page="settings" type="button" aria-label="تغيير اللغة">🌐 ${LANGUAGES[data.settings.language]?.name || "العربية"}</button>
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
          <div class="pb-side-foot">PRO BUILD 3D · الإصدار 2.2.0</div>
        </aside>
        <main class="pb-main">${content}</main>
      </div>
      <nav class="pb-bottom-nav" aria-label="التنقل الرئيسي">
        <button data-page="home" class="${page === 'home' ? 'active' : ''}"><span>⌂</span><small>الرئيسية</small></button>
        <button data-page="projects" class="${page === 'projects' ? 'active' : ''}"><span>▤</span><small>مشاريعي</small></button>
        <button data-page="calculator" class="${page === 'calculator' || page === 'work' ? 'active' : ''}"><span>▦</span><small>الحسابات</small></button>
        <button data-page="design" class="${page === 'design' ? 'active' : ''}"><span>◇</span><small>التصميم 3D</small></button>
        <button id="bottomMore" type="button"><span>☰</span><small>المزيد</small></button>
      </nav>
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
  const dashboardTiles = [
    ['work','BA13','▦','أعمال البلاكو وحساباته'],
    ['design','التصميم 3D','◇','الرسم الهندسي والمجسمات'],
    ['projects','المشاريع','▤','مشاريعك المحفوظة'],
    ['materials','المواد والأسعار','▥','المواد والتكاليف'],
    ['clients','الزبائن','♙','إدارة العملاء'],
    ['documents','الفواتير والعروض','▧','التقارير وعروض الأسعار']
  ];
  return `
    <section class="pb-hero pb-hero-reference">
      <div><span class="pb-kicker">PROFESSIONAL CONSTRUCTION</span>
        <h1>مرحباً بك في PRO BUILD 3D</h1>
        <p>منصة احترافية لحسابات البناء والتصميم الهندسي ثلاثي الأبعاد.</p>
      </div>
      <div class="pb-hero-mark">PRO BUILD <strong>3D</strong></div>
    </section>
    <h2 class="pb-section-title">أدوات التطبيق</h2>
    <div class="pb-cards pb-dashboard-six">
      ${dashboardTiles.map(([key,label,icon,description]) => `
        <button class="pb-card" data-page="${key}" type="button">
          <span class="pb-card-icon">${icon}</span><strong>${label}</strong>
          <small>${description}</small>
        </button>`).join('')}
    </div>
    <h2 class="pb-section-title">مساحة العمل</h2>
    <div class="pb-stats">
      ${stat('المشاريع', total, '▤')}
      ${stat('الزبائن', clients, '♙')}
      ${stat('المواد', materials, '▥')}
      ${stat('الفواتير والعروض', docs, '▧')}
    </div>
    <div class="pb-workspace-shortcut">
      <div><strong>التصميم الهندسي ثلاثي الأبعاد</strong><small>ارسم مخططك 2D وحوّله إلى مجسم قابل للتعديل.</small></div>
      <button class="pb-button" data-page="design" type="button">فتح مساحة العمل</button>
    </div>
    <h2 class="pb-section-title">جميع تخصصات البناء والتشطيب</h2>
    <p class="pb-services-intro">كل تخصص يفتح مساحة عمل مستقلة بحساباته ومجسمه وأدواته.</p>
    <div class="pb-service-gallery">
      ${[
        ['الحفر والردم',serviceImage1,'excavation'],['الأساسات والخرسانة',serviceImage2,'footing_concrete'],['الحديد والتسليح',serviceImage3,'reinforcement'],['البناء بالطوب والحجر',serviceImage4,'brick_wall'],
        ['الأعمدة والجسور والسلالم',serviceImage5,'column_concrete'],['البلاكو والأسقف',serviceImage6,'ba13_ceiling'],['التلييس واللياسة',serviceImage7,'plaster'],['الجبس والديكور',serviceImage8,'ba13_wall'],
        ['العزل المائي والحراري',serviceImage9,'insulation'],['السيراميك والرخام',serviceImage10,'tiles'],['الطلاء والدهان',serviceImage11,'paint'],['الكهرباء والإنارة',serviceImage12,'electrical'],
        ['السباكة والصرف الصحي',serviceImage13,'plumbing'],['الأبواب والنوافذ والألمنيوم',serviceImage14,'openings'],['الواجهات الخارجية',serviceImage15,'facade'],['التدفئة والتكييف',serviceImage16,'hvac']
      ].map(([label,image,work]) => `
        <button class="pb-service-tile" data-work="${work}" type="button">
          <img src="${image}" alt="${label}" loading="lazy">
          <span>${label}</span><small>افتح مساحة التخصص ←</small>
        </button>`).join('')}
    </div>
    <div class="pb-note">تُحفظ الحسابات والمشاريع محلياً، ويمكن مزامنتها عبر Firebase عند تسجيل الدخول وتوفر الإنترنت.</div>
    <footer class="pb-app-footer">PRO BUILD 3D © 2026</footer>`;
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
  if (['electrical', 'plumbing', 'hvac'].includes(type)) visible.add('linearRate');
  if (type === 'openings') ['openingCount', 'openingWidth', 'openingHeight'].forEach(x => visible.add(x));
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
          <option value="openings">الأبواب والنوافذ والفتحات</option>
          <option value="hvac">مسارات التدفئة والتكييف</option>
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
        <label data-calc-field="linearRate">معدل الكابل أو الأنبوب أو المسار متر/م²<input name="linearRate" type="number" min="0.01" step="0.01" value="2"></label>
        <label data-calc-field="openingCount">عدد الفتحات<input name="openingCount" type="number" min="1" step="1" value="1"></label>
        <label data-calc-field="openingWidth">عرض الفتحة بالمتر<input name="openingWidth" type="number" min="0.1" step="0.01" value="0.9"></label>
        <label data-calc-field="openingHeight">ارتفاع الفتحة بالمتر<input name="openingHeight" type="number" min="0.1" step="0.01" value="2.1"></label>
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
  if (!design.outline) design.outline = makeFootprint('rectangle', design.length, design.width);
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
      <div class="pb-design-save-row"><label>اسم التصميم<input id="designNameInput" maxlength="80" placeholder="مثال: مخطط غرفة النوم"></label><button class="pb-button" id="saveDesignBtn" type="button">حفظ التصميم 2D و3D</button></div>
      <div class="pb-saved-designs"><h3>التصاميم المحفوظة</h3><div class="pb-list">${data.designs.length ? data.designs.map(item => `<article class="pb-item"><div><strong>${esc(item.name)}</strong><small>${Number(item.length).toFixed(2)} × ${Number(item.width).toFixed(2)} م · ${esc(item.date || '')}</small></div><div class="pb-actions"><button class="pb-button pb-small" data-load-design="${item.id}" type="button">فتح</button><button class="pb-danger" data-delete="designs" data-id="${item.id}" type="button">حذف</button></div></article>`).join('') : '<div class="pb-empty">لا توجد تصاميم محفوظة بعد.</div>'}</div></div>
      <p class="pb-note">يمكنك تحديد ضلع في وضع التعديل ثم إدخال طوله، أو سحب نقاط الزوايا لتغيير شكل الغرفة. المجسم الهندسي يتبع الرسم والقياسات؛ التصيير الفوتوغرافي بالذكاء الاصطناعي يحتاج خدمة توليد صور متصلة بمفتاح API آمن.</p>
    </section>`;
}

function aiPage() {
  return `
    ${heading('مساعد PRO BUILD الذكي', 'مساعد متخصص في البناء والحسابات والتصميم.')}
    <section class="pb-panel pb-ai-panel">
      <div class="pb-ai-intro"><span class="pb-ai-mark">✧</span><div><strong>مساعد الذكاء الاصطناعي</strong><small>تحليل القياسات · اقتراح المواد · أفكار التصميم</small></div></div>
      <form id="aiForm" class="pb-ai-form">
        <label>اكتب سؤالك أو وصف العمل
          <textarea name="prompt" rows="4" required placeholder="مثال: عندي غرفة طولها 5م وعرضها 4م وارتفاعها 3م، ساعدني في تخطيط أعمال البلاكو..."></textarea>
        </label>
        <button class="pb-button" type="submit">إرسال إلى المساعد الذكي ✧</button>
      </form>
      <div id="aiReply" class="pb-ai-reply" aria-live="polite">اكتب طلبك لبدء المحادثة. المساعد لا يعطي بديلاً عن مراجعة مهندس مختص في القرارات الإنشائية.</div>
      <p class="pb-note">يتطلب المساعد ربط نقطة خدمة آمنة على الخادم. لا تضع مفتاح API سرياً داخل التطبيق أو ملفات الواجهة.</p>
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
    ai: aiPage,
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
      : type === 'paint' ? 'paint'
      : type === 'plaster' ? 'plaster'
      : type === 'insulation' ? 'insulation'
      : type === 'openings' ? 'openings'
      : type === 'facade' ? 'facade'
      : type === 'hvac' ? 'hvac'
      : type === 'ba13_wall' ? 'wall' : 'room';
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
  if (event.target.form?.id === 'calcForm' && event.target.name === 'type') updateCalculatorFields(event.target.value);
  if (event.target.id === 'sceneHeight' || event.target.id === 'sceneFinish') updateDesignPreview();
  if (event.target.id === 'sceneLength' || event.target.id === 'sceneWidth') {
    const oldLength=design.length, oldWidth=design.width;
    design.length=Math.max(1,Math.min(30,Number(document.querySelector('#sceneLength')?.value)||oldLength));
    design.width=Math.max(1,Math.min(30,Number(document.querySelector('#sceneWidth')?.value)||oldWidth));
    if(design.outline?.length>=3){
      const xs=design.outline.map(p=>p.x),zs=design.outline.map(p=>p.z);
      const minX=Math.min(...xs),maxX=Math.max(...xs),minZ=Math.min(...zs),maxZ=Math.max(...zs);
      const cx=(minX+maxX)/2,cz=(minZ+maxZ)/2;
      const sx=design.length/Math.max(.001,maxX-minX),sz=design.width/Math.max(.001,maxZ-minZ);
      design.outline=design.outline.map(p=>({x:cx+(p.x-cx)*sx,z:cz+(p.z-cz)*sz}));
    } else design.outline=makeFootprint('rectangle',design.length,design.width);
    updateDesignPreview();
  }
  if (event.target.id === 'importFile' && event.target.files?.[0]) importBackup(event.target.files[0]);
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
      if (!incoming || !['projects', 'clients', 'workers', 'materials', 'documents'].every(k => Array.isArray(incoming[k]))) throw new Error('invalid');
      if (!Array.isArray(incoming.designs)) incoming.designs = [];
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


function calculateConstruction(form) {
  const value = name => Math.max(0, Number(form.elements.namedItem(name)?.value) || 0);
  const type = form.elements.namedItem('type')?.value || 'ba13_ceiling';
  const length=value('length'), width=value('width'), area=length*width;
  const thickness=value('thickness')/100, depth=value('depth');
  let quantity=area, unit='م²', details=[];
  const round=(n,d=2)=>Number(n.toFixed(d));
  if (['concrete','screed'].includes(type)) {
    quantity=area*thickness; unit='م³'; details.push('حجم الخرسانة/التسوية');
  } else if (['footing_concrete','column_concrete','beam_concrete','excavation'].includes(type)) {
    quantity=area*depth; unit='م³'; details.push(type==='excavation'?'حجم الحفر':'حجم الخرسانة');
  } else if (type==='tiles') {
    const tileArea=value('tileArea')||0.36;
    quantity=Math.ceil(area/tileArea); unit='بلاطة'; details.push('مساحة التغطية: '+round(quantity*tileArea)+' م²');
  } else if (['paint','facade'].includes(type)) {
    const coverage=value('coverage')||10, coats=Math.max(1,value('coats')||2);
    quantity=area*coats/coverage; unit='لتر'; details.push('عدد الطبقات: '+coats+' · التغطية: '+round(area*coats)+' م²');
  } else if (['brick_wall','block_wall'].includes(type)) {
    quantity=area*(value('unitsPerM2')||25); unit='قطعة'; details.push('مساحة الجدار: '+round(area)+' م²');
  } else if (['plaster','insulation'].includes(type)) {
    quantity=area*(value('consumption')||12); unit='كغ'; details.push('مساحة التغطية: '+round(area)+' م²');
  } else if (type==='reinforcement') {
    const diameter=value('diameter')||12, bars=value('barCount')||10;
    quantity=length*bars*(diameter*diameter/162); unit='كغ'; details.push('الطول الإجمالي للقضبان: '+round(length*bars)+' م');
  } else if (['electrical','plumbing','hvac'].includes(type)) {
    quantity=area*(value('linearRate')||2); unit='م طولي'; details.push('المساحة المرجعية: '+round(area)+' م² · معدل التمديد المدخل: '+(value('linearRate')||2)+' م/م²');
  } else if (type === 'openings') {
    const count=Math.max(1,Math.floor(value('openingCount')||1));
    const openingArea=(value('openingWidth')||0.9)*(value('openingHeight')||2.1);
    quantity=count*openingArea; unit='م²'; details.push('عدد الفتحات: '+count+' · مساحة الفتحة الواحدة: '+round(openingArea)+' م² · المساحة الإجمالية: '+round(quantity)+' م²');
  } else if (type.startsWith('ba13_')) {
    quantity=type==='ba13_ceiling'||type==='ba13_double'?Math.ceil(area/2.88)* (type==='ba13_double'?2:1):Math.ceil(area/2.88);
    unit='لوح BA13'; details.push('المساحة: '+round(area)+' م² · اللوح القياسي محسوب على 2.88 م²');
  }
  const unitPrice=value('unitPrice'), total=quantity*unitPrice;
  const output=document.querySelector('#calcOutput');
  if(output) output.innerHTML='<div class="pb-result"><h3>نتيجة الحساب</h3><div class="pb-result-grid"><div><small>الكمية التقديرية</small><strong>'+round(quantity,2).toLocaleString('fr-FR')+' '+unit+'</strong></div><div><small>المساحة</small><strong>'+round(area,2)+' م²</strong></div><div><small>السعر الإجمالي</small><strong>'+money(total)+'</strong></div></div><p>'+details.join(' · ')+'</p><small>النتيجة تقديرية حسب القياسات والمدخلات؛ لا تضاف نسبة هدر تلقائياً.</small></div>';
  calcResult=output?.innerHTML||null;
  output?.scrollIntoView({behavior:'smooth',block:'nearest'});
}

document.addEventListener('click', event => {
  const button=event.target.closest('button');
  if(!button) return;
  if(button.dataset.page){page=button.dataset.page;render();return;}
  if(button.dataset.work){selectedWork=button.dataset.work;page='work';render();return;}
  if(button.dataset.workJump){
    const target=button.dataset.workJump==='model'?'#workConstruction3d':'#calcForm';
    document.querySelector(target)?.scrollIntoView({behavior:'smooth',block:'start'});return;
  }
  if(button.dataset.delete){
    const key=button.dataset.delete, recordId=Number(button.dataset.id);
    if(!Array.isArray(data[key])) return;
    data[key]=data[key].filter(item=>Number(item.id)!==recordId);save();render();notify('تم الحذف');return;
  }
  if(button.dataset.editMaterial){
    const item=data.materials.find(x=>Number(x.id)===Number(button.dataset.editMaterial));
    if(!item)return;
    const next=prompt('أدخل السعر الجديد بالدينار',String(item.price));
    if(next===null)return;
    const price=Number(next);if(!Number.isFinite(price)||price<0)return notify('أدخل سعراً صحيحاً');
    item.price=price;save();render();notify('تم تحديث السعر');return;
  }
  if(button.dataset.print){
    const docItem=data.documents.find(x=>Number(x.id)===Number(button.dataset.print));
    if(docItem)printDocument(docItem);return;
  }
  if(button.id==='menuBtn'||button.id==='bottomMore'){document.querySelector('#sidebar')?.classList.toggle('open');return;}
  if(button.id==='sceneReset'){document.dispatchEvent(new Event('pb3d:reset'));return;}
  if(button.id==='saveDesignBtn'){
    const name=String(document.querySelector('#designNameInput')?.value||'').trim();
    if(!name)return notify('اكتب اسماً للتصميم أولاً');
    if(!design.outline||design.outline.length<3)return notify('أكمل رسم ثلاثة أضلاع على الأقل');
    const finish=document.querySelector('#sceneFinish')?.value||'plaster';
    data.designs.push({id:id(),name,length:design.length,width:design.width,height:design.wallHeight||3,finish,outline:design.outline.map(p=>({x:Number(p.x),z:Number(p.z)})),date:new Date().toLocaleDateString('fr-DZ')});
    save();render();notify('تم حفظ التصميم بنجاح');return;
  }
  if(button.dataset.loadDesign){
    const item=data.designs.find(x=>Number(x.id)===Number(button.dataset.loadDesign));
    if(!item)return;
    design={...design,length:Number(item.length)||5,width:Number(item.width)||4,wallHeight:Number(item.height)||3,outline:Array.isArray(item.outline)?item.outline.map(p=>({x:Number(p.x),z:Number(p.z)})):makeFootprint('rectangle',5,4),isDrawing:false,selectedEdge:-1};
    page='design';render();notify('تم فتح التصميم المحفوظ');return;
  }
  if(button.id==='sceneCeiling'){document.dispatchEvent(new Event('pb3d:toggle-ceiling'));return;}
  if(button.id==='drawModeBtn'){design.mode='draw';design.isDrawing=false;notify('وضع الرسم: ارسم حدود الغرفة بإصبعك');drawFootprintCanvas();return;}
  if(button.id==='selectModeBtn'){design.mode='edit';design.isDrawing=false;notify('وضع التعديل: اسحب نقاط الزوايا أو اختر ضلعاً');drawFootprintCanvas();return;}
  if(button.id==='undoFootprintBtn'){if(design.outline?.length){design.outline.pop();design.isDrawing=design.mode==='draw';drawFootprintCanvas();updateDesignPreview();}return;}
  if(button.id==='finishFootprintBtn'){commitFootprint();return;}
  if(button.id==='clearFootprintBtn'){design.outline=[];design.isDrawing=false;design.selectedEdge=-1;drawFootprintCanvas();updateDesignPreview();return;}
  if(button.id==='applyEdgeLengthBtn'){
    const pts=design.outline||[],i=design.selectedEdge;
    const wanted=Number(document.querySelector('#edgeLengthInput')?.value);
    if(i<0||!pts.length)return notify('اختر ضلعاً أولاً من وضع التعديل');
    if(!Number.isFinite(wanted)||wanted<0.2)return notify('أدخل طولاً صحيحاً');
    const a=pts[i],b=pts[(i+1)%pts.length],dx=b.x-a.x,dz=b.z-a.z,current=Math.hypot(dx,dz)||1;
    const next={x:a.x+dx/current*wanted,z:a.z+dz/current*wanted};
    if((i+1)%pts.length===0) pts[0]=next; else pts[i+1]=next;
    drawFootprintCanvas();updateDesignPreview();return;
  }
  if(button.id==='exportBtn'){exportBackup();return;}
});

document.addEventListener('submit', async event => {
  if(event.target?.id === 'aiForm') {
    event.preventDefault();
    const form=event.target, prompt=String(new FormData(form).get('prompt')||'').trim();
    const reply=document.querySelector('#aiReply');
    const endpoint=import.meta.env.VITE_AI_ASSISTANT_ENDPOINT || 'https://us-central1-pro-build-3d-bca21.cloudfunctions.net/askConstructionAssistant';
    if(!prompt) return;
    if(!auth.currentUser) { if(reply) reply.textContent='سجّل الدخول أولاً من الإعدادات حتى تستعمل المساعد الذكي.'; return; }
    const submit=form.querySelector('[type="submit"]');
    if(submit) submit.disabled=true;
    if(reply) reply.textContent='جارٍ تحليل طلبك...';
    try {
      const token=await auth.currentUser.getIdToken();
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({prompt,language:data.settings.language||'ar',product:'PRO BUILD 3D',context:{projects:data.projects.length,materials:data.materials.length}})});
      const payload=await response.json().catch(()=>({}));
      if(!response.ok) throw new Error(payload.error||('HTTP '+response.status));
      if(reply) reply.textContent=String(payload.reply||payload.answer||'لم تصل إجابة صالحة من خدمة المساعد.');
    } catch(error) { console.error('AI assistant request failed:',error); if(reply) reply.textContent='تعذر الاتصال بالمساعد الذكي: '+String(error.message||'خطأ غير معروف'); }
    finally { if(submit) submit.disabled=false; }
    return;
  }
  const form=event.target;
  if(!form.matches('#calcForm,#projectForm,#personForm,#materialForm,#documentForm,#authForm'))return;
  event.preventDefault();
  if(form.id==='calcForm'){calculateConstruction(form);return;}
  if(form.id==='authForm'){
    const fields=new FormData(form),email=String(fields.get('email')||'').trim(),password=String(fields.get('password')||''),mode=fields.get('mode');
    const submit=form.querySelector('[type="submit"]');if(submit)submit.disabled=true;
    try{
      if(mode==='signup')await createUserWithEmailAndPassword(auth,email,password);
      else await signInWithEmailAndPassword(auth,email,password);
      notify('تم تسجيل الدخول بنجاح');
    }catch(error){
      console.error('Authentication failed:',error);
      const messages={ 'auth/invalid-credential':'البريد الإلكتروني أو كلمة المرور غير صحيحة','auth/email-already-in-use':'هذا البريد مسجل مسبقاً','auth/weak-password':'كلمة المرور يجب أن تكون 6 أحرف على الأقل','auth/invalid-email':'صيغة البريد الإلكتروني غير صحيحة','auth/network-request-failed':'تحقق من اتصال الإنترنت'};
      notify(messages[error.code]||'تعذر تسجيل الدخول: '+(error.code||'خطأ غير معروف'));
      if(submit)submit.disabled=false;
    }return;
  }
  const fields=new FormData(form),get=name=>String(fields.get(name)||'').trim();
  if(form.id==='projectForm'){
    data.projects.push({id:id(),name:get('name'),location:get('location'),area:Number(get('area'))||0});
  }else if(form.id==='personForm'){
    const key=form.dataset.kind==='workers'?'workers':'clients';
    data[key].push({id:id(),name:get('name'),phone:get('phone'),extra:get('extra')});
  }else if(form.id==='materialForm'){
    data.materials.push({id:id(),name:get('name'),unit:get('unit'),price:Number(get('price'))||0});
  }else if(form.id==='documentForm'){
    const quantity=Number(get('quantity'))||0,price=Number(get('price'))||0;
    data.documents.push({id:id(),type:get('type'),client:get('client'),description:get('description'),quantity,price,total:quantity*price,date:new Date().toLocaleDateString('fr-DZ')});
  }
  save();render();notify('تم الحفظ بنجاح');
});

document.addEventListener('change', event => {
  if(event.target.id==='languageSelect'){
    data.settings.language=event.target.value;save();render();return;
  }
  if(event.target.id==='cloudSignOut')return;
});

document.addEventListener('click', async event => {
  if(event.target.closest('#cloudSignOut')){
    try{await signOut(auth);notify('تم تسجيل الخروج');}
    catch(error){console.error(error);notify('تعذر تسجيل الخروج');}
  }
});

render();
