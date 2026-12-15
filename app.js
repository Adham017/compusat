/**
 * CompuSAT - Interactive logic
 * - IELTS score -> SAT English (R&W) roadmap
 * - SAT Math mock test -> score-based roadmap
 */

document.addEventListener('DOMContentLoaded', () => {
  initNav();
  initIeltsForm();
  initMathTest();
  setYear();
});

/* -------------------- Navigation -------------------- */
function initNav() {
  const toggle = document.getElementById('menuToggle');
  const nav = document.getElementById('navLinks');
  if (!toggle || !nav) return;

  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.classList.toggle('active', isOpen);
    toggle.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu when a link is clicked (mobile)
  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      nav.classList.remove('open');
      toggle.classList.remove('active');
      toggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Close menu on outside click
  document.addEventListener('click', (e) => {
    if (!nav.classList.contains('open')) return;
    if (nav.contains(e.target) || toggle.contains(e.target)) return;
    nav.classList.remove('open');
    toggle.classList.remove('active');
    toggle.setAttribute('aria-expanded', 'false');
  });
}

function setYear() {
  const el = document.getElementById('year');
  if (el) el.textContent = String(new Date().getFullYear());
}

function scrollToEl(el) {
  if (!el) return;
  const header = document.querySelector('.site-header');
  const offset = (header ? header.offsetHeight : 0) + 16;
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* -------------------- IELTS -> English Roadmap -------------------- */
function initIeltsForm() {
  const form = document.getElementById('ieltsForm');
  const input = document.getElementById('ieltsScore');
  const error = document.getElementById('ieltsError');
  const result = document.getElementById('englishResult');
  const chips = document.querySelectorAll('[data-ielts]');

  if (!form || !input || !error || !result) return;

  chips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.getAttribute('data-ielts');
      input.value = val;
      chips.forEach((c) => c.classList.toggle('active', c === chip));
      clearError();
    });
  });

  input.addEventListener('input', () => {
    clearError();
    chips.forEach((c) => c.classList.toggle('active', c.getAttribute('data-ielts') === input.value));
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearError();

    const raw = input.value.trim();
    const score = parseFloat(raw);

    if (!raw || Number.isNaN(score)) {
      showError("Iltimos, IELTS balingizni kiriting (masalan: 6.5).");
      return;
    }
    if (score < 0 || score > 9) {
      showError("IELTS bali 0 dan 9 gacha bo‘lishi kerak.");
      return;
    }
    if (Math.round(score * 2) !== score * 2) {
      showError("IELTS bali 0.5 qadam bilan kiritiladi (masalan: 6.0, 6.5, 7.0).");
      return;
    }

    const plan = getEnglishPlan(score);
    renderEnglishPlan(result, score, plan);
    scrollToEl(result);
  });

  function showError(msg) {
    error.textContent = msg;
    error.classList.add('show');
    input.classList.add('has-error');
  }

  function clearError() {
    error.textContent = '';
    error.classList.remove('show');
    input.classList.remove('has-error');
  }
}

