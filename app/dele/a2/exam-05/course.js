// DELE A2: 6 full exams (A2 version 2020 format). Chapter = one exam, 11 lessons in exam order: Reading Tasks 1-4, Listening Tasks 1-4,
// Writing Tasks 1-2, Speaking (Tasks 1-3 back to back). Exam 5 is built on the official A2 specification (v2020) and the 2022 speaking
// cards, with the situations of PLAN §5, column "Exam 5". Every text, script and question is original FEschool writing (farin-lxd).
// Load-order safe (farin-app 12-02): lesson files may run before this file; their units are kept.
(function(E, k, c){ c.units = Object.assign((E[k] && E[k].units) || {}, c.units); E[k] = c; })(globalThis.DELE_EXAMS = globalThis.DELE_EXAMS || {}, 'a2-exam-05', {
 id: 'a2-exam-05', level: 'A2', n: 5, status: 'full',
 title: { en: 'Exam 5', tr: '5. sınav', fa: 'آزمون ۵', es: 'Examen 5' },
 goal: { en: 'By the end of this exam you will have done a fifth complete DELE A2, task by task, in the real format and timing, on new situations: a wedding, notices from a town, people who changed city, a house-swap holiday, a concert and a party.',
   tr: 'Bu sınavın sonunda beşinci eksiksiz DELE A2’yi görev görev, gerçek format ve sürelerle, yeni durumlar üzerinde yapmış olacaksın: bir düğün, bir kasabadan duyurular, şehir değiştiren insanlar, ev değişimiyle bir tatil, bir konser ve bir parti.',
   fa: 'آخر این آزمون پنجمین DELE A2 کامل را تکلیف به تکلیف، با شکل و زمان‌بندی واقعی و با موقعیت‌های تازه انجام داده‌ای: یک عروسی، اطلاعیه‌های یک شهر، آدم‌هایی که شهرشان را عوض کرده‌اند، تعطیلاتی با تعویض خانه، یک کنسرت و یک مهمانی.',
   es: 'Al terminar este examen habrás hecho un quinto DELE A2 completo, tarea por tarea, con el formato y los tiempos reales y con situaciones nuevas: una boda, anuncios de una ciudad, personas que cambiaron de ciudad, unas vacaciones con intercambio de casa, un concierto y una fiesta.' },
 order: ['d05-cl1', 'd05-cl2', 'd05-cl3', 'd05-cl4', 'd05-ca1', 'd05-ca2', 'd05-ca3', 'd05-ca4', 'd05-ee1', 'd05-ee2', 'd05-eo'],
 built: ['d05-cl1', 'd05-cl2', 'd05-cl3', 'd05-cl4', 'd05-ca1', 'd05-ca2', 'd05-ca3', 'd05-ca4', 'd05-ee1', 'd05-ee2', 'd05-eo'],
 units: {}
});
