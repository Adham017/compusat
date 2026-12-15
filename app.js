(function () {
  "use strict";

  const viewMeta = {
    dashboard: ["Bugungi fokus", "Dashboard"],
    roadmap: ["8 haftalik safar", "Roadmap"],
    math: ["Bluebook uslubida", "Math test"],
    skills: ["IELTS → SAT", "Ko‘nikmalar"],
    mistakes: ["Xatolardan o‘rganish", "Xatolar daftari"],
    quiz: ["5 daqiqalik mashq", "Kunlik quiz"],
    vocabulary: ["So‘z boyligi", "Lug‘at"],
    progress: ["Oxirgi 30 kun", "Progress"],
    profile: ["Hisob va sozlamalar", "Profil"],
  };

  const mathQuestions = [
    {
      domain: "Algebra",
      key: "algebra",
      text: "3x − 7 = 20 bo‘lsa, x ning qiymati nechaga teng?",
      support: "Tenglamani yeching va eng mos javobni tanlang.",
      options: ["7", "8", "9", "11"],
      answer: 2,
    },
    {
      domain: "Advanced Math",
      key: "advanced",
      text: "f(x) = x² − 4x + 3. f(5) ning qiymati nechaga teng?",
      support: "x o‘rniga 5 ni qo‘yib, ifodani soddalashtiring.",
      options: ["3", "8", "12", "18"],
      answer: 1,
    },
    {
      domain: "Geometry",
      key: "geometry",
      text: "Radiusi 6 bo‘lgan aylananing yuzi qaysi ifoda bilan beriladi?",
      support: "Aylana yuzi formulasidan foydalaning.",
      options: ["6π", "12π", "24π", "36π"],
      answer: 3,
    },
    {
      domain: "Algebra",
      key: "algebra",
      text: "2(x + 4) = 3x − 1 tenglamada x nechaga teng?",
      support: "Qavsni oching, so‘ng x li hadlarni bir tomonga o‘tkazing.",
      options: ["7", "8", "9", "10"],
      answer: 2,
    },
    {
      domain: "Advanced Math",
      key: "advanced",
      text: "x² − 5x + 6 = 0 tenglamaning ildizlari qaysi?",
      support: "Kvadrat ifodani ikkita ko‘paytuvchiga ajrating.",
      options: ["1 va 6", "2 va 3", "−2 va −3", "1 va 5"],
      answer: 1,
    },
  ];

  const mathState = {
    index: 0,
    answers: Array(mathQuestions.length).fill(null),
    eliminated: mathQuestions.map(() => new Set()),
    review: new Set(),
    eliminationMode: false,
    seconds: 720,
    timer: null,
  };

  let currentUser = null;
  let currentView = "dashboard";
  let toastTimer = null;
  let pointerFrame = 0;
  let lastPointer = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  document.addEventListener("DOMContentLoaded", init);

  function init() {
    detectCapabilities();
    initTheme();
    initPointerEffects();
    initAuth();
    initNavigation();
    initCommandPalette();
    initDialogs();
    initDashboard();
    initRoadmap();
    initMath();
    initSkills();
    initStudyTools();
    initDataControls();
    restoreStudyData();
    updateDate();

    currentUser = window.CompuAuth.currentUser();
    if (currentUser) enterApp(currentUser, false);
  }

  function detectCapabilities() {
    const backdrop = CSS.supports("backdrop-filter", "blur(1px)") ||
      CSS.supports("-webkit-backdrop-filter", "blur(1px)");
    if (!backdrop) document.documentElement.classList.add("no-backdrop");

    const filterSupport = CSS.supports("backdrop-filter", 'url("#liquid-edge") blur(1px)');
    if (filterSupport) {
      $$(".liquid-filter").forEach((element) => element.classList.add("is-supported"));
    }

    const replacement = $(".boy-replacement img");
    if (replacement) {
      replacement.addEventListener("load", () => {
        if (replacement.naturalWidth > 0) $("#boy-wrap").classList.add("has-replacement");
      });
    }
  }

  function initTheme() {
    const saved = localStorage.getItem("compusat_theme");
    if (saved === "light" || saved === "dark") {
      document.documentElement.dataset.theme = saved;
    }
    $$(".theme-toggle").forEach((button) => {
      button.addEventListener("click", () => {
        const darkBySystem = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const current = document.documentElement.dataset.theme || (darkBySystem ? "dark" : "light");
        const next = current === "dark" ? "light" : "dark";
        document.documentElement.dataset.theme = next;
        localStorage.setItem("compusat_theme", next);
        showToast(next === "dark" ? "Tungi mavzu yoqildi" : "Yorug‘ mavzu yoqildi");
      });
    });
  }

  function initPointerEffects() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    document.addEventListener("pointermove", (event) => {
      lastPointer = { x: event.clientX, y: event.clientY };
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        const xPercent = `${Math.round((lastPointer.x / window.innerWidth) * 100)}%`;
        const yPercent = `${Math.round((lastPointer.y / window.innerHeight) * 100)}%`;
        document.documentElement.style.setProperty("--mx", xPercent);
        document.documentElement.style.setProperty("--my", yPercent);

        if (!reducedMotion.matches) {
          const offsetX = (lastPointer.x / window.innerWidth - 0.5) * 20;
          const offsetY = (lastPointer.y / window.innerHeight - 0.5) * 20;
          $$(".blob").forEach((blob, index) => {
            const direction = index % 2 === 0 ? 1 : -1;
            blob.style.translate = `${offsetX * direction}px ${offsetY * direction}px`;
          });
          updateBoyGaze(lastPointer.x, lastPointer.y);
        }
      });
    }, { passive: true });

    document.addEventListener("visibilitychange", () => {
      $$(".blob").forEach((blob) => {
        blob.style.animationPlayState = document.hidden ? "paused" : "running";
      });
    });

    if (
      !reducedMotion.matches &&
      "DeviceOrientationEvent" in window &&
      typeof window.DeviceOrientationEvent.requestPermission !== "function"
    ) {
      window.addEventListener("deviceorientation", (event) => {
        const x = Math.max(-18, Math.min(18, Number(event.gamma) || 0));
        const y = Math.max(-18, Math.min(18, Number(event.beta) || 0));
        $$(".blob").forEach((blob, index) => {
          const direction = index % 2 === 0 ? 1 : -1;
          blob.style.translate = `${x * direction}px ${y * direction}px`;
        });
      }, { passive: true });
    }

    $$(".tilt").forEach((card) => {
      card.addEventListener("pointermove", (event) => {
        if (reducedMotion.matches || window.innerWidth < 821) return;
        const bounds = card.getBoundingClientRect();
        const rotateY = ((event.clientX - bounds.left) / bounds.width - 0.5) * 12;
        const rotateX = -((event.clientY - bounds.top) / bounds.height - 0.5) * 12;
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });
      card.addEventListener("pointerleave", () => {
        card.style.transform = "";
      });
    });
  }

  function updateBoyGaze(pointerX, pointerY) {
    const boyWrap = $("#boy-wrap");
    const auth = $("#auth-screen");
    if (!boyWrap || auth.hidden || boyWrap.classList.contains("password-focus")) return;
    const head = $(".boy-head", boyWrap);
    const eyes = $(".boy-eyes", boyWrap);
    const bounds = boyWrap.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (pointerX - (bounds.left + bounds.width / 2)) / window.innerWidth));
    const y = Math.max(-1, Math.min(1, (pointerY - (bounds.top + bounds.height / 3)) / window.innerHeight));
    head.style.transform = `rotate(${x * 4}deg) translate(${x * 3}px, ${y * 3}px)`;
    eyes.style.transform = `translate(${x * 4}px, ${y * 2}px)`;
  }

  function initAuth() {
    const card = $("#auth-card");
    const form = $("#auth-form");
    const boy = $("#boy-wrap");
    let mode = "login";

    $$("[data-auth-tab]").forEach((tab) => {
      tab.addEventListener("click", () => {
        mode = tab.dataset.authTab;
        const signup = mode === "signup";
        card.classList.toggle("signup", signup);
        $$("[data-auth-tab]").forEach((item) => {
          item.setAttribute("aria-selected", String(item === tab));
        });
        $$(".signup-only").forEach((item) => {
          item.hidden = !signup;
        });
        $("#auth-form-title").textContent = signup
          ? "Shaxsiy profilingizni yarating"
          : "Davom etish uchun kiring";
        $("#auth-form-copy").textContent = signup
          ? "Rejangiz shu qurilmada xavfsiz saqlanadi."
          : "Rejangiz va natijalaringiz shu qurilmada kutmoqda.";
        $(".auth-submit").textContent = signup ? "Profil yaratish" : "Kirish";
        $("#auth-password").autocomplete = signup ? "new-password" : "current-password";
        clearAuthErrors();
      });
    });

    $$(".password-toggle").forEach((button) => {
      button.addEventListener("click", () => {
        const input = $("input", button.parentElement);
        const showing = input.type === "text";
        input.type = showing ? "password" : "text";
        button.setAttribute("aria-label", showing ? "Parolni ko‘rsatish" : "Parolni yashirish");
        $("use", button).setAttribute("href", showing ? "#i-eye" : "#i-eye-off");
      });
    });

    $$("#auth-password, #auth-confirm").forEach((input) => {
      input.addEventListener("focus", () => {
        const head = $(".boy-head", boy);
        const eyes = $(".boy-eyes", boy);
        head.style.transform = "";
        eyes.style.transform = "";
        boy.classList.add("password-focus");
      });
      input.addEventListener("blur", () => boy.classList.remove("password-focus"));
    });

    $("#auth-password").addEventListener("input", (event) => {
      const value = event.target.value;
      let strength = 0;
      if (value.length >= 8) strength += 1;
      if (/[A-Z]/.test(value) && /[a-z]/.test(value)) strength += 1;
      if (/\d/.test(value)) strength += 1;
      if (/[^A-Za-z0-9]/.test(value) && value.length >= 12) strength += 1;
      $(".strength").dataset.strength = String(strength);
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      clearAuthErrors();
      const values = {
        name: $("#auth-name").value.trim(),
        email: $("#auth-email").value.trim(),
        password: $("#auth-password").value,
        confirm: $("#auth-confirm").value,
      };
      if (!validateAuth(values, mode)) return;

      const submit = $(".auth-submit");
      submit.disabled = true;
      submit.textContent = mode === "signup" ? "Profil yaratilmoqda…" : "Tekshirilmoqda…";
      try {
        const profile = mode === "signup"
          ? await window.CompuAuth.signUp(values)
          : await window.CompuAuth.logIn(values);
        boy.classList.remove("password-focus", "wrong");
        boy.classList.add("success");
        $("#auth-status").textContent = "Muvaffaqiyatli. Rejangiz ochilmoqda…";
        window.setTimeout(() => enterApp(profile, true), 650);
      } catch (error) {
        boy.classList.remove("wrong");
        void boy.offsetWidth;
        boy.classList.add("wrong");
        $("#auth-status").textContent = error instanceof Error ? error.message : "Kirishda xato yuz berdi.";
      } finally {
        submit.disabled = false;
        submit.textContent = mode === "signup" ? "Profil yaratish" : "Kirish";
      }
    });

    $("#guest-button").addEventListener("click", () => {
      const profile = window.CompuAuth.continueAsGuest();
      boy.classList.add("success");
      window.setTimeout(() => enterApp(profile, true), 450);
    });
  }

  function validateAuth(values, mode) {
    let valid = true;
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (mode === "signup" && values.name.length < 2) {
      setFieldError("name-error", "Ism kamida 2 ta belgidan iborat bo‘lsin.");
      valid = false;
    }
    if (!emailPattern.test(values.email) || values.email.length > 120) {
      setFieldError("email-error", "To‘g‘ri email manzilini kiriting.");
      valid = false;
    }
    if (values.password.length < 8 || values.password.length > 128) {
      setFieldError("password-error", "Parol 8–128 ta belgidan iborat bo‘lsin.");
      valid = false;
    }
    if (mode === "signup" && values.password !== values.confirm) {
      setFieldError("confirm-error", "Parollar bir xil emas.");
      valid = false;
    }
    return valid;
  }

  function setFieldError(id, message) {
    const element = document.getElementById(id);
    if (element) element.textContent = message;
  }

  function clearAuthErrors() {
    $$(".field-error, #auth-status", $("#auth-card")).forEach((element) => {
      element.textContent = "";
    });
  }

  function enterApp(profile, animated) {
    currentUser = profile;
    const auth = $("#auth-screen");
    const app = $("#app-shell");
    const swap = () => {
      auth.hidden = true;
      app.hidden = false;
      setProfile(profile);
      animateCounters();
      updateDockIndicator();
      $("#main-content").focus({ preventScroll: true });
    };
    if (animated && document.startViewTransition) {
      document.startViewTransition(swap);
    } else {
      swap();
    }
  }

  function setProfile(profile) {
    const name = safeStoredString(profile.name, 60) || "Mehmon";
    const email = safeStoredString(profile.email, 120);
    const initial = (name.charAt(0) || "M").toUpperCase();
    $("#greeting-name").textContent = `Salom, ${name}`;
    $("#profile-name").textContent = name;
    $("#profile-email").textContent = email || "Mahalliy mehmon profili";
    $("#avatar-initial").textContent = initial;
    $("#profile-initial").textContent = initial;
  }

  function safeStoredString(value, limit) {
    return typeof value === "string" ? value.slice(0, limit) : "";
  }

  function initNavigation() {
    $$("[data-view]").forEach((control) => {
      control.addEventListener("click", () => navigate(control.dataset.view));
    });
    $$("[data-view-link]").forEach((control) => {
      control.addEventListener("click", (event) => {
        event.preventDefault();
        navigate(control.dataset.viewLink);
      });
    });
    window.addEventListener("resize", updateDockIndicator);
    document.addEventListener("keydown", (event) => {
      if (event.altKey && /^[1-9]$/.test(event.key)) {
        const view = Object.keys(viewMeta)[Number(event.key) - 1];
        if (view) navigate(view);
      }
    });
  }

  function navigate(view) {
    if (!viewMeta[view] || view === currentView) {
      closeOpenDialogs();
      return;
    }
    const change = () => {
      currentView = view;
      $$("[data-view-panel]").forEach((panel) => {
        panel.classList.toggle("active", panel.dataset.viewPanel === view);
      });
      $$(".dock-item, .mobile-tabs button").forEach((item) => {
        const active = item.dataset.view === view;
        item.classList.toggle("active", active);
        if (item.classList.contains("dock-item")) {
          active ? item.setAttribute("aria-current", "page") : item.removeAttribute("aria-current");
        }
      });
      $("#view-kicker").textContent = viewMeta[view][0];
      $("#view-title").textContent = viewMeta[view][1];
      closeOpenDialogs();
      updateDockIndicator();
      $("#main-content").focus({ preventScroll: true });
    };
    if (document.startViewTransition) {
      document.startViewTransition(change);
    } else {
      change();
    }
  }

  function updateDockIndicator() {
    const active = $(".dock-item.active");
    const indicator = $(".dock-indicator");
    const nav = $(".dock nav");
    if (!active || !indicator || !nav) return;
    const navBounds = nav.getBoundingClientRect();
    const activeBounds = active.getBoundingClientRect();
    indicator.style.transform = `translateY(${activeBounds.top - navBounds.top}px)`;
  }

  function initCommandPalette() {
    const dialog = $("#command-palette");
    const input = $("#command-input");
    const list = $(".command-list", dialog);
    const render = (query = "") => {
      list.replaceChildren();
      Object.entries(viewMeta)
        .filter(([, labels]) => labels.join(" ").toLowerCase().includes(query.toLowerCase()))
        .forEach(([view, labels], index) => {
          const button = document.createElement("button");
          button.type = "button";
          button.setAttribute("role", "option");
          button.setAttribute("aria-selected", String(index === 0));
          const name = document.createElement("span");
          const shortcut = document.createElement("kbd");
          name.textContent = labels[1];
          shortcut.textContent = `⌥${Object.keys(viewMeta).indexOf(view) + 1}`;
          button.append(name, shortcut);
          button.addEventListener("click", () => navigate(view));
          list.append(button);
        });
    };

    function open() {
      render();
      dialog.showModal();
      input.value = "";
      input.focus();
    }

    $(".command-trigger").addEventListener("click", open);
    document.addEventListener("keydown", (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        dialog.open ? dialog.close() : open();
      }
    });
    input.addEventListener("input", () => render(input.value.slice(0, 80)));
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        const selected = $('[aria-selected="true"]', list);
        if (selected) selected.click();
      }
    });
  }

  function initDialogs() {
    $("#more-button").addEventListener("click", () => $("#more-sheet").showModal());
    $$(".dialog-close").forEach((button) => {
      button.addEventListener("click", () => button.closest("dialog").close());
    });
    $$("dialog").forEach((dialog) => {
      dialog.addEventListener("click", (event) => {
        if (event.target === dialog) dialog.close();
      });
    });
  }

  function closeOpenDialogs() {
    $$("dialog[open]").forEach((dialog) => dialog.close());
  }

  function initDashboard() {
    $$(".task input", $(".tile-tasks")).forEach((input) => {
      input.addEventListener("change", () => {
        const tasks = $$(".tile-tasks .task input");
        const done = tasks.filter((item) => item.checked).length;
        $("#task-ratio").textContent = `${done} / ${tasks.length}`;
        saveStudyData();
        if (done === tasks.length) {
          showToast("Bugungi barcha vazifalar bajarildi");
          burstConfetti();
        }
      });
    });
  }

  function animateCounters() {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    $$("[data-count]").forEach((element) => {
      const target = Number(element.dataset.count);
      if (reduce) {
        element.textContent = String(target);
        return;
      }
      const start = performance.now();
      const duration = 900;
      const step = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - (1 - progress) ** 3;
        element.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  function updateDate() {
    $("#today-label").textContent = new Intl.DateTimeFormat("uz-UZ", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date());
  }

  function initRoadmap() {
    $$(".map-node").forEach((node) => {
      const open = () => {
        const week = Number(node.dataset.week);
        $("#week-label").textContent = `${week}-hafta`;
        $("#week-title").textContent = week <= 2
          ? "Asoslarni mustahkamlash"
          : week === 3
            ? "Grammar & Algebra"
            : "Aralash practice";
        $("#week-goal").textContent = week <= 3
          ? "Maqsad: asosiy qoidalarni aralash savollarda ishonchli qo‘llash."
          : "Maqsad: vaqt bilan ishlash va xato patternlarini kamaytirish.";
        $("#week-sheet").showModal();
      };
      node.addEventListener("click", open);
      node.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          open();
        }
      });
    });

    $$(".week-tasks input").forEach((input) => {
      input.addEventListener("change", () => {
        const all = $$(".week-tasks input");
        if (all.every((item) => item.checked)) {
          showToast("Hafta yakunlandi — ajoyib!");
          burstConfetti();
        }
      });
    });
  }

  function burstConfetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const canvas = $("#confetti");
    const context = canvas.getContext("2d");
    const scale = window.devicePixelRatio || 1;
    canvas.width = window.innerWidth * scale;
    canvas.height = window.innerHeight * scale;
    context.scale(scale, scale);
    const styles = getComputedStyle(document.documentElement);
    const colors = [
      styles.getPropertyValue("--color-primary").trim(),
      styles.getPropertyValue("--color-accent").trim(),
      styles.getPropertyValue("--color-white").trim(),
    ];
    const pieces = Array.from({ length: 42 }, () => ({
      x: window.innerWidth / 2,
      y: window.innerHeight * 0.35,
      vx: (Math.random() - 0.5) * 12,
      vy: Math.random() * -10 - 4,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI,
    }));
    let frame = 0;
    const draw = () => {
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);
      pieces.forEach((piece) => {
        piece.vy += 0.35;
        piece.x += piece.vx;
        piece.y += piece.vy;
        piece.rotation += 0.12;
        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.rotation);
        context.fillStyle = piece.color;
        context.fillRect(-piece.size / 2, -piece.size / 2, piece.size, piece.size * 0.65);
        context.restore();
      });
      frame += 1;
      if (frame < 85) requestAnimationFrame(draw);
      else context.clearRect(0, 0, window.innerWidth, window.innerHeight);
    };
    requestAnimationFrame(draw);
  }

  function initMath() {
    renderMathQuestion();
    startMathTimer();
    $("#timer-toggle").addEventListener("click", (event) => {
      event.currentTarget.classList.toggle("hidden-time");
    });
    $("#eliminate-toggle").addEventListener("click", () => {
      mathState.eliminationMode = !mathState.eliminationMode;
      $("#answer-list").classList.toggle("elimination-mode", mathState.eliminationMode);
      $("#eliminate-toggle").textContent = mathState.eliminationMode
        ? "O‘chirishni tugatish"
        : "Variantlarni o‘chirish";
    });
    $("#mark-review").addEventListener("click", (event) => {
      mathState.review.has(mathState.index)
        ? mathState.review.delete(mathState.index)
        : mathState.review.add(mathState.index);
      event.currentTarget.classList.toggle("marked", mathState.review.has(mathState.index));
      showToast(mathState.review.has(mathState.index) ? "Ko‘rib chiqish uchun belgilandi" : "Belgi olib tashlandi");
    });
    $("#next-question").addEventListener("click", nextMathQuestion);
    $("#retry-math").addEventListener("click", resetMath);

    let touchStart = 0;
    $("#question-stage").addEventListener("touchstart", (event) => {
      touchStart = event.changedTouches[0].clientX;
    }, { passive: true });
    $("#question-stage").addEventListener("touchend", (event) => {
      const delta = event.changedTouches[0].clientX - touchStart;
      if (Math.abs(delta) < 60) return;
      if (delta < 0) nextMathQuestion();
      else if (mathState.index > 0) {
        mathState.index -= 1;
        renderMathQuestion();
      }
    }, { passive: true });
  }

  function renderMathQuestion() {
    const question = mathQuestions[mathState.index];
    $(".question-number").textContent = `${mathState.index + 1} / ${mathQuestions.length}`;
    $("#question-domain").textContent = question.domain;
    $("#question-text").textContent = question.text;
    $("#question-support").textContent = question.support;
    $("#question-feedback").textContent = "";
    $("#next-question").textContent = mathState.index === mathQuestions.length - 1 ? "Natijani ko‘rish" : "Keyingi savol";
    $("#mark-review").classList.toggle("marked", mathState.review.has(mathState.index));
    const answerList = $("#answer-list");
    answerList.replaceChildren();
    answerList.classList.toggle("elimination-mode", mathState.eliminationMode);

    question.options.forEach((option, optionIndex) => {
      const button = document.createElement("button");
      const letter = document.createElement("span");
      const text = document.createElement("b");
      const eliminate = document.createElement("span");
      button.type = "button";
      button.className = "answer-option";
      button.setAttribute("role", "radio");
      button.setAttribute("aria-checked", String(mathState.answers[mathState.index] === optionIndex));
      button.classList.toggle("selected", mathState.answers[mathState.index] === optionIndex);
      button.classList.toggle("eliminated", mathState.eliminated[mathState.index].has(optionIndex));
      letter.textContent = String.fromCharCode(65 + optionIndex);
      text.textContent = option;
      eliminate.className = "eliminate-button";
      eliminate.textContent = "×";
      eliminate.setAttribute("aria-label", `${option} variantini o‘chirish`);
      eliminate.addEventListener("click", (event) => {
        event.stopPropagation();
        const set = mathState.eliminated[mathState.index];
        set.has(optionIndex) ? set.delete(optionIndex) : set.add(optionIndex);
        renderMathQuestion();
      });
      button.addEventListener("click", () => {
        if (mathState.eliminated[mathState.index].has(optionIndex)) return;
        mathState.answers[mathState.index] = optionIndex;
        renderMathQuestion();
        renderQuestionNav();
      });
      button.append(letter, text, eliminate);
      answerList.append(button);
    });
    renderQuestionNav();
  }

  function renderQuestionNav() {
    const nav = $("#question-nav");
    nav.replaceChildren();
    mathQuestions.forEach((_, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = String(index + 1);
      button.classList.toggle("active", index === mathState.index);
      button.classList.toggle("answered", mathState.answers[index] !== null);
      button.setAttribute("aria-label", `${index + 1}-savol`);
      button.addEventListener("click", () => {
        mathState.index = index;
        renderMathQuestion();
      });
      nav.append(button);
    });
  }

  function nextMathQuestion() {
    if (mathState.answers[mathState.index] === null) {
      $("#question-feedback").textContent = "Avval javobni tanlang.";
      return;
    }
    if (mathState.index < mathQuestions.length - 1) {
      mathState.index += 1;
      renderMathQuestion();
    } else {
      finishMath();
    }
  }

  function startMathTimer() {
    window.clearInterval(mathState.timer);
    mathState.timer = window.setInterval(() => {
      mathState.seconds = Math.max(0, mathState.seconds - 1);
      const minutes = Math.floor(mathState.seconds / 60);
      const seconds = String(mathState.seconds % 60).padStart(2, "0");
      $("#timer-value").textContent = `${minutes}:${seconds}`;
      if (mathState.seconds === 0) {
        window.clearInterval(mathState.timer);
        finishMath();
      }
    }, 1000);
  }

  function finishMath() {
    window.clearInterval(mathState.timer);
    const correct = mathQuestions.filter((question, index) => mathState.answers[index] === question.answer).length;
    const low = 400 + correct * 60;
    const high = Math.min(800, low + 40);
    $("#question-stage").hidden = true;
    $("#question-nav").hidden = true;
    $("#math-results").hidden = false;
    countTo($("#result-score"), low);
    countTo($("#result-score-high"), high);
    ["algebra", "advanced", "geometry"].forEach((domain) => {
      const related = mathQuestions.map((q, index) => ({ ...q, index })).filter((q) => q.key === domain);
      const domainCorrect = related.filter((q) => mathState.answers[q.index] === q.answer).length;
      const percent = Math.round((domainCorrect / related.length) * 100);
      window.setTimeout(() => {
        $(`[data-domain-bar="${domain}"]`).style.width = `${percent}%`;
      }, 120);
    });
    const needleProgress = (high - 200) / 600;
    $("#result-needle").style.transform = `rotate(${-72 + needleProgress * 144}deg)`;
    renderErrorReview();
    showToast("Math diagnostika yakunlandi");
    saveStudyData({ mathScore: high });
  }

  function countTo(element, target) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      element.textContent = String(target);
      return;
    }
    const start = performance.now();
    const animate = (now) => {
      const progress = Math.min(1, (now - start) / 700);
      element.textContent = String(Math.round(target * (1 - (1 - progress) ** 3)));
      if (progress < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }

  function resetMath() {
    mathState.index = 0;
    mathState.answers.fill(null);
    mathState.eliminated = mathQuestions.map(() => new Set());
    mathState.review.clear();
    mathState.seconds = 720;
    $("#timer-value").textContent = "12:00";
    $("#question-stage").hidden = false;
    $("#question-nav").hidden = false;
    $("#math-results").hidden = true;
    $("#error-review").replaceChildren();
    $$("[data-domain-bar]").forEach((bar) => {
      bar.style.width = "0";
    });
    renderMathQuestion();
    startMathTimer();
  }

  function renderErrorReview() {
    const review = $("#error-review");
    review.replaceChildren();
    mathQuestions.forEach((question, index) => {
      if (mathState.answers[index] === question.answer) return;
      const card = document.createElement("article");
      const label = document.createElement("span");
      const title = document.createElement("h3");
      const copy = document.createElement("p");
      card.className = "error-review-card";
      label.className = "tag warning";
      label.textContent = question.domain;
      title.textContent = question.text;
      const selected = mathState.answers[index];
      copy.textContent = selected === null
        ? `Javob berilmadi. To‘g‘ri javob: ${question.options[question.answer]}.`
        : `Siz: ${question.options[selected]}. To‘g‘ri: ${question.options[question.answer]}.`;
      card.append(label, title, copy);
      review.append(card);
    });
    if (!review.children.length) {
      const message = document.createElement("p");
      message.textContent = "Barcha savollarga to‘g‘ri javob berdingiz.";
      review.append(message);
    }
  }

  function initSkills() {
    $("#ielts-form").addEventListener("submit", (event) => {
      event.preventDefault();
      const input = $("#ielts-score");
      const score = Number(input.value);
      const error = $("#ielts-error");
      error.textContent = "";
      if (!input.value || score < 0 || score > 9 || score * 2 !== Math.round(score * 2)) {
        error.textContent = "0–9 oralig‘ida, 0.5 qadamli ball kiriting.";
        return;
      }
      renderIeltsResult(score);
      saveStudyData({ ieltsScore: score });
    });
  }

  function renderIeltsResult(score) {
    const result = $("#ielts-result");
    result.replaceChildren();
    const eyebrow = document.createElement("p");
    const title = document.createElement("h3");
    const copy = document.createElement("p");
    const focus = document.createElement("div");
    eyebrow.className = "eyebrow";
    focus.className = "result-focus";
    eyebrow.textContent = `IELTS ${score.toFixed(1)} natijasi`;

    let level;
    let description;
    let areas;
    if (score < 5.5) {
      level = "Foundation reja";
      description = "Avval grammatik asoslar va qisqa matnlarda asosiy g‘oyani topishni mustahkamlang.";
      areas = ["Sentence structure", "Core vocabulary", "Main idea"];
    } else if (score < 7) {
      level = "Intermediate reja";
      description = "SAT formatiga moslashish, transitions va dalil savollariga urg‘u bering.";
      areas = ["Transitions", "Evidence", "Punctuation"];
    } else {
      level = "Advanced reja";
      description = "Qiyin inference savollari, rhetorical synthesis va vaqt boshqaruviga fokus qiling.";
      areas = ["Inference", "Rhetorical synthesis", "Pacing"];
    }
    title.textContent = level;
    copy.textContent = description;
    areas.forEach((area) => {
      const tag = document.createElement("span");
      tag.textContent = area;
      focus.append(tag);
    });
    result.append(eyebrow, title, copy, focus);
    showToast("English roadmap yangilandi");
  }

  function initStudyTools() {
    $("#add-mistake").addEventListener("click", () => {
      const text = window.prompt("Xatoni qisqa yozing (120 belgigacha):");
      if (!text || !text.trim()) return;
      const card = document.createElement("article");
      const tag = document.createElement("span");
      const title = document.createElement("h3");
      const copy = document.createElement("p");
      const date = document.createElement("small");
      card.className = "solid-card mistake-card";
      tag.className = "tag";
      tag.textContent = "Yangi";
      title.textContent = text.trim().slice(0, 120);
      copy.textContent = "Keyingi mashqda bu xatoni qayta tekshiring.";
      date.textContent = "Hozir · Shaxsiy qayd";
      card.append(tag, title, copy, date);
      $("#mistake-list").prepend(card);
      showToast("Xato daftarga qo‘shildi");
    });

    $("#add-word").addEventListener("click", () => {
      const text = window.prompt("Yangi so‘zni kiriting (40 belgigacha):");
      if (!text || !text.trim()) return;
      showToast(`${text.trim().slice(0, 40)} lug‘atga qo‘shildi`);
    });

    $$(".quiz-options button").forEach((button, index) => {
      button.addEventListener("click", () => {
        $$(".quiz-options button").forEach((item) => item.classList.remove("selected"));
        button.classList.add("selected");
        showToast(index === 2 ? "To‘g‘ri: x = 7" : "Yana bir bor tenglamani tekshiring");
      });
    });
  }

  function initDataControls() {
    $("#transparency-toggle").addEventListener("change", (event) => {
      document.documentElement.dataset.reducedTransparency = String(event.target.checked);
      localStorage.setItem("compusat_transparency", String(event.target.checked));
    });
    const savedTransparency = localStorage.getItem("compusat_transparency") === "true";
    $("#transparency-toggle").checked = savedTransparency;
    document.documentElement.dataset.reducedTransparency = String(savedTransparency);

    $("#logout-button").addEventListener("click", () => {
      window.CompuAuth.logOut();
      currentUser = null;
      $("#app-shell").hidden = true;
      $("#auth-screen").hidden = false;
      $("#auth-form").reset();
      $("#boy-wrap").classList.remove("success", "wrong", "password-focus");
      showToast("Sessiya yakunlandi");
    });

    $("#export-data").addEventListener("click", () => {
      const data = {
        version: 1,
        profile: {
          name: safeStoredString(currentUser?.name, 60),
          email: safeStoredString(currentUser?.email, 120),
        },
        study: readStudyData(),
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "compusat-data.json";
      link.click();
      URL.revokeObjectURL(link.href);
      showToast("Ma’lumotlar eksport qilindi");
    });

    $("#import-data").addEventListener("change", async (event) => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;
      if (file.size > 2 * 1024 * 1024) {
        showToast("Fayl 2 MB dan katta");
        return;
      }
      try {
        const parsed = JSON.parse(await file.text());
        const validated = validateImport(parsed);
        localStorage.setItem("compusat_study", JSON.stringify(validated.study));
        if (typeof validated.study.ieltsScore === "number") {
          $("#ielts-score").value = String(validated.study.ieltsScore);
          renderIeltsResult(validated.study.ieltsScore);
        }
        showToast("Ma’lumotlar xavfsiz import qilindi");
      } catch {
        showToast("JSON formati yoki sxemasi noto‘g‘ri");
      }
    });
  }

  function validateImport(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("invalid");
    assertKnownKeys(value, ["version", "profile", "study"]);
    if (value.version !== 1) throw new Error("invalid");
    if (!value.profile || typeof value.profile !== "object" || Array.isArray(value.profile)) throw new Error("invalid");
    assertKnownKeys(value.profile, ["name", "email"]);
    if (typeof value.profile.name !== "string" || value.profile.name.length > 60) throw new Error("invalid");
    if (typeof value.profile.email !== "string" || value.profile.email.length > 120) throw new Error("invalid");
    if (!value.study || typeof value.study !== "object" || Array.isArray(value.study)) throw new Error("invalid");
    assertKnownKeys(value.study, ["tasks", "ieltsScore", "mathScore"]);
    if (!Array.isArray(value.study.tasks) || value.study.tasks.length > 20 ||
      value.study.tasks.some((item) => typeof item !== "boolean")) throw new Error("invalid");
    if (value.study.ieltsScore !== null &&
      (typeof value.study.ieltsScore !== "number" || value.study.ieltsScore < 0 || value.study.ieltsScore > 9)) {
      throw new Error("invalid");
    }
    if (value.study.mathScore !== null &&
      (typeof value.study.mathScore !== "number" || value.study.mathScore < 200 || value.study.mathScore > 800)) {
      throw new Error("invalid");
    }
    return value;
  }

  function assertKnownKeys(value, keys) {
    if (Object.keys(value).some((key) => !keys.includes(key))) throw new Error("unknown key");
  }

  function readStudyData() {
    try {
      const value = JSON.parse(localStorage.getItem("compusat_study") || "{}");
      return {
        tasks: Array.isArray(value.tasks) ? value.tasks.slice(0, 20).map(Boolean) : [],
        ieltsScore: typeof value.ieltsScore === "number" ? value.ieltsScore : null,
        mathScore: typeof value.mathScore === "number" ? value.mathScore : null,
      };
    } catch {
      return { tasks: [], ieltsScore: null, mathScore: null };
    }
  }

  function saveStudyData(patch = {}) {
    const current = readStudyData();
    const tasks = $$(".tile-tasks input").map((input) => input.checked);
    const next = { ...current, tasks, ...patch };
    localStorage.setItem("compusat_study", JSON.stringify(next));
  }

  function restoreStudyData() {
    const data = readStudyData();
    const taskInputs = $$(".tile-tasks input");
    data.tasks.slice(0, taskInputs.length).forEach((checked, index) => {
      taskInputs[index].checked = checked;
    });
    if (data.tasks.length) {
      const done = taskInputs.filter((item) => item.checked).length;
      $("#task-ratio").textContent = `${done} / ${taskInputs.length}`;
    }
    if (typeof data.ieltsScore === "number") {
      $("#ielts-score").value = String(data.ieltsScore);
      renderIeltsResult(data.ieltsScore);
    }
  }

  function showToast(message) {
    const toast = $("#toast");
    $("span", toast).textContent = String(message).slice(0, 140);
    toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.hidden = true;
    }, 2800);
  }
})();
