// DELE A2: 6 full exams (A2 version 2020 format). Chapter = one exam, 11 lessons in exam order: Reading Tasks 1-4, Listening Tasks 1-4,
// Writing Tasks 1-2, Speaking (Tasks 1-3 back to back). Exam 6 is built on the official A2 specification (v2020) and the 2022 speaking
// cards, with the situations of PLAN §5, column "Exam 6". It is also the course's full mock (PLAN §6, project 3: done in one sitting,
// 60 + 40 + 45 min, then 12 + 12 min speaking). Every text, script and question is original FEschool writing (farin-lxd).
// Load-order safe (farin-app 12-02): lesson files may run before this file; their units are kept.
(function(E, k, c){ c.units = Object.assign((E[k] && E[k].units) || {}, c.units); E[k] = c; })(globalThis.DELE_EXAMS = globalThis.DELE_EXAMS || {}, 'a2-exam-06', {
 id: 'a2-exam-06', level: 'A2', n: 6, status: 'full', mock: true,
 title: { en: 'Exam 6', tr: '6. sınav', fa: 'آزمون ۶', es: 'Examen 6' },
 goal: { en: 'By the end of this exam you will have done the full DELE A2 mock, task by task and in the real format and timing: a course and a present, a town noticeboard, volunteers, a festival, a study group, a dinner and a weekend away.',
   tr: 'Bu sınavın sonunda tam DELE A2 deneme sınavını görev görev, gerçek format ve sürelerle yapmış olacaksın: bir kurs ve bir hediye, bir kasaba ilan panosu, gönüllüler, bir şenlik, bir çalışma grubu, bir akşam yemeği ve bir hafta sonu kaçamağı.',
   fa: 'آخر این آزمون، آزمون آزمایشیِ کامل DELE A2 را تکلیف به تکلیف و با شکل و زمان‌بندی واقعی انجام داده‌ای: یک دوره و یک هدیه، تابلوی اعلانات یک شهر، داوطلب‌ها، یک جشن، یک گروه درس‌خوانی، یک شام و یک سفرِ آخر هفته.',
   es: 'Al terminar este examen habrás hecho el simulacro completo del DELE A2, tarea por tarea y con el formato y los tiempos reales: un curso y un regalo, anuncios de una ciudad, voluntarios, una fiesta, un grupo de estudio, una cena y una escapada de fin de semana.' },
 order: ['d06-cl1', 'd06-cl2', 'd06-cl3', 'd06-cl4', 'd06-ca1', 'd06-ca2', 'd06-ca3', 'd06-ca4', 'd06-ee1', 'd06-ee2', 'd06-eo'],
 built: ['d06-cl1', 'd06-cl2', 'd06-cl3', 'd06-cl4', 'd06-ca1', 'd06-ca2', 'd06-ca3', 'd06-ca4', 'd06-ee1', 'd06-ee2', 'd06-eo'],
 units: {}
});
