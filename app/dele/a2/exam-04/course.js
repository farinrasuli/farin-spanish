// DELE A2: 6 full exams (A2 version 2020 format). Chapter = one exam, 11 lessons in exam order: Reading Tasks 1-4, Listening Tasks 1-4,
// Writing Tasks 1-2, Speaking (Tasks 1-3 back to back). Exam 4 is built on the official A2 specification and the corpus blueprint
// (situations: PLAN §5, column "Exam 4"). Every text, script and question is original FEschool writing (farin-lxd).
// Load-order safe (farin-app 12-02): lesson files may run before this file; their units are kept.
(function(E, k, c){ c.units = Object.assign((E[k] && E[k].units) || {}, c.units); E[k] = c; })(globalThis.DELE_EXAMS = globalThis.DELE_EXAMS || {}, 'a2-exam-04', {
 id: 'a2-exam-04', level: 'A2', n: 4, status: 'full',
 title: { en: 'Exam 4', tr: '4. sınav', fa: 'آزمون ۴', es: 'Examen 4' },
 goal: { en: 'By the end of this exam you will have done a fourth complete DELE A2, task by task: Reading, Listening, Writing and Speaking, in the real format and timing.',
   tr: 'Bu sınavın sonunda dördüncü eksiksiz DELE A2’yi görev görev yapmış olacaksın: Okuma, Dinleme, Yazma ve Konuşma, gerçek format ve sürelerle.',
   fa: 'آخر این آزمون چهارمین DELE A2 کامل را تکلیف به تکلیف انجام داده‌ای: درک مطلب، درک شنیداری، نوشتن و صحبت کردن، با همان شکل و زمان‌بندی آزمون واقعی.',
   es: 'Al terminar este examen habrás hecho un cuarto DELE A2 completo, tarea por tarea: lectura, audición, escritura y expresión oral, con el formato y los tiempos reales.' },
 order: ['d04-cl1', 'd04-cl2', 'd04-cl3', 'd04-cl4', 'd04-ca1', 'd04-ca2', 'd04-ca3', 'd04-ca4', 'd04-ee1', 'd04-ee2', 'd04-eo'],
 built: ['d04-cl1', 'd04-cl2', 'd04-cl3', 'd04-cl4', 'd04-ca1', 'd04-ca2', 'd04-ca3', 'd04-ca4', 'd04-ee1', 'd04-ee2', 'd04-eo'],
 units: {}
});
