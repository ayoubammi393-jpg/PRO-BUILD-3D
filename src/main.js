import './style.css';
import tradeExcavation from '../01.svg';
import tradeConcrete from '../02.svg';
import tradeSteel from '../03.svg';
import tradeMasonry from '../04.svg';
import tradeStructure from '../05.svg';
import tradeBa13 from '../06.svg';
import tradePlaster from '../07.svg';
import tradeDecoration from '../08.svg';
import tradeInsulation from '../09.svg';
import tradeTiling from '../10.svg';
import tradePainting from '../11.svg';
import tradeElectric from '../12.svg';
import tradePlumbing from '../13.svg';
import tradeOpenings from '../14.svg';
import tradeFacade from '../15.svg';
import tradeHvac from '../16.svg';
import photoBa13 from '../ba13.webp';
import photoCeilings from '../ceilings.webp';
import photoMasonry from '../masonry.webp';
import photoPainting from '../painting.webp';
import photoTiling from '../tiling.webp';
import photoInsulation from '../insulation.webp';
import photoPlumbing from '../plumbing.webp';
import photoElectricity from '../electricity.webp';
import { initConstructionScene, updateSelectedConstructionObject, getConstructionSceneSnapshot, applyConstructionSceneSnapshot } from './construction3d.js';
import { initializeApp } from 'firebase/app';
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut, sendPasswordResetEmail } from 'firebase/auth';
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: 'AIzaSyBytsMEYsQGL8B1mH8RbvmEG8JgMhBkI2A',
  authDomain: 'pro-build-3d-bca21.firebaseapp.com',
  projectId: 'pro-build-3d-bca21',
  storageBucket: 'pro-build-3d-bca21.firebasestorage.app',
  messagingSenderId: '929502066682',
  appId: '1:929502066682:android:49afc171b4ed8bd50a9643'
};
const auth = getAuth(initializeApp(firebaseConfig));
const db = getFirestore();
const STORE = 'pro-build-3d-data-v1';
const blank = () => ({
  projects: [], clients: [], workers: [], documents: [], designs: [],
  materials: [
    {id:1,name:'الإسمنت',unit:'كيس 50 كغ',price:750},{id:2,name:'الرمل',unit:'م³',price:2500},
    {id:3,name:'الحصى',unit:'م³',price:3000},{id:4,name:'الآجر',unit:'قطعة',price:35},
    {id:5,name:'البلوك',unit:'قطعة',price:90},{id:6,name:'حديد التسليح',unit:'كغ',price:150},
    {id:7,name:'بلاط الأرضيات',unit:'م²',price:1800},{id:8,name:'طلاء داخلي',unit:'لتر',price:650},
    {id:9,name:'لوح BA13',unit:'لوح',price:850},{id:10,name:'سكة معدنية',unit:'قطعة',price:250},
    {id:11,name:'قضيب معدني',unit:'قطعة',price:300},{id:12,name:'معجون',unit:'كغ',price:120},
    {id:13,name:'مادة عزل',unit:'م²',price:900}
  ],
  settings:{language:'ar',currency:'DZD'}
});
let data = loadLocal(), user = null, cloudReady = false, authReady = false, page = 'home', currentTrade = null, calc = null, authMode='login', sceneTimer=null, aiMessages=[];
function loadLocal(){
  try { const v=JSON.parse(localStorage.getItem(STORE)||'{}'); const d={...blank(),...v}; for(const k of ['projects','clients','workers','materials','documents','designs']) if(!Array.isArray(d[k])) d[k]=blank()[k]; d.settings={...blank().settings,...(v.settings||{})}; return d; } catch { return blank(); }
}
const trades = [
 ['ba13','ألواح الجبس BA13','▤','ba13'],['concrete','الخرسانة والأساسات','▦','concrete'],['masonry','البناء والآجر','▥','masonry'],['plaster','اللياسة والتلبيس','▧','plaster'],
 ['painting','الطلاء والديكور','▨','painting'],['tiling','تركيب البلاط والسيراميك','▦','tiling'],['roof','الأسقف والتغطية','⌂','roof'],['insulation','العزل الحراري والمائي','◈','insulation'],
 ['plumbing','السباكة والصرف','⌁','plumbing'],['electric','الكهرباء والإنارة','ϟ','electric'],['hvac','التكييف والتهوية','❄','hvac'],['carpentry','النجارة والأبواب','▤','carpentry'],
 ['aluminium','الألمنيوم والزجاج','▥','aluminium'],['steel','الحدادة والهياكل المعدنية','⚒','steel'],['excavation','الحفر والردم','▱','excavation'],['decoration','الديكور والتصميم الداخلي','✧','decoration']
];
const servicePhotos = {
 ba13:photoBa13,concrete:tradeConcrete,masonry:photoMasonry,plaster:tradePlaster,
 painting:photoPainting,tiling:photoTiling,roof:photoCeilings,insulation:photoInsulation,
 plumbing:photoPlumbing,electric:photoElectricity,hvac:tradeHvac,carpentry:tradeOpenings,
 aluminium:tradeOpenings,steel:tradeSteel,excavation:tradeExcavation,decoration:tradeDecoration
}
const langs = {
 ar:{dir:'rtl',name:'العربية'},fr:{dir:'ltr',name:'Français'},en:{dir:'ltr',name:'English'},es:{dir:'ltr',name:'Español'},de:{dir:'ltr',name:'Deutsch'},it:{dir:'ltr',name:'Italiano'},tr:{dir:'ltr',name:'Türkçe'},pt:{dir:'ltr',name:'Português'},zh:{dir:'ltr',name:'中文'}
};
const uiText = {
 ar:{workspace:'مساحة العمل',home:'الرئيسية',trades:'التخصصات',design:'التصميم 3D',projects:'المشاريع',materials:'المواد والأسعار',clients:'الزبائن',workers:'العمال',documents:'الفواتير والعروض',assistant:'المساعد الذكي',cloud:'متصل بالسحابة',local:'وضع محلي',specialtySub:'الحسابات • الكميات • التكلفة'},
 en:{workspace:'Workspace',home:'Home',trades:'Specialties',design:'3D Design',projects:'Projects',materials:'Materials & Prices',clients:'Clients',workers:'Workers',documents:'Quotes & Invoices',assistant:'AI Assistant',cloud:'Cloud connected',local:'Offline mode',specialtySub:'Calculations • Quantities • Costs'},
 fr:{workspace:'Espace de travail',home:'Accueil',trades:'Métiers',design:'Conception 3D',projects:'Projets',materials:'Matériaux et prix',clients:'Clients',workers:'Équipe',documents:'Devis et factures',assistant:'Assistant IA',cloud:'Connecté au cloud',local:'Mode hors ligne',specialtySub:'Calculs • Quantités • Coûts'},
 es:{workspace:'Espacio de trabajo',home:'Inicio',trades:'Especialidades',design:'Diseño 3D',projects:'Proyectos',materials:'Materiales y precios',clients:'Clientes',workers:'Trabajadores',documents:'Presupuestos y facturas',assistant:'Asistente IA',cloud:'Conectado a la nube',local:'Modo sin conexión',specialtySub:'Cálculos • Cantidades • Costos'},
 de:{workspace:'Arbeitsbereich',home:'Startseite',trades:'Gewerke',design:'3D-Entwurf',projects:'Projekte',materials:'Materialien und Preise',clients:'Kunden',workers:'Mitarbeiter',documents:'Angebote und Rechnungen',assistant:'KI-Assistent',cloud:'Cloud verbunden',local:'Offline-Modus',specialtySub:'Berechnungen • Mengen • Kosten'},
 it:{workspace:'Area di lavoro',home:'Home',trades:'Specialità',design:'Progettazione 3D',projects:'Progetti',materials:'Materiali e prezzi',clients:'Clienti',workers:'Operai',documents:'Preventivi e fatture',assistant:'Assistente IA',cloud:'Connesso al cloud',local:'Modalità offline',specialtySub:'Calcoli • Quantità • Costi'},
 tr:{workspace:'Çalışma alanı',home:'Ana sayfa',trades:'Uzmanlıklar',design:'3D Tasarım',projects:'Projeler',materials:'Malzemeler ve fiyatlar',clients:'Müşteriler',workers:'Çalışanlar',documents:'Teklifler ve faturalar',assistant:'Yapay Zeka Asistanı',cloud:'Buluta bağlı',local:'Çevrimdışı mod',specialtySub:'Hesaplamalar • Miktarlar • Maliyetler'},
 pt:{workspace:'Área de trabalho',home:'Início',trades:'Especialidades',design:'Projeto 3D',projects:'Projetos',materials:'Materiais e preços',clients:'Clientes',workers:'Trabalhadores',documents:'Orçamentos e faturas',assistant:'Assistente IA',cloud:'Conectado à nuvem',local:'Modo offline',specialtySub:'Cálculos • Quantidades • Custos'},
 zh:{workspace:'工作区',home:'首页',trades:'施工专业',design:'3D设计',projects:'项目',materials:'材料与价格',clients:'客户',workers:'工人',documents:'报价与发票',assistant:'施工智能助手',cloud:'云端已连接',local:'离线模式',specialtySub:'计算 • 数量 • 成本'}
};
const tradeNames = {
 en:['Drywall BA13','Concrete & Foundations','Masonry & Brickwork','Plastering','Painting & Finishes','Tiling & Ceramics','Roofing','Thermal & Waterproofing','Plumbing & Drainage','Electrical & Lighting','HVAC','Carpentry & Doors','Aluminum & Glazing','Metalwork & Steel','Excavation & Earthworks','Interior Decoration'],
 fr:['Plaques de plâtre BA13','Béton et fondations','Maçonnerie et briques','Plâtrerie','Peinture et finitions','Carrelage et céramique','Toiture et couverture','Isolation thermique et étanchéité','Plomberie et drainage','Électricité et éclairage','Climatisation et ventilation','Menuiserie et portes','Aluminium et vitrage','Métallerie et structures acier','Excavation et terrassement','Décoration intérieure'],
 es:['Placas de yeso BA13','Hormigón y cimentaciones','Albañilería y ladrillo','Enlucido','Pintura y acabados','Azulejos y cerámica','Tejados y cubiertas','Aislamiento e impermeabilización','Fontanería y desagües','Electricidad e iluminación','Climatización y ventilación','Carpintería y puertas','Aluminio y vidrio','Metalistería y acero','Excavación y movimiento de tierras','Decoración interior'],
 de:['Gipskarton BA13','Beton und Fundamente','Mauerwerk und Ziegel','Verputzarbeiten','Malerarbeiten und Oberflächen','Fliesen und Keramik','Dacharbeiten','Wärmedämmung und Abdichtung','Sanitär und Entwässerung','Elektro und Beleuchtung','Klima und Lüftung','Tischlerei und Türen','Aluminium und Verglasung','Metallbau und Stahl','Aushub und Erdarbeiten','Innenausbau und Dekoration'],
 it:['Cartongesso BA13','Calcestruzzo e fondazioni','Muratura e mattoni','Intonacatura','Pittura e finiture','Piastrelle e ceramica','Coperture e tetti','Isolamento e impermeabilizzazione','Idraulica e scarichi','Elettricità e illuminazione','Climatizzazione e ventilazione','Falegnameria e porte','Alluminio e vetri','Carpenteria metallica e acciaio','Scavi e movimento terra','Decorazione d’interni'],
 tr:['BA13 Alçıpan','Beton ve Temeller','Duvar ve Tuğla İşleri','Sıva İşleri','Boya ve Kaplama','Fayans ve Seramik','Çatı İşleri','Isı ve Su Yalıtımı','Tesisat ve Drenaj','Elektrik ve Aydınlatma','İklimlendirme ve Havalandırma','Marangozluk ve Kapılar','Alüminyum ve Cam','Metal ve Çelik İşleri','Kazı ve Hafriyat','İç Dekorasyon'],
 pt:['Placas de gesso BA13','Concreto e fundações','Alvenaria e tijolos','Reboco','Pintura e acabamentos','Azulejos e cerâmica','Telhados e coberturas','Isolamento e impermeabilização','Canalização e drenagem','Eletricidade e iluminação','Climatização e ventilação','Carpintaria e portas','Alumínio e envidraçamento','Serralharia e estruturas de aço','Escavação e terraplenagem','Decoração de interiores'],
 zh:['BA13石膏板','混凝土与地基','砌砖与砌体','抹灰工程','油漆与饰面','瓷砖与陶瓷','屋顶工程','保温与防水','管道与排水','电气与照明','空调与通风','木工与门','铝合金与玻璃','金属与钢结构','挖掘与土方','室内装饰']
};
const tx = key => (uiText[data.settings.language]||uiText.ar)[key] || uiText.ar[key] || key;
const tradeTitle = t => (tradeNames[data.settings.language]||[])[trades.indexOf(t)] || t[1];
const $ = s=>document.querySelector(s);
const esc = v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = ()=>Date.now()+Math.floor(Math.random()*999);
const money = n=>Number(n||0).toLocaleString('fr-FR')+' دج';
function toast(s){const el=$('#toast'); if(el){el.textContent=s;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2600);}}
let cloudQueue=Promise.resolve();
function persist(){
  const snapshot=JSON.stringify(data);
  localStorage.setItem(STORE,snapshot);
  const ownerId=user?.uid||localStorage.getItem(STORE+'_owner');
  if(ownerId){localStorage.setItem(STORE+'_user_'+ownerId,snapshot);localStorage.setItem(STORE+'_owner',ownerId);}
  if(user&&cloudReady&&navigator.onLine){
    const payload=JSON.parse(snapshot),uid=user.uid;
    cloudQueue=cloudQueue.then(()=>setDoc(doc(db,'users',uid,'appData','main'),{data:payload,updatedAt:serverTimestamp()},{merge:true}))
      .catch(e=>{console.error(e);toast('تعذر الحفظ السحابي؛ البيانات المحلية محفوظة وسيعاد التزامن عند عودة الاتصال');});
  }
}

