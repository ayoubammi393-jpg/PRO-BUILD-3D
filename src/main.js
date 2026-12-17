
import './style.css';

const app = document.querySelector('#app');

app.innerHTML = `
<header class="header">
  <div class="logo">PRO <span>BUILD</span> 3D</div>
  <span>🌍 العربية</span>
</header>

<main>
  <section class="welcome">
    <p class="gold">PROFESSIONAL CONSTRUCTION</p>
    <h1>PRO BUILD <span>3D</span></h1>
    <p>منصة احترافية للبناء والتصميم وإدارة المشاريع</p>
  </section>

  <section class="dashboard">
    <h2>أدوات البناء</h2>
    <div class="grid">
      <button class="tool" data-page="ba13">📐<b>حاسبة BA13</b></button>
      <button class="tool" data-page="design">🏠<b>التصميم 3D</b></button>
      <button class="tool" data-page="projects">🏗️<b>المشاريع</b></button>
      <button class="tool" data-page="materials">🧱<b>مواد البناء</b></button>
      <button class="tool" data-page="clients">👥<b>العملاء والعمال</b></button>
      <button class="tool" data-page="invoices">🧾<b>الفواتير</b></button>
    </div>
  </section>

  <section id="workspace">
    <h2>مساحة العمل</h2>
    <p>اختر الخدمة التي تريد استعمالها.</p>
  </section>
</main>
<footer>PRO BUILD 3D © 2026</footer>
`;

const workspace = document.querySelector('#workspace');

function showBA13() {
  workspace.innerHTML = `
    <h2>حاسبة BA13</h2>
    <p>أدخل أبعاد السطح لحساب الكميات التقديرية.</p>

    <label>الطول بالمتر</label>
    <input id="length" type="number" min="0" step="0.01" placeholder="مثلاً 5">

    <label>العرض بالمتر</label>
    <input id="width" type="number" min="0" step="0.01" placeholder="مثلاً 4">

    <label>سعر اللوح بالدينار الجزائري</label>
    <input id="price" type="number" min="0" step="1" placeholder="سعر اللوح">

    <button class="tool" id="calculate">احسب الكميات</button>
    <div id="results"></div>
  `;

  document.querySelector('#calculate').addEventListener('click', () => {
    const length = Number(document.querySelector('#length').value);
    const width = Number(document.querySelector('#width').value);
    const price = Number(document.querySelector('#price').value);

    if (length <= 0 || width <= 0 || price < 0) {
      alert('أدخل الطول والعرض بشكل صحيح.');
      return;
    }

    const area = length * width;
    const boards = Math.ceil(area / 3);
    const total = boards * price;

    document.querySelector('#results').innerHTML = `
      <h3>نتائج الحساب</h3>
      <p>المساحة: <b>${area.toFixed(2)} م²</b></p>
      <p>عدد الألواح التقديري: <b>${boards}</b></p>
      <p>تكلفة الألواح: <b>${total.toLocaleString('fr-DZ')} دج</b></p>
      <p>الحساب يفترض لوحاً مساحته 3 م²، دون احتساب الهدر أو باقي الهيكل والملحقات.</p>
    `;
  });
}

const pages = {
  design: 'قسم التصميم ثلاثي الأبعاد قيد التطوير.',
  projects: 'إدارة المشاريع وحفظ بيانات الورشات.',
  materials: 'مكتبة مواد البناء والأسعار بالدينار الجزائري.',
  clients: 'إدارة العملاء والعمال.',
  invoices: 'إنشاء الفواتير وعروض الأسعار.'
};

document.querySelectorAll('.tool[data-page]').forEach(button => {
  button.addEventListener('click', () => {
    const page = button.dataset.page;

    if (page === 'ba13') {
      showBA13();
    } else {
      workspace.innerHTML = `
        <h2>${button.querySelector('b').textContent}</h2>
        <p>${pages[page]}</p>
      `;
    }

    workspace.scrollIntoView({ behavior: 'smooth' });
  });
});