function getEnglishPlan(score) {
  if (score < 5.0) {
    return {
      level: 'Foundation (Boshlang‘ich)',
      target: 'SAT RW: 350–450 atrofida boshlang‘ich bazani qurish',
      summary: "Ingliz tili bazasi hali mustahkam emas. Hozircha murakkab SAT strategiyalaridan ko‘ra, grammatik asoslar, kundalik akademik lug‘at va qisqa matnlarni tushunishni kuchaytirish muhim.",
      focus: [
        'Basic grammar (tense, subject-verb agreement, sentence structure)',
        'Kundalik va akademik lug‘atni bosqichma-bosqich ko‘paytirish',
        'Qisqa matnlarni o‘qib, asosiy g‘oyani topish',
        'Oddiy savol turlariga o‘rganish (main idea, detail)'
      ],
      weeks: [
        { week: '1-hafta', title: 'Grammar bazasi', text: "Gap tuzilishi, zamonlar va oddiy grammatik qoidalarni qayta ko‘rib chiqing. Har kuni 20–30 ta qisqa mashq qiling.", hours: '6–8 soat/hafta' },
        { week: '2-hafta', title: 'Vocabulary + reading', text: "Kuniga 15–20 ta yangi so‘z o‘rganing. Qisqa inglizcha matnlarni o‘qib, asosiy fikrni yozib boring.", hours: '6–8 soat/hafta' },
        { week: '3-hafta', title: 'SAT formatiga kirish', text: "SAT Reading & Writing savollarining tuzilishi bilan tanishing. Oson savollardan boshlab tahlil qiling.", hours: '7–9 soat/hafta' },
        { week: '4-hafta', title: 'Mini practice + takror', text: "Kichik practice set ishlang, xatolarni yozib boring va grammatik zaif joylarni takrorlang.", hours: '7–9 soat/hafta' }
      ],
      tip: "Avval tezlikni emas, aniqlikni oshiring. Har bir xatoni 'nega noto‘g‘ri bo‘ldi?' deb tahlil qilish juda muhim."
    };
  }

  if (score < 6.0) {
    return {
      level: 'Elementary (Past bazaviy)',
      target: 'SAT RW: 450–540 oralig‘iga chiqish',
      summary: "Sizda boshlang‘ich baza bor, lekin SAT uslubidagi matnlar va grammatik savollar uchun ko‘proq amaliyot kerak. Asosiy e'tibor: tushunish aniqligi va grammar qoidalarini qo‘llash.",
      focus: [
        'SAT grammar qoidalari (punctuation, transitions, agreement)',
        "Paragrafning asosiy g‘oyasi va dalillarini topish",
        'Kontekstdan so‘z ma’nosini aniqlash',
        'Oddiy xatolar jurnalini yuritish'
      ],
      weeks: [
        { week: '1-hafta', title: 'Grammar mustahkamlash', text: "Punctuation va sentence boundary qoidalariga fokus qiling. Har mavzudan keyin 15–20 ta mashq bajaring.", hours: '7–9 soat/hafta' },
        { week: '2-hafta', title: 'Reading skills', text: "Qisqa SAT-style passage o‘qing. Har bir savol uchun javobni matndan dalil bilan asoslang.", hours: '7–9 soat/hafta' },
        { week: '3-hafta', title: 'Vocabulary in context', text: "So‘z yodlashni kontekst bilan qiling. Academic vocabulary va transition words ustida ishlang.", hours: '6–8 soat/hafta' },
        { week: '4-hafta', title: 'Mixed practice', text: "Reading va Writing aralash to‘plam yeching. Vaqtni o‘lchab, xatolar tahlilini yozing.", hours: '8–10 soat/hafta' }
      ],
      tip: "Reading savollarida javobni 'his' bilan emas, matndagi dalil bilan tanlang."
    };
  }

  if (score < 7.0) {
    return {
      level: 'Intermediate (O‘rta+)',
      target: 'SAT RW: 560–640 oralig‘iga chiqish',
      summary: "Sizning ingliz tilingiz yaxshi darajada. SAT uchun asosiy vazifa — test formatiga moslashish, tezlikni oshirish va nozik grammatik/xulosa savollarida aniqlikni ko‘tarish.",
      focus: [
        'SAT Writing question types (transitions, rhetoric, concision)',
        'Murakkabroq matnlarda inference va evidence savollari',
        'Vaqt boshqaruvi va savollarni strategik yechish',
        'Xato patternlarini aniqlash'
      ],
      weeks: [
        { week: '1-hafta', title: 'SAT Writing fokus', text: "Transitions, punctuation, concision va sentence structure bo‘yicha SAT qoidalarini amaliyot bilan birga o‘rganing.", hours: '8–10 soat/hafta' },
        { week: '2-hafta', title: 'Reading strategiyasi', text: "Main idea, evidence, inference savollarini yeching. Har bir noto‘g‘ri javob sababini yozing.", hours: '8–10 soat/hafta' },
        { week: '3-hafta', title: 'Timed practice', text: "Vaqt bilan bo‘lim ishlang. Qiyin savolga yopishib qolmaslik strategiyasini mashq qiling.", hours: '8–10 soat/hafta' },
        { week: '4-hafta', title: 'Tahlil va mustahkamlash', text: "2 ta mini section test o‘ting. Eng ko‘p xato chiqayotgan mavzularga qo‘shimcha drill qiling.", hours: '9–11 soat/hafta' }
      ],
      tip: "Writing savollarida qisqa va aniq javob ko‘pincha to‘g‘ri bo‘ladi — lekin grammatik qoidaga tayangan holda tanlang."
    };
  }

  if (score < 8.0) {
    return {
      level: 'Upper-Intermediate (Yuqori)',
      target: 'SAT RW: 650–720 oralig‘iga chiqish',
      summary: "Darajangiz kuchli. Endi farqni mayda detallar yaratadi: qiyin inference savollari, rhetoric, va vaqt bosimida barqaror aniqlik.",
      focus: [
        'Hard reading passages va murakkab savollar',
        'Rhetorical synthesis va expression of ideas',
        'Vaqtni tejash va tricky answer choicesni ajratish',
        'To‘liq section/test simulation'
      ],
      weeks: [
        { week: '1-hafta', title: 'Hard questions drill', text: "Inference, command of evidence va data-based reading savollariga fokus qiling.", hours: '8–10 soat/hafta' },
        { week: '2-hafta', title: 'Writing refinement', text: "Rhetorical synthesis, transitions, va tone/style savollarini chuqur mashq qiling.", hours: '7–9 soat/hafta' },
        { week: '3-hafta', title: 'Full RW sections', text: "Kamida 2 ta to‘liq RW bo‘limini vaqt bilan ishlang. Xatolarni kategoriya bo‘yicha tahlil qiling.", hours: '9–11 soat/hafta' },
        { week: '4-hafta', title: 'Polishing', text: "Eng zaif 2 ta mavzuni yopish uchun target practice qiling va qayta test o‘ting.", hours: '8–10 soat/hafta' }
      ],
      tip: "Xatolar jurnalida faqat noto‘g‘ri javobni emas, noto‘g‘ri fikrlash sababini ham yozing."
    };
  }

  return {
    level: 'Advanced (Kuchli)',
    target: 'SAT RW: 730+ natijaga tayyorlanish',
    summary: "IELTS darajangiz juda yaxshi. SATda yuqori natija olish uchun sizga asosan format, vaqt strategiyasi va qiyin savollarda barqarorlik kerak.",
    focus: [
      'Murakkab va chalg‘ituvchi variantlarni tez ajratish',
      'Rhetorical synthesis va high-difficulty writing savollari',
      'To‘liq timed practice va consistency',
      'Mayda xatolarni nolga tushirish'
    ],
    weeks: [
      { week: '1-hafta', title: 'Diagnostic + strategy', text: "1 ta to‘liq RW practice qiling. Faqat zaif nuqtalar bo‘yicha plan tuzing.", hours: '6–8 soat/hafta' },
      { week: '2-hafta', title: 'High-difficulty drills', text: "Eng qiyin reading/writing savollarni to‘plab ishlang. Har xatoni chuqur tahlil qiling.", hours: '7–9 soat/hafta' },
      { week: '3-hafta', title: 'Timed simulations', text: "To‘liq bo‘limlarni real vaqt bilan bajaring. Charchoq ostida ham aniqlikni saqlang.", hours: '8–10 soat/hafta' },
      { week: '4-hafta', title: 'Final polishing', text: "Oxirgi xatolarni yoping, pacing strategiyasini mustahkamlang va test oldi yengil takror qiling.", hours: '6–8 soat/hafta' }
    ],
    tip: "Yuqori darajada ham 'oson' savollarda shoshilib xato qilish xavfi bor. Har javobni qisqa dalil bilan tekshiring."
  };
}

