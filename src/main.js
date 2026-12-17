import './style.css';

const app = document.querySelector('#app');

app.innerHTML = `
  <header class="header">
    <div class="logo">PRO <span>BUILD</span> 3D</div>
    <button id="language">🌐 العربية</button>
  </header>

  <main>
    <section class="welcome">
      <p class="gold">PROFESSIONAL CONSTRUCTION</p>
      <h1>مرحباً بك في<br><span>PRO BUILD 3D</span></h1>
      <p>منصة احترافية لإدارة مشاريع البناء والتصميم والحسابات.</p>
    </section>

    <section class="dashboard">
      <h2>لوحة التحكم</h2>
      <div class="grid">
        <button class="tool" data-page="ba13">📐<b>حساب BA13</b></button>
        <button class="tool" data-page="design">🏠<b>التصميم ثلاثي الأبعاد</b></button>
        <button class="tool" data-page="projects">🏗️<b>مشاريعي</b></button>
        <button class="tool" data-page="materials">🧱<b>مواد البناء</b></button>
        <button class="tool" data-page="clients">👥<b>العملاء والعمال</b></button>
        <button class="tool" data-page="invoices">🧾<b>الفواتير والعروض</b></button>
      </div>
    </section>

    <section id="workspace">
      <h2>مساحة العمل</h2>
      <p>اختر إحدى الخدمات للبدء.</p>
    </section>
  </main>

  <footer>PRO BUILD 3D © 2026</footer>
`;

const pages = {
  ba13: 'حاسبة BA13: حساب المساحات والكميات والمواد.',
  design: 'التصميم ثلاثي الأبعاد: تصميم الأسقف والديكورات.',
  projects: 'إدارة المشاريع وحفظ بيانات الورشات.',
  materials: 'مكتبة مواد البناء والأسعار بالدينار الجزائري.',
  clients: 'إدارة العملاء والعمال.',
  invoices: 'إنشاء الفواتير وعروض الأسعار.'
};

document.querySelectorAll('.tool').forEach(button => {
  button.addEventListener('click', () => {
    const workspace = document.querySelector('#workspace');
    workspace.innerHTML = `
      <h2>${button.querySelector('b').textContent}</h2>
      <p>${pages[button.dataset.page]}</p>
      <p>سيتم تجهيز هذه الخدمة في المراحل القادمة.</p>
    `;
    workspace.scrollIntoView({ behavior: 'smooth' });
  });
});
