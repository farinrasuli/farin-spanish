// DELE A2: 6 full exams (A2 version 2020 format). Chapter = one exam, 11 lessons in exam order: Reading Tasks 1-4, Listening Tasks 1-4,
// Writing Tasks 1-2, Speaking (Tasks 1-3 back to back). Exam 1 is our own close copy of the official A2 model paper (Modelo 0, v2020).
// Every text, script and question is original FEschool writing. Status 'pilot': the whole paper is written (_src/paper-*.js);
// lessons d01-cl1 and d01-ca1 are built; the other 9 follow the same shape after Farin approves the pilot.
// Load-order safe (farin-app 12-02): lesson files may run before this file; their units are kept.
(function(E, k, c){ c.units = Object.assign((E[k] && E[k].units) || {}, c.units); E[k] = c; })(globalThis.DELE_EXAMS = globalThis.DELE_EXAMS || {}, 'a2-exam-01', {
 id: 'a2-exam-01', level: 'A2', n: 1, status: 'full',
 title: { en: 'Exam 1', tr: '1. sınav', fa: 'آزمون ۱', es: 'Examen 1' },
 goal: { en: 'By the end of this exam you will have done a complete DELE A2, task by task: Reading, Listening, Writing and Speaking, in the real format and timing.',
   tr: 'Bu sınavın sonunda eksiksiz bir DELE A2’yi görev görev yapmış olacaksın: Okuma, Dinleme, Yazma ve Konuşma, gerçek format ve sürelerle.',
   fa: 'آخر این آزمون یک DELE A2 کامل را تکلیف به تکلیف انجام داده‌ای: درک مطلب، درک شنیداری، نوشتن و صحبت کردن، با همان شکل و زمان‌بندی آزمون واقعی.',
   es: 'Al terminar este examen habrás hecho un DELE A2 completo, tarea por tarea: lectura, audición, escritura y expresión oral, con el formato y los tiempos reales.' },
 order: ['d01-cl1', 'd01-cl2', 'd01-cl3', 'd01-cl4', 'd01-ca1', 'd01-ca2', 'd01-ca3', 'd01-ca4', 'd01-ee1', 'd01-ee2', 'd01-eo'],
 built: ['d01-cl1', 'd01-cl2', 'd01-cl3', 'd01-cl4', 'd01-ca1', 'd01-ca2', 'd01-ca3', 'd01-ca4', 'd01-ee1', 'd01-ee2', 'd01-eo'],
 units: {}
});