function renderEnglishPlan(container, score, plan) {
  const scoreLabel = Number.isInteger(score) ? score.toFixed(1) : String(score);
  const focusItems = plan.focus.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  const weeks = plan.weeks.map((w) => `
    <div class="roadmap-item">
      <span class="roadmap-week">${escapeHtml(w.week)}</span>
      <h5>${escapeHtml(w.title)}</h5>
      <p>${escapeHtml(w.text)}</p>
      <span class="roadmap-hours">${escapeHtml(w.hours)}</span>
    </div>
  `).join('');

  container.innerHTML = `
    <div class="result-header">
      <div>
        <p class="eyebrow">Natijangiz</p>
        <h3>SAT English (R&W) roadmap</h3>
        <p>${escapeHtml(plan.summary)}</p>
      </div>
      <div class="score-badge">IELTS: <strong>${escapeHtml(scoreLabel)}</strong></div>
    </div>

    <div class="result-grid">
      <div class="result-block">
        <h4>Daraja</h4>
        <p style="color:#2a3d34; font-weight:600; margin-bottom:10px;">${escapeHtml(plan.level)}</p>
        <p style="color:#5f7268; font-size:0.9rem; line-height:1.7;"><strong>Maqsad:</strong> ${escapeHtml(plan.target)}</p>
      </div>
      <div class="result-block">
        <h4>Asosiy fokus</h4>
        <ul class="bullet-list">${focusItems}</ul>
      </div>
    </div>

    <div class="roadmap">
      <h4 class="roadmap-title">4 haftalik yo‘l xaritasi</h4>
      <div class="roadmap-grid">${weeks}</div>
    </div>

    <div class="result-note"><strong>Maslahat:</strong> ${escapeHtml(plan.tip)}</div>
  `;
}

