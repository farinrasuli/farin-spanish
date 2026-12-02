// DELE A2: 6 full exams (A2 version 2020 format). Chapter = one exam, 11 lessons in exam order: Reading Tasks 1-4, Listening Tasks 1-4,
// Writing Tasks 1-2, Speaking (Tasks 1-3 back to back). Exam 2 is our own close copy of the official A2 exam administered in February 2020
// (P20, exam code 83); its speaking test was never published, so Exam 2 speaking follows the 2022 official candidate cards (PLAN §5).
// Every text, script and question is original FEschool writing (farin-lxd). Status 'full': paper (_src/paper-*.js) and all 11 lessons built.
// Load-order safe (farin-app 12-02): lesson files may run before this file; their units are kept.
(function(E, k, c){ c.units = Object.assign((E[k] && E[k].units) || {}, c.units); E[k] = c; })(globalThis.DELE_EXAMS = globalThis.DELE_EXAMS || {}, 'a2-exam-02', {
 id: 'a2-exam-02', level: 'A2', n: 2, status: 'full',
 title: { en: 'Exam 2', tr: '2. sınav', fa: 'آزمون ۲', es: 'Examen 2' },
 goal: { en: 'By the end of this exam you will have done a second complete DELE A2, task by task, built on the official February 2020 paper: Reading, Listening, Writing and Speaking, in the real format and timing.',
   tr: 'Bu sınavın sonunda resmî Şubat 2020 sınavı üzerine kurulmuş ikinci eksiksiz DELE A2’yi görev görev yapmış olacaksın: Okuma, Dinleme, Yazma ve Konuşma, gerçek format ve sürelerle.',
   fa: 'آخر این آزمون، دومین DELE A2 کامل را تکلیف به تکلیف انجام داده‌ای که بر اساس آزمون رسمی فوریه‌ی ۲۰۲۰ ساخته شده: درک مطلب، درک شنیداری، نوشتن و صحبت کردن، با همان شکل و زمان‌بندی آزمون واقعی.',
   es: 'Al terminar este examen habrás hecho un segundo DELE A2 completo, tarea por tarea, basado en el examen oficial de febrero de 2020: lectura, audición, escritura y expresión oral, con el formato y los tiempos reales.' },
 order: ['d02-cl1', 'd02-cl2', 'd02-cl3', 'd02-cl4', 'd02-ca1', 'd02-ca2', 'd02-ca3', 'd02-ca4', 'd02-ee1', 'd02-ee2', 'd02-eo'],
 built: ['d02-cl1', 'd02-cl2', 'd02-cl3', 'd02-cl4', 'd02-ca1', 'd02-ca2', 'd02-ca3', 'd02-ca4', 'd02-ee1', 'd02-ee2', 'd02-eo'],
 units: {}
});