function mergeRecords(local,remote){
  const owner=localStorage.getItem(STORE+'_owner');
  const hasLocalSnapshot=Boolean(localStorage.getItem(STORE))&&(!owner||owner===user?.uid);
  const merged={...blank(),...remote,settings:{...blank().settings,...(hasLocalSnapshot?(remote.settings||{}):(local.settings||{})),...(hasLocalSnapshot?(local.settings||{}):(remote.settings||{}))}};
  for(const key of ['projects','clients','workers','materials','documents','designs']){
    const a=Array.isArray(local[key])?local[key]:[], b=Array.isArray(remote[key])?remote[key]:[];
    const map=new Map();
    (hasLocalSnapshot?[...b,...a]:[...a,...b]).forEach(item=>map.set(String(item.id),item));
    merged[key]=[...map.values()];
  }
  return merged;
}
async function syncCloudNow(showMessage=false){
 if(!user)return;
 if(!navigator.onLine){cloudReady=false;render();return;}
 cloudReady=false;
 try{
   await cloudQueue;
   const ref=doc(db,'users',user.uid,'appData','main'),snap=await getDoc(ref);
   if(snap.exists()&&snap.data()?.data)data=mergeRecords(data,snap.data().data);
   await setDoc(ref,{data,updatedAt:serverTimestamp()},{merge:true});
   const snapshot=JSON.stringify(data);
   localStorage.setItem(STORE,snapshot);
   localStorage.setItem(STORE+'_user_'+user.uid,snapshot);
   localStorage.setItem(STORE+'_owner',user.uid);
   cloudReady=true;
   if(showMessage)toast('تمت مزامنة بياناتك مع السحابة');
 }catch(e){
   console.error(e);cloudReady=false;
   if(showMessage)toast('تعذر الاتصال بالسحابة؛ بياناتك المحلية محفوظة');
 }
 render();
}
onAuthStateChanged(auth,async u=>{
 authReady=false;
 user=u;
 if(u){
   const owner=localStorage.getItem(STORE+'_owner');
   if(owner&&owner!==u.uid){
     const scoped=localStorage.getItem(STORE+'_user_'+u.uid);
     if(scoped){
       try{data={...blank(),...JSON.parse(scoped),settings:{...blank().settings,...(JSON.parse(scoped).settings||{})}};}
       catch{data=blank();}
       localStorage.setItem(STORE,JSON.stringify(data));
     }else{
       data=blank();
       localStorage.removeItem(STORE);
     }
   }
   localStorage.setItem(STORE+'_owner',u.uid);
   await syncCloudNow(true);
   authReady=true;render();
 }else{cloudReady=false;authReady=true;render();}
});
window.addEventListener('online',()=>{if(user)syncCloudNow(true);});
window.addEventListener('offline',()=>toast('انقطع الإنترنت؛ يستمر الحفظ على الهاتف'));