/* -------------------- SAT Math Mock Test -------------------- */
const MATH_QUESTIONS = [
  {
    topic: 'Algebra',
    question: 'Agar 3x - 7 = 11 bo‘lsa, x ning qiymati nechaga teng?',
    options: ['4', '5', '6', '18'],
    answer: 2,
    explanation: '3x = 18, demak x = 6.'
  },
  {
    topic: 'Linear equations',
    question: '2(x + 3) = 16 tenglamani yeching. x = ?',
    options: ['5', '6', '8', '10'],
    answer: 0,
    explanation: 'x + 3 = 8, demak x = 5.'
  },
  {
    topic: 'Functions',
    question: 'f(x) = 2x^2 - 3x + 1 bo‘lsa, f(3) nimaga teng?',
    options: ['8', '10', '12', '16'],
    answer: 1,
    explanation: 'f(3)=2*9 - 9 + 1 = 10.'
  },
  {
    topic: 'Percent',
    question: 'Kitob narxi 80 000 so‘m edi. Narx 15% ga oshdi. Yangi narx qancha?',
    options: ['88 000', '90 000', '92 000', '95 000'],
    answer: 2,
    explanation: '15% of 80 000 = 12 000, yangi narx 92 000.'
  },
  {
    topic: 'Ratio',
    question: 'Sinfda qizlar va o‘g‘illar nisbati 3:5. Jami 32 o‘quvchi bo‘lsa, qizlar soni nechta?',
    options: ['9', '12', '15', '20'],
    answer: 1,
    explanation: 'Jami bo‘lak 8, bitta bo‘lak 4, qizlar 3*4 = 12.'
  },
  {
    topic: 'Systems',
    question: 'x + y = 10 va x - y = 2 bo‘lsa, x nechaga teng?',
    options: ['4', '5', '6', '8'],
    answer: 2,
    explanation: 'Tenglamalarni qo‘shsak 2x = 12, x = 6.'
  },
  {
    topic: 'Geometry',
    question: 'To‘g‘ri to‘rtburchakning uzunligi 12 cm, eni 5 cm. Uning perimetri nechaga teng?',
    options: ['17 cm', '30 cm', '34 cm', '60 cm'],
    answer: 2,
    explanation: 'Perimetr = 2*(12+5)=34 cm.'
  },
  {
    topic: 'Statistics',
    question: 'Quyidagi sonlarning o‘rtachasi (mean) nechaga teng: 6, 8, 10, 12, 14?',
    options: ['9', '10', '11', '12'],
    answer: 1,
    explanation: 'Yig‘indi 50, 50/5 = 10.'
  },
  {
    topic: 'Quadratic',
    question: 'x^2 - 5x + 6 = 0 tenglamaning ildizlari qaysi?',
    options: ['1 va 6', '2 va 3', '-2 va -3', '1 va 5'],
    answer: 1,
    explanation: '(x-2)(x-3)=0, ildizlar 2 va 3.'
  },
  {
    topic: 'Word problem',
    question: 'Avtomobil 60 km/soat tezlik bilan 2.5 soat yurdi. U qancha masofa bosib o‘tdi?',
    options: ['120 km', '140 km', '150 km', '160 km'],
    answer: 2,
    explanation: 'Masofa = tezlik * vaqt = 60 * 2.5 = 150 km.'
  }
];

let mathState = {
  index: 0,
  answers: Array(MATH_QUESTIONS.length).fill(null),
  finished: false
};

function initMathTest() {
  renderMathStart();
}

function getMathArea() {
  return document.getElementById('mathTestArea');
}

function renderMathStart() {
  const area = getMathArea();
  if (!area) return;
  mathState = { index: 0, answers: Array(MATH_QUESTIONS.length).fill(null), finished: false };
  updateMathProgress();

  area.innerHTML = `
    <div class="test-start">
      <p>Bu qisqa mock test SAT Math bo‘yicha asosiy ko‘nikmalaringizni tekshiradi: algebra, funksiyalar, foiz/nisbat, geometriya va ma'lumotlar tahlili. Natijadan so‘ng sizga mos 4 haftalik roadmap beriladi.</p>
      <div class="test-start-points">
        <div class="mini-point">
          <strong>10 ta savol</strong>
          <span>Asosiy SAT Math mavzulari</span>
        </div>
        <div class="mini-point">
          <strong>Bir vaqtda 1 ta</strong>
          <span>Diqqatni jamlab yechish uchun</span>
        </div>
        <div class="mini-point">
          <strong>Darhol tahlil</strong>
          <span>Ball + kuchli/zaif tomonlar</span>
        </div>
      </div>
      <button type="button" class="btn" id="startMathBtn">Testni boshlash</button>
    </div>
  `;

  const startBtn = document.getElementById('startMathBtn');
  if (startBtn) startBtn.addEventListener('click', () => {
    renderMathQuestion();
    updateMathProgress();
  });

  const badge = document.getElementById('testBadge');
  if (badge) { badge.textContent = 'Boshlanmagan'; badge.className = 'test-badge'; }

  const result = document.getElementById('mathResult');
  if (result) {
    result.innerHTML = `
      <div class="result-empty">
        <div class="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none"><path d="M9 7H15M9 12H15M9 17H12M7 3H17C18.1 3 19 3.9 19 5V19C19 20.1 18.1 21 17 21H7C5.9 21 5 20.1 5 19V5C5 3.9 5.9 3 7 3Z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </div>
        <div>
          <h3>Math natijasi shu yerda chiqadi</h3>
          <p>Mock testni yakunlang — ball, tahlil va shaxsiy roadmap ko‘rsatiladi.</p>
        </div>
      </div>`;
  }
}

function renderMathQuestion() {
  const area = getMathArea();
  if (!area) return;
  const total = MATH_QUESTIONS.length;
  const q = MATH_QUESTIONS[mathState.index];
  const selected = mathState.answers[mathState.index];

  const optionsHtml = q.options.map((opt, i) => {
    const checked = selected === i ? 'checked' : '';
    const selClass = selected === i ? 'selected' : '';
    const letter = String.fromCharCode(65 + i);
    return `
      <label class="option-label ${selClass}" data-option="${i}">
        <input type="radio" name="mathOption" value="${i}" ${checked} />
        <span class="option-radio" aria-hidden="true"></span>
        <span class="option-text"><strong>${letter}.</strong> ${escapeHtml(opt)}</span>
      </label>
    `;
  }).join('');

  const isLast = mathState.index === total - 1;

  area.innerHTML = `
    <div class="question-block">
      <div class="question-meta">
        <span class="q-tag">${escapeHtml(q.topic)}</span>
        <span class="q-count">Savol ${mathState.index + 1} / ${total}</span>
      </div>
      <p class="question-text">${escapeHtml(q.question)}</p>
      <div class="options" id="optionsWrap">${optionsHtml}</div>
      <div class="question-actions">
        <p class="question-hint" id="questionHint">Javobni tanlang va davom eting.</p>
        <button type="button" class="btn" id="nextMathBtn">${isLast ? 'Yakunlash' : 'Keyingi savol'}</button>
      </div>
    </div>
  `;

  const badge = document.getElementById('testBadge');
  if (badge) { badge.textContent = 'Jarayonda'; badge.className = 'test-badge active'; }

  area.querySelectorAll('[data-option]').forEach((label) => {
    label.addEventListener('click', () => {
      const val = Number(label.getAttribute('data-option'));
      mathState.answers[mathState.index] = val;
      area.querySelectorAll('.option-label').forEach((l) => l.classList.remove('selected'));
      label.classList.add('selected');
      const radio = label.querySelector('input');
      if (radio) radio.checked = true;
      const hint = document.getElementById('questionHint');
      if (hint) { hint.textContent = 'Javob tanlandi.'; hint.classList.remove('warn'); }
    });
  });

  const nextBtn = document.getElementById('nextMathBtn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (mathState.answers[mathState.index] === null) {
        const hint = document.getElementById('questionHint');
        if (hint) { hint.textContent = 'Iltimos, avval javob variantini tanlang.'; hint.classList.add('warn'); }
        return;
      }
      if (mathState.index < total - 1) {
        mathState.index += 1;
        renderMathQuestion();
        updateMathProgress();
      } else {
        finishMathTest();
      }
    });
  }
}