function header(){return `<header class="topbar"><div class="brand"><div class="brand-mark">PB<span>3D</span></div><div><b>PRO BUILD 3D</b><small>CONSTRUCTION • DESIGN • MANAGEMENT</small></div></div><div class="top-actions"><select id="language" aria-label="Language">${Object.entries(langs).map(([k,v])=>`<option value="${k}" ${data.settings.language===k?'selected':''}>${v.name}</option>`).join('')}</select><button class="user-chip" data-action="account">${user?'● '+esc(user.email):'◉ حسابي'}</button><button class="menu-toggle" data-action="menu">☰</button></div></header>`;}
const nav=[['home','⌂','home'],['trades','▦','trades'],['design','◫','design'],['projects','▣','projects'],['materials','▤','materials'],['clients','♙','clients'],['workers','♧','workers'],['documents','▧','documents'],['assistant','✧','assistant']];
function shell(content){return `${header()}<div class="layout"><aside class="sidebar"><div class="side-label">${tx('workspace')}</div>${nav.map(([id,ic,key])=>`<button class="nav-item ${page===id?'active':''}" data-page="${id}"><span>${ic}</span>${tx(key)}</button>`).join('')}<div class="side-bottom"><span class="status-dot"></span> ${user?tx('cloud'):tx('local')}<small>PRO BUILD 3D © 2026</small></div></aside><main class="main">${content}</main></div><nav class="mobile-nav" aria-label="التنقل الرئيسي"><button class="${page==='home'?'active':''}" data-page="home"><span>⌂</span><small>الرئيسية</small></button><button class="${page==='projects'?'active':''}" data-page="projects"><span>▣</span><small>مشاريعي</small></button><button class="${page==='trades'||page==='trade'?'active':''}" data-page="trades"><span>▦</span><small>المهن</small></button><button class="${page==='design'?'active':''}" data-page="design"><span>◇</span><small>3D</small></button><button class="${page==='account'?'active':''}" data-page="account"><span>♙</span><small>حسابي</small></button></nav><div id="toast" class="toast"></div>`;}
function title(t,sub,action=''){return `<div class="page-heading"><div><h1>${t}</h1><p>${sub||''}</p></div>${action}</div>`;}
function home(){
 const featured=trades.slice(0,5);
 return `<section class="showcase-hero" style="--showcase-image:url(\'${servicePhotos.decoration}\')"><div class="showcase-shade"></div><div class="showcase-brand"><span class="house-mark">⌂</span><div><b>PRO BUILD <em>3D</em></b><small>CONSTRUISEZ • VISUALISEZ • RÉALISEZ</small></div></div><div class="showcase-copy"><span class="eyebrow">SMART CONSTRUCTION WORKSPACE</span><h1>حوّل مشروعك<br><em>إلى واقع ثلاثي الأبعاد</em></h1><p>قِس، صمّم، احسب وأنجز أعمالك باحتراف.</p><button class="gold-btn" data-page="trades">ابدأ الآن <b>▶</b></button></div><div class="showcase-count"><b>${data.projects.length}</b><span>مشروع محفوظ</span></div></section>
 <section class="home-shortcuts"><button data-page="trades"><span>✥</span><b>Nos Métiers</b><small>التخصصات المهنية</small></button><button data-page="materials"><span>▧</span><b>Bibliothèque</b><small>مكتبة المواد</small></button><button data-page="projects"><span>▰</span><b>Mes Projets</b><small>مشاريعي</small></button><button data-page="design"><span>◇</span><b>Design 3D</b><small>التصميم ثلاثي الأبعاد</small></button></section>
 <section class="section-head showcase-heading"><div><h2>اكتشف مهننا</h2><p>16 تخصصاً للبناء والتشطيب والصيانة</p></div><button class="text-btn" data-page="trades">عرض الكل ←</button></section>
 <section class="featured-trades">${featured.map((t,i)=>`<button class="featured-trade" data-trade="${t[0]}"><img src="${servicePhotos[t[0]]||''}" alt="" loading="lazy"><span class="featured-label"><b>${tradeTitle(t)}</b><small>الحسابات • الكميات • التكلفة</small></span><i>›</i></button>`).join('')}</section>
 <section class="home-project-banner"><div><b>مشروعك القادم يبدأ من هنا</b><small>أنشئ منزلك، عدّل القياسات وشاهد المجسم مباشرة.</small><button class="gold-btn" data-page="design">افتح المصمم 3D</button></div><span>⌂</span></section>`;
}
function tradeCard(t){return `<button class="trade-card" data-trade="${t[0]}"><img class="trade-photo" src="${servicePhotos[t[0]]||''}" alt="" loading="lazy" onerror="this.style.display='none'"><span class="trade-icon">${t[2]}</span><span class="trade-copy"><b>${tradeTitle(t)}</b><small>${tx('specialtySub')}</small></span><i>↗</i></button>`;}
function tradesPage(){return title('التخصصات المهنية','اختر مجال العمل لفتح الحاسبة والأدوات المناسبة.')+`<div class="trade-grid all-trades">${trades.map(tradeCard).join('')}</div>`;}
function tradePage(){
 const t=trades.find(x=>x[0]===currentTrade)||trades[0];
 return title(t[1],'أدخل القياسات لحساب الكميات والتكلفة بدقة.',`<button class="outline-btn" data-page="trades">رجوع للتخصصات</button>`)+
 `<div class="work-grid"><section class="panel"><div class="panel-title"><span class="trade-icon">${t[2]}</span><div><b>حاسبة ${t[1]}</b><small>القياسات بالمتر • الأسعار بالدينار الجزائري</small></div></div><form id="calc-form" class="form-grid">
 <label>الطول (م)<input name="length" type="number" min="0" step=".001" value="5" required></label><label>العرض (م)<input name="width" type="number" min="0" step=".001" value="4" required></label><label>الارتفاع (م)<input name="height" type="number" min="0" step=".001" value="3"></label><label>عدد الوحدات<input name="count" type="number" min="1" step="1" value="1"></label>
 ${['ba13','masonry','painting','plaster','tiling','insulation','roof','decoration','carpentry','aluminium'].includes(t[0])?'<label>عدد الفتحات (اختياري)<input name="openings" type="number" min="0" step="1" value="0"></label><label>المساحة الإجمالية للفتحات لكل وحدة (م²)<input name="openingAreaTotal" type="number" min="0" step=".001" value="0"></label>':''}
 ${t[0]==='roof'?'<label>ميل السقف (%)<input name="pitch" type="number" min="0" max="100" value="20"></label>':''}
 ${t[0]==='hvac'?'<label>عدد وحدات التكييف<input name="units" type="number" min="1" value="1"></label>':''}
 ${t[0]==='electric'?'<label>عدد نقاط الكهرباء<input name="points" type="number" min="1" value="8"></label>':''}
 ${t[0]==='plumbing'?'<label>عدد نقاط المياه<input name="points" type="number" min="1" value="4"></label>':''}
 ${['ba13','tiling','painting','plaster','insulation','roof'].includes(t[0])?'<label>نوع السطح<select name="surface"><option value="floor" '+(['tiling','roof'].includes(t[0])?'selected':'')+'>أرضية</option><option value="wall" '+(['painting','plaster'].includes(t[0])?'selected':'')+'>جدران</option><option value="ceiling">سقف</option></select></label>':''}
 ${t[0]==='ba13'?'<label>نوع التركيب<select name="system"><option value="ceiling">سقف مستعار</option><option value="partition">قاطع مزدوج الوجه</option><option value="lining">تلبيس جدار</option></select></label>':''}
 ${t[0]==='masonry'?'<label>سماكة الجدار (م)<input name="thickness" type="number" min=".001" value=".15" step=".001"></label><label>نوع البناء<select name="wallType"><option value="brick">آجر</option><option value="block">بلوك</option></select></label>':''}
 ${['concrete','steel'].includes(t[0])?'<label>السماكة (م)<input name="thickness" type="number" min=".001" value=".2" step=".001"></label>':''}
 <label>سعر اليد العاملة للوحدة (دج)<input name="rate" type="number" min="0" value="${defaultRate(t[0])}"></label><button class="gold-btn full" type="submit">احسب الكميات والتكلفة</button></form><div id="calc-output" class="calc-output"><span>⌁</span><p>أدخل القياسات واضغط على احسب لعرض النتائج.</p></div></section>
 <section class="panel preview-panel"><div class="panel-title"><div><b>معاينة ثلاثية الأبعاد</b><small>نموذج توضيحي قابل للدوران والتكبير</small></div></div><div id="trade-scene" class="scene-host"></div><p class="hint">المعاينة الهندسية توضيحية؛ راجع القياسات والمواصفات التنفيذية قبل الشراء أو التنفيذ.</p></section></div>`;
}
function defaultRate(k){return ({ba13:1800,concrete:18000,masonry:4500,plaster:900,painting:500,tiling:1600,roof:3500,insulation:1200,plumbing:2500,electric:1800,hvac:4500,carpentry:6000,aluminium:8500,steel:25,excavation:1200,decoration:5000})[k]||1000;}
function calculate(form){
 const f=new FormData(form), L=Math.max(0,+f.get('length')||0),W=Math.max(0,+f.get('width')||0),H=Math.max(0,+f.get('height')||0),N=Number(f.get('count')||1),rate=Number(f.get('rate')||0),k=currentTrade;
 if(!(Number.isFinite(L)&&L>0&&Number.isFinite(W)&&W>0)){toast('أدخل طولاً وعرضاً صحيحين');return;}
 if(!Number.isInteger(N)||N<1){toast('عدد الوحدات لازم يكون عدداً صحيحاً موجباً');return;}
 if(!Number.isFinite(rate)||rate<0){toast('سعر اليد العاملة غير صالح');return;}
 if(['concrete','steel','masonry','excavation','painting','plaster','roof','plumbing','electric','hvac'].includes(currentTrade)&&!(H>0)){toast('أدخل ارتفاعاً أو عمقاً صحيحاً');return;}
 const openingCount=Number(f.get('openings')||0),openingAreaPerUnit=f.has('openingAreaTotal')?Number(f.get('openingAreaTotal')||0):openingCount*Math.max(0,+f.get('openingWidth')||0)*Math.max(0,+f.get('openingHeight')||0),openingArea=openingAreaPerUnit*N;
 const floor=L*W*N,wallGross=2*(L+W)*H*N,wallNet=Math.max(0,wallGross-openingArea),ceiling=floor;
 if(!Number.isInteger(openingCount)||openingCount<0||!Number.isFinite(openingAreaPerUnit)||openingAreaPerUnit<0){toast('تحقق من عدد الفتحات ومساحتها');return;}
 if(openingArea>wallGross+1e-9){toast('مساحة الفتحات أكبر من مساحة الجدران الإجمالية');return;}
 const fmtQty=v=>Number(v).toFixed(3);
 const thickness=Math.max(.01,+f.get('thickness')||.2);
 let qty=0,unit='م²',label='المساحة',extra=[],materials=[];
 const addMat=(name,quantity,unitName)=>{if(quantity>0)materials.push({name,quantity,unit:unitName,price:priceOf(name),total:quantity*priceOf(name)});};
 const surface=f.get('surface')||'floor';
 const selectedArea=surface==='wall'?wallNet:surface==='ceiling'?ceiling:floor;
 if(k==='concrete'){
   qty=floor*thickness;unit='م³';label='حجم الخرسانة';
   addMat('الإسمنت',qty*7.5,'كيس 50 كغ');addMat('الرمل',qty*.45,'م³');addMat('الحصى',qty*.8,'م³');
   extra.push(['سماكة الصب',fmtQty(thickness)+' م'],['تنبيه الخلطة','كميات الإسمنت والرمل والحصى معدلات افتراضية وليست خلطة تصميمية معتمدة.']);
 }else if(k==='excavation'){
   qty=floor*Math.max(.1,H||1);unit='م³';label='حجم الحفر';
 }else if(k==='masonry'){
   qty=wallNet*thickness;unit='م³';label='حجم البناء';
   const blocks= f.get('wallType')==='block';
   addMat(blocks?'البلوك':'الآجر',wallNet*(blocks?12.5:55),blocks?'قطعة':'قطعة');
   addMat('الإسمنت',wallNet*1.5,'كيس 50 كغ');addMat('الرمل',wallNet*.12,'م³');
   extra.push(['مساحة الجدران بعد خصم الفتحات',fmtQty(wallNet)+' م²'],['عدد الوحدات النظري',Math.ceil(wallNet*(blocks?12.5:55))+' قطعة'],['تنبيه الوحدات','معدل القطع يتغير حسب أبعاد الآجر/البلوك وسماكة الفواصل.']);
 }else if(k==='ba13'){
   const system=f.get('system'),area=system==='partition'?wallNet*2:system==='lining'?wallNet:ceiling;
   qty=area;unit='م²';label='مساحة ألواح الجبس';
   const boards=Math.ceil(qty/2.88);addMat('لوح BA13',boards,'لوح');
   extra.push(['عدد الألواح 1.2×2.4 دون هدر',boards+' لوح'],['الهيكل المعدني','يتطلب تباعد القوائم والقنوات وعدد الطبقات ومحيط الغرفة؛ لم نضع معدل ثابتاً مضللاً.']);
 }else if(k==='painting'){
   qty=selectedArea;extra.push(['كمية الطلاء الافتراضية لطبقتين',fmtQty(qty*.2)+' لتر'],['ملاحظة التغطية','استهلاك 0.20 لتر/م² افتراضي؛ الدقة تتطلب معدل التغطية المكتوب على عبوة الطلاء.']);addMat('طلاء داخلي',qty*.2,'لتر');
 }else if(k==='plaster'){
   qty=selectedArea;extra.push(['مساحة اللياسة',fmtQty(qty)+' م²'],['ملاحظة السماكة','كمية المونة لا تحسب دون سماكة اللياسة ونوع الخلطة وكثافتها.']);
 }else if(k==='tiling'){
   qty=selectedArea;const tiles=Math.ceil(qty/.36);addMat('بلاط الأرضيات',qty,'م²');addMat('معجون',qty*5,'كغ');
   extra.push(['مساحة البلاط دون هدر',fmtQty(qty)+' م²'],['عدد البلاطات 60×60 دون هدر',tiles+' قطعة'],['تنبيه القص','لا توجد نسبة هدر تلقائية؛ أضف القص بعد تحديد نمط الرصف.']);
 }else if(k==='insulation'){
   qty=selectedArea;addMat('مادة عزل',qty,'م²');extra.push(['مساحة العزل دون تراكب',fmtQty(qty)+' م²'],['تنبيه التراكب','يضاف حسب مواصفات اللفائف أو الألواح.']);
 }else if(k==='roof'){
   const pitch=Math.max(0,Math.min(100,+f.get('pitch')||20)),slope=Math.sqrt(1+(pitch/100)**2);
   qty=ceiling*slope;extra.push(['ميل السقف',pitch+'%'],['معامل الميل',slope.toFixed(3)],['مساحة التغطية',qty.toFixed(2)+' م²']);
 }else if(k==='plumbing'){
   const points=Math.max(1,+f.get('points')||4);qty=points;unit='نقطة';label='نقاط المياه والصرف';
   extra.push(['نقاط المياه',points+' نقطة'],['ملاحظة الأطوال','يلزم إدخال مسار كل أنبوب وموقع التجهيزات لحساب الطول بدقة؛ لا نستنتجه من عدد النقاط فقط.']);
 }else if(k==='electric'){
   const points=Math.max(1,+f.get('points')||8);qty=points;unit='نقطة';label='نقاط الكهرباء';
   extra.push(['ملاحظة الأطوال','يلزم تحديد مسارات الأسلاك ومواقع اللوحة والنقاط؛ لا نستنتج أطوالاً دقيقة من عدد النقاط فقط.']);
 }else if(k==='hvac'){
   const units=Math.max(1,+f.get('units')||1);qty=units;unit='وحدة';label='وحدات التكييف';
   extra.push(['مساحة الغرفة المرجعية',fmtQty(floor)+' م²'],['تنبيه الاختيار','تحديد قدرة التكييف يحتاج الأحمال الحرارية والعزل والواجهات والزجاج؛ المساحة وحدها لا تكفي.']);
 }else if(k==='carpentry'||k==='aluminium'){
   qty=openingCount*N;unit='وحدة';label=k==='carpentry'?'عدد الأبواب/النوافذ':'عدد النوافذ/الواجهات';
   extra.push(['مساحة الفتحات الإجمالية',fmtQty(openingArea)+' م²']);
 }else if(k==='steel'){
   qty=floor*thickness*100;unit='كغ تقديري';label='وزن حديد افتراضي غير تنفيذي';
   extra.push(['حجم العنصر الخرساني',(floor*thickness).toFixed(2)+' م³'],['معدل افتراضي','100 كغ/م³ للتقدير الأولي فقط، وليس تصميماً إنشائياً.'],['تنبيه','لا تعتمد هذه القيمة للتنفيذ؛ التسليح يحدده المهندس الإنشائي']);
 }else if(k==='decoration'){
   qty=wallNet+floor;unit='م²';label='مساحة التشطيب والديكور';
 }else{
   qty=selectedArea;
 }
 const laborTotal=qty*rate,materialTotal=materials.reduce((sum,m)=>sum+m.total,0),total=laborTotal+materialTotal;
 calc={trade:k,qty,unit,total,rate,L,W,H,N,extra,materials,laborTotal,materialTotal};
 $('#calc-output').innerHTML=`<div class="result-top"><small>${label}</small><b>${qty.toFixed(3)} ${unit}</b></div><div class="result-line"><span>سعر اليد العاملة للوحدة</span><b>${money(rate)}</b></div>${extra.map(x=>`<div class="result-line"><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}${materials.length?`<div class="materials-breakdown"><b>تقدير المواد</b>${materials.map(m=>`<div class="result-line"><span>${m.name} · ${m.quantity.toFixed(3)} ${m.unit}</span><b>${money(m.total)}</b></div>`).join('')}<div class="result-line"><span>إجمالي المواد</span><b>${money(materialTotal)}</b></div></div>`:''}<div class="result-line"><span>إجمالي اليد العاملة</span><b>${money(laborTotal)}</b></div><div class="result-total"><span>التكلفة التقديرية الكاملة</span><b>${money(total)}</b></div><small class="hint">المساحات والأحجام محسوبة من القياسات المدخلة؛ استهلاك المواد يعتمد على مواصفات المنتج وطريقة التنفيذ.</small><button type="button" class="outline-btn full" id="save-calc">حفظ في المشاريع</button>`;
}
function priceOf(name){return Math.max(0,Number(data.materials.find(m=>m.name===name)?.price)||0);}

function designPage(){return title('التصميم الهندسي 3D','أنشئ غرفة أو مساحة عمل، وعدّل الأبعاد وشاهد النموذج مباشرة.',`<button class="gold-btn" id="save-design">حفظ التصميم</button>`)+
 `<div class="design-layout"><section class="panel"><div class="panel-title"><b>أبعاد النموذج</b><small>التغييرات تظهر مباشرة</small></div><div class="form-grid"><label>الطول (م)<input id="d-length" type="number" min="1" max="30" step=".1" value="5"></label><label>العرض (م)<input id="d-width" type="number" min="1" max="30" step=".1" value="4"></label><label>الارتفاع (م)<input id="d-height" type="number" min="2" max="8" step=".1" value="3"></label><label>زاوية الركن (°)<input id="d-angle" type="number" min="45" max="135" step="1" value="90"></label><label>التشطيب<select id="d-finish"><option value="plaster">لياسة</option><option value="concrete">خرسانة</option><option value="tile">بلاط</option><option value="wood">خشب</option><option value="ba13">BA13</option></select></label></div><div class="saved-designs"><b>تصاميمي المحفوظة</b><div id="design-list">${data.designs.map(d=>`<div class="saved-row"><button data-open-design="${d.id}">${esc(d.name)}</button><button class="danger-link" data-delete-design="${d.id}">حذف</button></div>`).join('')||'<small>لا توجد تصاميم محفوظة بعد.</small>'}</div></div></section><section class="panel preview-panel"><div class="panel-title scene-tools"><div><b>المجسم ثلاثي الأبعاد</b><small>اسحب للتدوير • عجلة للتكبير</small></div><div><button class="scene-tool" id="toggle-ceiling">إظهار/إخفاء السقف</button><button class="scene-tool" id="reset-view">إعادة العرض</button></div></div><div id="main-scene" class="scene-host large"></div><div class="studio-metrics" id="studio-metrics"><div><small>مساحة الأرضية</small><b id="metric-floor">20.00 م²</b></div><div><small>مساحة الجدران</small><b id="metric-walls">54.00 م²</b></div><div><small>حجم الفراغ</small><b id="metric-volume">60.00 م³</b></div><div><small>محيط الغرفة</small><b id="metric-perimeter">18.00 م</b></div></div><div class="studio-toolbar"><div class="studio-toolbar-head"><b>استوديو التحكم ثلاثي الأبعاد</b><small>غيّر زاوية الرؤية، افحص الطبقات وعدّل العناصر مباشرة.</small></div><div class="studio-view-buttons"><button class="scene-tool active" data-scene-view="iso">منظور 3D</button><button class="scene-tool" data-scene-view="front">أمامي</button><button class="scene-tool" data-scene-view="side">جانبي</button><button class="scene-tool" data-scene-view="top">علوي</button></div><div class="studio-view-buttons"><button class="scene-tool" id="toggle-ceiling">إظهار/إخفاء السقف</button><button class="scene-tool" id="toggle-grid">إظهار/إخفاء الشبكة</button><button class="scene-tool" id="reset-view">إعادة ضبط الكاميرا</button></div><div class="studio-tip"><b>طريقة العمل</b><span>اسحب المجسم لتدويره، استعمل إصبعين للتكبير والتصغير، واضغط على أي عنصر لتحديده ثم غيّر أبعاده وموقعه من محرر العناصر.</span></div></div><div id="object-editor" class="object-editor" hidden><b id="selected-object-name">العنصر المحدد</b><div class="object-fields">${[['width','العرض'],['height','الارتفاع'],['depth','العمق'],['x','الموضع X'],['y','الموضع Y'],['z','الموضع Z']].map(([key,label])=>`<label>${label}<input type="number" step=".05" data-object-field="${key}"></label>`).join('')}</div><small>اضغط على عنصر في المجسم ثم عدّل أبعاده أو موقعه.</small></div></section></div>`;}
function listPage(kind){
 const config={
 projects:['المشاريع','إدارة ومتابعة مشاريعك','اسم المشروع','الموقع','إضافة مشروع',data.projects],
 clients:['الزبائن','سجل الزبائن ومعلومات التواصل','اسم الزبون','الهاتف','إضافة زبون',data.clients],
 workers:['العمال','إدارة فريق العمل','اسم العامل','التخصص','إضافة عامل',data.workers]
 }[kind];
 return title(config[0],config[1],`<button class="gold-btn" data-action="add-${kind}">＋ ${config[4]}</button>`)+`<section class="panel"><div class="table-wrap"><table><thead><tr><th>${config[2]}</th><th>${config[3]}</th><th>التاريخ</th><th></th></tr></thead><tbody>${config[5].map(x=>`<tr><td>${esc(x.name)}</td><td>${esc(x.detail||x.location||'—')}</td><td>${new Date(x.createdAt||Date.now()).toLocaleDateString('fr-FR')}</td><td><button class="danger-link" data-delete="${kind}:${x.id}">حذف</button></td></tr>`).join('')||`<tr><td colspan="4" class="empty">لا توجد بيانات بعد. اضغط على إضافة.</td></tr>`}</tbody></table></div></section>`;
}
function materialsPage(){return title('المواد والأسعار','عدّل أسعار السوق بالدينار الجزائري؛ تُستخدم في تقديرات التكلفة.',`<button class="gold-btn" data-action="add-material">＋ مادة جديدة</button>`)+`<section class="panel"><div class="table-wrap"><table><thead><tr><th>المادة</th><th>الوحدة</th><th>السعر (دج)</th><th></th></tr></thead><tbody>${data.materials.map(m=>`<tr><td>${esc(m.name)}</td><td>${esc(m.unit)}</td><td><input class="price-edit" type="number" data-price="${m.id}" value="${m.price}"></td><td><button class="danger-link" data-delete="materials:${m.id}">حذف</button></td></tr>`).join('')}</tbody></table></div><button class="gold-btn" id="save-prices">حفظ الأسعار</button></section>`;}
function docsPage(){return title('الفواتير وعروض الأسعار','أنشئ عروض أسعار وفواتير واحفظها ضمن حسابك.',`<button class="gold-btn" data-action="add-document">＋ مستند جديد</button>`)+`<section class="panel"><div class="table-wrap"><table><thead><tr><th>رقم المستند</th><th>الزبون</th><th>النوع</th><th>المبلغ</th><th></th></tr></thead><tbody>${data.documents.map(d=>`<tr><td>${esc(d.number)}</td><td>${esc(d.client)}</td><td>${esc(d.type)}</td><td>${money(d.total)}</td><td><button class="text-btn" data-print="${d.id}">طباعة / PDF</button></td></tr>`).join('')||'<tr><td colspan="5" class="empty">لا توجد مستندات محفوظة.</td></tr>'}</tbody></table></div></section>`;}
function assistantPage(){
 return title('المساعد الذكي للبناء','اسأل عن القياسات والمواد وطرق الحساب؛ النتائج تقديرية وليست اعتماداً هندسياً.',user?'':'<button class="outline-btn" data-page="account">سجّل الدخول لاستخدام المساعد</button>')+
 `<section class="panel ai-panel"><div class="ai-messages" id="ai-messages">${aiMessages.map(m=>`<div class="ai-message ${m.role}"><b>${m.role==='user'?'أنت':'PRO BUILD 3D'}</b><p>${esc(m.text).replace(/\\n/g,'<br>')}</p></div>`).join('')||'<p class="empty">مثال: احسب كمية الإسمنت والرمل لصب أرضية 5×4 متر بسماكة 12 سم.</p>'}</div><form id="ai-form"><textarea name="prompt" rows="3" maxlength="5000" placeholder="اكتب سؤالك حول البناء أو الحسابات..." required></textarea><button class="gold-btn full" type="submit" ${user?'':'disabled'}>إرسال السؤال</button></form><small class="hint">المساعد يحتاج إنترنت وحساباً مسجلاً. لا تعتمد على إجاباته وحدها في قرارات السلامة الإنشائية أو الكهربائية.</small></section>`;
}
function accountPage(){return title('الحساب والمزامنة','سجّل الدخول لحفظ مشاريعك وتصاميمك في السحابة واسترجاعها على هاتف آخر.')+`<section class="panel auth-panel"><div class="brand-mark big">PB<span>3D</span></div><h2>${user?'حسابك متصل':'الدخول إلى PRO BUILD 3D'}</h2>${user?`<p>${esc(user.email)}</p><p class="success-text">المزامنة ${cloudReady?'مفعّلة':'غير جاهزة حالياً'}</p><button class="outline-btn" id="sync-now">مزامنة الآن</button><button class="outline-btn" data-action="logout">تسجيل الخروج</button>`:`<div class="auth-tabs"><button class="${authMode==='login'?'selected':''}" data-authmode="login">تسجيل الدخول</button><button class="${authMode==='signup'?'selected':''}" data-authmode="signup">إنشاء حساب</button></div><form id="auth-form"><label>البريد الإلكتروني<input name="email" type="email" required autocomplete="email"></label><label>كلمة المرور<input name="password" type="password" minlength="6" required autocomplete="current-password"></label><button class="gold-btn full">${authMode==='login'?'دخول آمن':'إنشاء الحساب'}</button>${authMode==='login'?'<button type="button" class="text-btn" id="reset-password">نسيت كلمة المرور؟ أرسل رابط الاستعادة</button>':''}</form><small class="hint">يتطلب اتصالاً بالإنترنت. الحاسبات والتصاميم المحلية متاحة دون تسجيل الدخول.</small>`}</section>`;}
function render(){
 const root=$('#app'); if(!root)return;
 if(!authReady){root.innerHTML='<div class="boot-screen"><div class="brand-mark big">PB<span>3D</span></div><b>PRO BUILD 3D</b><small>جاري تجهيز بياناتك بأمان…</small></div>';return;}
 const lang=langs[data.settings.language]||langs.ar;document.documentElement.lang=data.settings.language;document.documentElement.dir=lang.dir;
 let body='';
 if(page==='home')body=home();else if(page==='trades')body=tradesPage();else if(page==='trade')body=tradePage();else if(page==='design')body=designPage();else if(['projects','clients','workers'].includes(page))body=listPage(page);else if(page==='materials')body=materialsPage();else if(page==='documents')body=docsPage();else if(page==='assistant')body=assistantPage();else body=accountPage();
 root.innerHTML=shell(body);
 if(page==='trade')setTimeout(()=>mountScene('#trade-scene',5,4,3,'plaster',currentTrade),80);
 if(page==='design')setTimeout(()=>refreshDesign(),80);
}
function mountScene(selector,L,W,H,finish,type,angle=90,pitch=20){
 const host=$(selector);if(!host)return;
 const sceneTypes={ba13:'ceiling',concrete:'footing',masonry:'masonry',plaster:'plaster',painting:'paint',tiling:'floor',roof:'roof',insulation:'insulation',plumbing:'plumbing',electric:'electrical',hvac:'hvac',carpentry:'openings',aluminium:'openings',steel:'rebar',excavation:'excavation',decoration:'facade',room:'room'};
 initConstructionScene(host,{width:L,length:W,height:H,finish,type:sceneTypes[type]||'room',angle,pitch,onSelect:selection=>{
   const editor=$('#object-editor');
   if(!editor)return;
   editor.hidden=!selection;
   if(selection){
     $('#selected-object-name').textContent=selection.name;
     Object.entries({width:selection.width,height:selection.height,depth:selection.depth,x:selection.x,y:selection.y,z:selection.z}).forEach(([key,value])=>{
       const field=editor.querySelector(`[data-object-field="${key}"]`);if(field)field.value=Number(value).toFixed(2);
     });
   }
 }});
}
function refreshDesign(){
 const L=Math.max(1,+$('#d-length')?.value||5),W=Math.max(1,+$('#d-width')?.value||4),H=Math.max(2,+$('#d-height')?.value||3),angle=Math.max(45,Math.min(135,+$('#d-angle')?.value||90)),finish=$('#d-finish')?.value||'plaster';
 mountScene('#main-scene',L,W,H,finish,'room',angle);
 const metrics={floor:L*W,walls:2*(L+W)*H,volume:L*W*H,perimeter:2*(L+W)};
 Object.entries(metrics).forEach(([key,value])=>{const node=$('#metric-'+({floor:'floor',walls:'walls',volume:'volume',perimeter:'perimeter'}[key]));if(node)node.textContent=value.toFixed(2)+' '+(key==='volume'?'م³':key==='perimeter'?'م':'م²');});
}
function promptAdd(kind){
 if(kind==='documents'){
   const client=prompt('اسم الزبون');if(!client?.trim())return;
   const description=prompt('وصف الخدمة أو الأشغال');if(!description?.trim())return;
   const quantity=Math.max(0,Number(prompt('الكمية','1'))||0);
   const unitPrice=Math.max(0,Number(prompt('سعر الوحدة بالدينار','0'))||0);
   const type=prompt('نوع المستند: عرض سعر أو فاتورة','عرض سعر')||'عرض سعر';
   const itemTotal=quantity*unitPrice;
   data.documents.unshift({id:uid(),number:'PB-'+Date.now().toString().slice(-6),client:client.trim(),type:type.trim(),items:[{description:description.trim(),quantity,unitPrice,total:itemTotal}],total:itemTotal,createdAt:Date.now()});
   persist();render();toast('تم إنشاء المستند');return;
 }
 const labels={projects:['اسم المشروع','الموقع'],clients:['اسم الزبون','رقم الهاتف'],workers:['اسم العامل','التخصص'],materials:['اسم المادة','الوحدة']};
 const a=labels[kind];if(!a)return;
 const name=prompt(a[0]);if(!name?.trim())return;
 const detail=prompt(a[1])||'';
 if(kind==='projects')data.projects.unshift({id:uid(),name:name.trim(),location:detail,createdAt:Date.now()});
 if(kind==='clients')data.clients.unshift({id:uid(),name:name.trim(),detail,createdAt:Date.now()});
 if(kind==='workers')data.workers.unshift({id:uid(),name:name.trim(),detail,createdAt:Date.now()});
 if(kind==='materials')data.materials.unshift({id:uid(),name:name.trim(),unit:detail||'وحدة',price:0});
 persist();render();toast('تمت الإضافة بنجاح');
}
function saveDesign(){
 const name=prompt('اسم التصميم');if(!name?.trim())return;
 const d={id:uid(),name:name.trim(),width:+$('#d-width').value,length:+$('#d-length').value,height:+$('#d-height').value,angle:+$('#d-angle').value||90,finish:$('#d-finish').value,objects:getConstructionSceneSnapshot(),createdAt:Date.now()};
 data.designs.unshift(d);persist();render();toast('تم حفظ التصميم');
}
function openDesign(id){const d=data.designs.find(x=>String(x.id)===String(id));if(!d)return;page='design';render();setTimeout(()=>{$('#d-width').value=d.width;$('#d-length').value=d.length;$('#d-height').value=d.height;$('#d-angle').value=d.angle||90;$('#d-finish').value=d.finish;refreshDesign();setTimeout(()=>applyConstructionSceneSnapshot(d.objects||[]),40);},100);}
function exportDoc(id){
 const d=data.documents.find(x=>String(x.id)===String(id));if(!d)return;
 const w=window.open('','_blank');if(!w){toast('اسمح بفتح نافذة الطباعة');return;}
 const items=Array.isArray(d.items)&&d.items.length?d.items:[{description:'خدمات وأشغال',quantity:1,unitPrice:d.total,total:d.total}];
 w.document.write(`<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>${esc(d.number)}</title><style>body{font-family:Arial;padding:40px;color:#222}h1{color:#9a762c}table{width:100%;border-collapse:collapse;margin:24px 0}th,td{padding:12px;border:1px solid #ddd;text-align:right}th{background:#f3eee4}.total{font-size:20px;font-weight:bold;color:#876326;text-align:left}.meta{line-height:2}</style><h1>PRO BUILD 3D</h1><h2>${esc(d.type)}</h2><div class="meta"><p>رقم المستند: ${esc(d.number)}</p><p>الزبون: ${esc(d.client)}</p><p>التاريخ: ${new Date(d.createdAt||Date.now()).toLocaleDateString('fr-FR')}</p></div><table><thead><tr><th>وصف الخدمة</th><th>الكمية</th><th>سعر الوحدة</th><th>الإجمالي</th></tr></thead><tbody>${items.map(x=>`<tr><td>${esc(x.description)}</td><td>${Number(x.quantity||0)}</td><td>${money(x.unitPrice)}</td><td>${money(x.total)}</td></tr>`).join('')}</tbody></table><p class="total">المبلغ الإجمالي: ${money(d.total)}</p><p>حرر بواسطة PRO BUILD 3D</p><script>window.print()<\/script></html>`);
 w.document.close();
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.page){page=b.dataset.page;render();return;}
 if(b.dataset.trade){currentTrade=b.dataset.trade;page='trade';render();return;}
 if(b.dataset.action?.startsWith('add-')){promptAdd(b.dataset.action.slice(4));return;}
 if(b.dataset.action==='account'){page='account';render();return;}
 if(b.dataset.action==='logout'){await signOut(auth);toast('تم تسجيل الخروج');return;}
 if(b.dataset.action==='menu'){$('.sidebar')?.classList.toggle('open');return;}
 if(b.dataset.authmode){authMode=b.dataset.authmode;render();return;}
 if(b.id==='reset-password'){
   const email=$('#auth-form input[name="email"]')?.value?.trim();
   if(!email){toast('أدخل بريدك الإلكتروني أولاً');return;}
   try{await sendPasswordResetEmail(auth,email);toast('تم إرسال رابط استعادة كلمة المرور إلى بريدك');}
   catch(err){toast(authError(err.code));}
   return;
 }
 if(b.id==='sync-now'){await syncCloudNow(true);return;}
 if(b.id==='save-design'){saveDesign();return;}
 if(b.id==='toggle-ceiling'){document.dispatchEvent(new Event('pb3d:toggle-ceiling'));return;}
 if(b.id==='reset-view'){document.dispatchEvent(new Event('pb3d:reset'));return;}
 if(b.id==='toggle-grid'){document.dispatchEvent(new Event('pb3d:toggle-grid'));b.classList.toggle('active');return;}
 if(b.dataset.sceneView){document.dispatchEvent(new CustomEvent('pb3d:view',{detail:{preset:b.dataset.sceneView}}));document.querySelectorAll('[data-scene-view]').forEach(x=>x.classList.toggle('active',x===b));return;}
 if(b.id==='save-prices'){document.querySelectorAll('[data-price]').forEach(x=>{const m=data.materials.find(m=>String(m.id)===x.dataset.price);if(m)m.price=Math.max(0,+x.value||0);});persist();toast('تم حفظ الأسعار');return;}
 if(b.id==='save-calc'&&calc){data.projects.unshift({id:uid(),name:'حساب '+(trades.find(t=>t[0]===calc.trade)?.[1]||'أشغال'),detail:calc.qty.toFixed(2)+' '+calc.unit+' • '+money(calc.total),createdAt:Date.now()});persist();toast('تم حفظ نتيجة الحساب في المشاريع');return;}
 if(b.dataset.openDesign){openDesign(b.dataset.openDesign);return;}
 if(b.dataset.deleteDesign){data.designs=data.designs.filter(d=>String(d.id)!==b.dataset.deleteDesign);persist();render();return;}
 if(b.dataset.delete){const [kind,id]=b.dataset.delete.split(':');data[kind]=data[kind].filter(x=>String(x.id)!==id);persist();render();return;}
 if(b.dataset.print){exportDoc(b.dataset.print);return;}
});
document.addEventListener('submit',async e=>{
 if(e.target.id==='calc-form'){e.preventDefault();calculate(e.target);return;}
 if(e.target.id==='ai-form'){
   e.preventDefault();
   if(!auth.currentUser){toast('سجّل الدخول أولاً لاستخدام المساعد');return;}
   const promptText=String(new FormData(e.target).get('prompt')||'').trim();if(!promptText)return;
   aiMessages.push({role:'user',text:promptText});render();
   try{
     const token=await auth.currentUser.getIdToken();
     const response=await fetch('https://us-central1-pro-build-3d-bca21.cloudfunctions.net/askConstructionAssistant',{
       method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},
       body:JSON.stringify({prompt:promptText,language:data.settings.language})
     });
     const payload=await response.json();
     if(!response.ok)throw new Error(payload.error||'تعذر الحصول على إجابة');
     aiMessages.push({role:'assistant',text:payload.reply||'لم تصل إجابة.'});
   }catch(err){aiMessages.push({role:'assistant',text:'تعذر الاتصال بالمساعد: '+err.message});}
   render();return;
 }
 if(e.target.id==='auth-form'){e.preventDefault();const f=new FormData(e.target);try{if(authMode==='signup')await createUserWithEmailAndPassword(auth,f.get('email'),f.get('password'));else await signInWithEmailAndPassword(auth,f.get('email'),f.get('password'));toast('تم تسجيل الدخول');}catch(err){toast(authError(err.code));}return;}
});
document.addEventListener('input',e=>{
 if(e.target.matches('[data-object-field]')){updateSelectedConstructionObject({[e.target.dataset.objectField]:Number(e.target.value)});return;}
 if(page==='trade'&&e.target.closest('#calc-form')){
   const form=$('#calc-form');
   if(form){const v=new FormData(form);mountScene('#trade-scene',+v.get('length')||5,+v.get('width')||4,+v.get('height')||3,'plaster',currentTrade,90,+v.get('pitch')||20);}
 }
});
document.addEventListener('change',e=>{
 if(e.target.id==='language'){data.settings.language=e.target.value;persist();render();}
 if(['d-length','d-width','d-height','d-angle','d-finish'].includes(e.target.id))refreshDesign();
});
function authError(code){return ({'auth/email-already-in-use':'هذا البريد مسجل من قبل','auth/invalid-email':'البريد الإلكتروني غير صحيح','auth/weak-password':'كلمة المرور يجب أن تكون 6 أحرف على الأقل','auth/invalid-credential':'البريد أو كلمة المرور غير صحيحة','auth/network-request-failed':'تحقق من اتصال الإنترنت'})[code]||'تعذر إتمام العملية. تحقق من البيانات واتصال الإنترنت.';}
render();