function updateMathProgress() {
  const total = MATH_QUESTIONS.length;
  let shown = 0;
  if (mathState.finished) {
    shown = total;
  } else {
    const inQuestion = !!document.getElementById('optionsWrap');
    shown = inQuestion ? mathState.index : 0;
  }
  const pct = Math.round((shown / total) * 100);
  const bar = document.getElementById('mathProgressBar');
  const text = document.getElementById('progressText');
  const percent = document.getElementById('progressPercent');
  if (bar) bar.style.width = pct + '%';
  if (text) text.textContent = `Savol ${shown} / ${total}`;
  if (percent) percent.textContent = pct + '%';
}

function finishMathTest() {
  mathState.finished = true;
  updateMathProgress();

  const total = MATH_QUESTIONS.length;
  let correct = 0;
  const details = MATH_QUESTIONS.map((q, i) => {
    const user = mathState.answers[i];
    const isCorrect = user === q.answer;
    if (isCorrect) correct++;
    return { ...q, user, isCorrect };
  });

  const percent = Math.round((correct / total) * 100);
  const plan = getMathPlan(correct, total, percent);

  const area = getMathArea();
  if (area) {
    area.innerHTML = `
      <div class="test-start">
        <p><strong>Test yakunlandi!</strong> Siz ${total} ta savoldan <strong>${correct} tasiga</strong> to‘g‘ri javob berdingiz. Quyida batafsil tahlil va shaxsiy roadmap keltirilgan.</p>
        <div class="test-start-points">
          <div class="mini-point">
            <strong>${correct} / ${total}</strong>
            <span>To‘g‘ri javoblar</span>
          </div>
          <div class="mini-point">
            <strong>${percent}%</strong>
            <span>Umumiy natija</span>
          </div>
          <div class="mini-point">
            <strong>${escapeHtml(plan.levelShort)}</strong>
            <span>Daraja</span>
          </div>
        </div>
        <div style="display:flex; gap:12px; flex-wrap:wrap;">
          <button type="button" class="btn" id="retryMathBtn">Qayta topshirish</button>
          <a class="btn btn-outline" href="#mathResult" id="seeMathResultLink">Natijani ko‘rish</a>
        </div>
      </div>
    `;
    const retry = document.getElementById('retryMathBtn');
    if (retry) retry.addEventListener('click', () => {
      renderMathStart();
      const mathSection = document.getElementById('math');
      scrollToEl(mathSection);
    });
    const see = document.getElementById('seeMathResultLink');
    if (see) see.addEventListener('click', (e) => {
      e.preventDefault();
      scrollToEl(document.getElementById('mathResult'));
    });
  }

  const badge = document.getElementById('testBadge');
  if (badge) { badge.textContent = 'Yakunlandi'; badge.className = 'test-badge done'; }

  renderMathResult(correct, total, percent, plan, details);
  const result = document.getElementById('mathResult');
  scrollToEl(result);
}

function getMathPlan(correct, total, percent) {
  // Determine weak topics
  // (weak topics computed in render; plan based on percent)
  if (percent <= 30) {
    return {
      levelShort: 'Boshlang‘ich',
      level: 'Foundation (Boshlang‘ich)',
      levelClass: 'level-foundation',
      target: 'SAT Math: 400–480 oralig‘iga chiqish',
      summary: "Matematik bazani mustahkamlash kerak. Asosiy algebra va arifmetika ko‘nikmalarini qayta qurish sizga eng katta foyda beradi.",
      focus: [
        'Arifmetika va sonlar bilan ishonchli ishlash',
        'Linear tenglamalar va asosiy algebra',
        'Foiz, nisbat va proporsiya masalalari',
        'Asosiy geometriya formulalari (perimetr, yuza)'
      ],
      weeks: [
        { week: '1-hafta', title: 'Algebra asoslari', text: "Linear tenglamalar, ifodalarni soddalashtirish va asosiy amallarni har kuni mashq qiling.", hours: '6–8 soat/hafta' },
        { week: '2-hafta', title: 'Foiz va nisbat', text: "Percent, ratio, proportion mavzularini real masalalar bilan mustahkamlang.", hours: '6–8 soat/hafta' },
        { week: '3-hafta', title: 'Geometriya va funksiyalar', text: "Perimetr/yuza, koordinata tekisligi va f(x) kabi asosiy funksiyalarni o‘rganing.", hours: '7–8 soat/hafta' },
        { week: '4-hafta', title: 'Aralash practice', text: "Oson va o‘rta SAT savollaridan to‘plam yeching, xatolarni tahlil qiling.", hours: '7–9 soat/hafta' }
      ],
      tip: "Formulalarni yodlashdan oldin, har bir masalaning 'nima so‘rayotganini' tushunishga odatlaning."
    };
  }
  if (percent <= 50) {
    return {
      levelShort: 'O‘sib boruvchi',
      level: 'Developing (O‘sib boruvchi)',
      levelClass: 'level-developing',
      target: 'SAT Math: 500–560 oralig‘iga chiqish',
      summary: "Ba'zi asoslar bor, lekin mavzular bo‘yicha barqarorlik yetishmaydi. Ko‘proq amaliyot va xatolar tahlili orqali tez o‘sish mumkin.",
      focus: [
        'Linear equations va systems of equations',
        'Functions va grafik asoslari',
        'Word problemsni tenglamaga aylantirish',
        'Statistika asoslari (mean, median) va geometriya'
      ],
      weeks: [
        { week: '1-hafta', title: 'Tenglamalar va tizimlar', text: "1 va 2 o‘zgaruvchili tenglamalar, sistemalarni tez va xatosiz yechish.", hours: '7–9 soat/hafta' },
        { week: '2-hafta', title: 'Funksiyalar va grafiklar', text: "f(x) qiymatini topish, slope/intercept va oddiy grafik masalalarini ishlang.", hours: '7–9 soat/hafta' },
        { week: '3-hafta', title: 'Word problems', text: "Matnli masalalarni model qilish (foiz, tezlik, nisbat) bo‘yicha drill qiling.", hours: '7–9 soat/hafta' },
        { week: '4-hafta', title: 'Mixed review + mini test', text: "Aralash 20–25 savol yeching. Xato chiqqan mavzularni qayta ko‘rib chiqing.", hours: '8–10 soat/hafta' }
      ],
      tip: "Har bir xato uchun: 'qaysi qadamda adashdim?' deb yozing. Shu usul tezlikdan ko‘ra foydaliroq."
    };
  }
  if (percent <= 70) {
    return {
      levelShort: 'Yaxshi',
      level: 'Good (Yaxshi baza)',
      levelClass: 'level-good',
      target: 'SAT Math: 580–650 oralig‘iga chiqish',
      summary: "Yaxshi baza mavjud. Endi o‘rta-qiyin masalalarda aniqlikni oshirish va vaqtni boshqarish kerak.",
      focus: [
        'Quadratic equations va ifodalar bilan ishlash',
        'Murakkab word problems va funksiyalar',
        'Data analysis (grafik, jadval, trend)',
        'Vaqt bilan yechish strategiyasi'
      ],
      weeks: [
        { week: '1-hafta', title: 'Quadratics & expressions', text: "Faktorlash, kvadrat tenglamalar va algebraik manipulyatsiyani mustahkamlang.", hours: '7–9 soat/hafta' },
        { week: '2-hafta', title: 'Data & word problems', text: "Grafik/jadval o‘qish, ko‘p bosqichli matnli masalalarni mashq qiling.", hours: '7–9 soat/hafta' },
        { week: '3-hafta', title: 'Timing practice', text: "Savollarni vaqt bilan yeching. Qiyin savolni belgilab o‘tish strategiyasini qo‘llang.", hours: '8–10 soat/hafta' },
        { week: '4-hafta', title: 'Mock + tahlil', text: "To‘liq Math section yoki 2 ta mini mock qiling va xatolarni kategoriya bo‘yicha tahlil qiling.", hours: '8–10 soat/hafta' }
      ],
      tip: "Oson savollarda 100% aniqlikka intiling. Ball ko‘pincha mayda xatolar tufayli yo‘qoladi."
    };
  }
  return {
    levelShort: 'Kuchli',
    level: 'Strong (Kuchli)',
    levelClass: 'level-strong',
    target: 'SAT Math: 670+ natijaga tayyorlanish',
    summary: "Natijangiz yaxshi. Yuqori ball uchun murakkab masalalar, tezlik va ehtiyotkorlikni birlashtirish kerak.",
    focus: [
      'Advanced algebra va tricky questions',
      'Ko‘p bosqichli word problems',
      'Tezlik + aniqlik balansi',
      'To‘liq timed mock testlar'
    ],
    weeks: [
      { week: '1-hafta', title: 'Advanced drills', text: "Qiyin algebra, functions va nonlinear masalalardan target practice qiling.", hours: '6–8 soat/hafta' },
      { week: '2-hafta', title: 'Weak spots', text: "Xato qilgan mavzularni aniqlab, shu mavzularga fokuslangan mashq to‘plamini bajaring.", hours: '7–9 soat/hafta' },
      { week: '3-hafta', title: 'Full timed practice', text: "Kamida 1–2 ta to‘liq Math section vaqt bilan ishlang. Stress ostida aniqlikni tekshiring.", hours: '8–10 soat/hafta' },
      { week: '4-hafta', title: 'Polishing', text: "Mayda xatolarni yo‘qotish, formulalarni tez qo‘llash va yakuniy qayta ko‘rib chiqish.", hours: '6–8 soat/hafta' }
      ],
    tip: "Oxirgi 5 daqiqani tekshiruvga qoldiring. Ko‘p yuqori ballar aynan shunda saqlanib qoladi."
  };
}

function renderMathResult(correct, total, percent, plan, details) {
  const container = document.getElementById('mathResult');
  if (!container) return;

  // collect weak topics
  const wrong = details.filter((d) => !d.isCorrect);
  const weakTopics = [...new Set(wrong.map((d) => d.topic))];
  const weakList = weakTopics.length
    ? weakTopics.map((t) => `<li>${escapeHtml(t)}</li>`).join('')
    : '<li>Hammasi yaxshi! Asosiy mavzular bo‘yicha barqaror natija.</li>';

  const focusList = plan.focus.map((f) => `<li>${escapeHtml(f)}</li>`).join('');
  const weeks = plan.weeks.map((w) => `
    <div class="roadmap-item">
      <span class="roadmap-week">${escapeHtml(w.week)}</span>
      <h5>${escapeHtml(w.title)}</h5>
      <p>${escapeHtml(w.text)}</p>
      <span class="roadmap-hours">${escapeHtml(w.hours)}</span>
    </div>
  `).join('');

  const review = details.map((d, idx) => {
    const letter = d.user !== null ? String.fromCharCode(65 + d.user) : '-';
    const correctLetter = String.fromCharCode(65 + d.answer);
    const userText = d.user !== null ? d.options[d.user] : 'Javob tanlanmagan';
    const correctText = d.options[d.answer];
    return `
      <div class="review-item ${d.isCorrect ? 'correct' : 'wrong'}">
        <div class="review-icon">${d.isCorrect ? '✓' : '✕'}</div>
        <div>
          <div class="q">${idx + 1}. ${escapeHtml(d.question)}</div>
          <div class="a">${d.isCorrect
            ? `To‘g‘ri: ${correctLetter}. ${escapeHtml(correctText)}`
            : `Sizning javob: ${letter}. ${escapeHtml(userText)} • To‘g‘ri javob: ${correctLetter}. ${escapeHtml(correctText)}`
          }</div>
        </div>
      </div>
    `;
  }).join('');

  container.innerHTML = `
    <div class="result-header">
      <div>
        <p class="eyebrow">Natijangiz</p>
        <h3>SAT Math roadmap</h3>
        <p>${escapeHtml(plan.summary)}</p>
      </div>
      <div class="score-badge">Ball: <strong>${correct}/${total}</strong></div>
    </div>

    <div class="score-summary">
      <div class="score-ring" style="--pct:${percent};">
        <div class="score-ring-inner">
          <strong>${percent}%</strong>
          <span>natija</span>
        </div>
      </div>
      <div class="score-summary-copy">
        <h4>${escapeHtml(plan.level)}</h4>
        <p><strong>Maqsad:</strong> ${escapeHtml(plan.target)}</p>
        <span class="level-pill ${plan.levelClass}">${escapeHtml(plan.levelShort)} daraja</span>
      </div>
    </div>

    <div class="result-grid">
      <div class="result-block">
        <h4>Sizga tavsiya etilgan fokus</h4>
        <ul class="bullet-list">${focusList}</ul>
      </div>
      <div class="result-block">
        <h4>Qayta ishlash kerak bo‘lgan mavzular</h4>
        <ul class="bullet-list">${weakList}</ul>
      </div>
    </div>

    <div class="roadmap">
      <h4 class="roadmap-title">4 haftalik Math roadmap</h4>
      <div class="roadmap-grid">${weeks}</div>
    </div>

    <div class="result-note"><strong>Maslahat:</strong> ${escapeHtml(plan.tip)}</div>

    <details style="margin-top:20px;">
      <summary style="cursor:pointer; font-weight:600; color:#2a5f45; padding:8px 0;">Savollar bo‘yicha tahlilni ko‘rish</summary>
      <div class="review-list">${review}</div>
    </details>
  `;
}
