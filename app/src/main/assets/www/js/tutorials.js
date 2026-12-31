/* Interactive Hands-On Game Tutorials (No Walls of Text!) — 100% Offline */
window.LAMMA_TUTORIALS = {
  outloop: {
    title: "برا السالفة",
    steps: [
      { id: "ol_roles", heading: "اكشف دورك", prompt: "اضغط على كل لاعب باش تشوف شكون عندو الكلمة وشكون برا السالفة", badge: "جرّب بيدك", voiceText: "اضغط على كل كارت لاعب. الكل يعرف الكلمة السرية، إلا واحد بركة يكون برا السالفة وما يعرفهاش!" },
      { id: "ol_clues", heading: "اسمع وشكّ", prompt: "اضغط باش تسمع كلام اللاعبين — شكون يخلّط؟", badge: "لغز سريع", voiceText: "في النقاش كل واحد يوصف الكلمة من بعيد. اسمع مليح وراقب شكون يحكي كلام غريب!" },
      { id: "ol_vote", heading: "صوّت على المشكوك", prompt: "صوّت على اللي شفتو ما يعرفش الكلمة!", badge: "تصويت", voiceText: "توة وقت التصويت السري! صوّت على اللاعب اللي تشك فيه إنه برا السالفة." },
      { id: "ol_guess", heading: "الفرصة الأخيرة (4 خيارات)", prompt: "إذا انكشف، عندو فرصة وحدة يخمّن الكلمة وياخذ +2", badge: "تخمين", voiceText: "حتى لو انكشف اللي برا السالفة، عندو فرصة أخيرة يخمن الكلمة من أربع خيارات وياخذ نقطتين!" },
    ],
  },
  food: {
    title: "تحدي ترتيب الطعام",
    steps: [
      { id: "food_preview", heading: "احفظ الطبق الأول", prompt: "الطبق يظهر جاهز 10 ثواني قبل ما يبدأ الترتيب", badge: "معاينة", voiceText: "أول ما يبدأ الطلب، الطبق يظهر كامل قدامك عشر ثواني. احفظ ترتيب المكونات من تحت لفوق!" },
      { id: "food_build", heading: "ركّب من تحت لفوق", prompt: "اضغط على المكوّنات بالترتيب الصحيح باش تكمل البرغر!", badge: "جرّب بيدك", voiceText: "توة ركّب البرغر بيدك. ابدأ بالخبز السفلي واطلع طبقة ورا طبقة بلا غلط!" },
      { id: "food_race", heading: "تسابق واربح بونص", prompt: "اضغط «كمّل أول واحد» وشوف شكون يسبق!", badge: "تحدي", voiceText: "اللي يكمّل الطلب أول واحد يربح الجولة وياخذ بونص السرعة. جرب السباق توة!" },
    ],
  },
  quiz: {
    title: "حلبة الأسئلة",
    steps: [
      { id: "quiz_try", heading: "جاوب قبل الوقت", prompt: "اختار الإجابة الصحيحة قبل ما يوفى الشريط!", badge: "جرّب بيدك", voiceText: "اقرأ السؤال بسرعة واختار الإجابة الصحيحة قبل ما يخلص الوقت!" },
      { id: "quiz_streak", heading: "ضاعف نقاطك 🔥", prompt: "اضغط أكثر من مرة وشوف كيفاش السلسلة تكبّر النقاط", badge: "مضاعف", voiceText: "كل إجابة صحيحة ورا بعض تكبّر المضاعف وتزيد نقاطك برشا. جرب اضغط توة!" },
      { id: "quiz_turns", heading: "دور بدور", prompt: "اضغط «مرّر الدور» وشوف التناوب بين اللاعبين", badge: "نظام اللعب", voiceText: "اللعبة دور بدور بين اللاعبين، كل واحد يجاوب سؤالو ويمرر للي بعدو." },
    ],
  },
  memory: {
    title: "تحدي الذاكرة",
    steps: [
      { id: "mem_match", heading: "اقلب وطابق زوجين", prompt: "اقلب الكروت المتشابهة باش تكمل اللوحة الصغيرة!", badge: "جرّب بيدك", voiceText: "اقلب كارتين في كل دور وطابق الصور التونسية المتشابهة حتى تكمل اللوحة!" },
      { id: "mem_peek", heading: "ركّز واحفظ الأماكن", prompt: "اضغط «شوف الكروت» واحفظ كل رمز فين!", badge: "ذاكرة", voiceText: "اضغط شوف الكروت، احفظ مكان كل رمز بسرعة قبل ما تتخفى من جديد!" },
      { id: "mem_swap", heading: "مفاجأة تبديل الصف 🔀", prompt: "اضغط «بدّل الصف» وشوف كيفاش الكروت تتحرّك!", badge: "حركة خاصة", voiceText: "رد بالك! مفاجأة تبديل الصف تحرك الكروت في بلايصها باش تزيد التشويق!" },
    ],
  },
  chess: {
    title: "الشطرنج المحلي",
    steps: [
      { id: "chess_move", heading: "المس القطعة وحرّكها", prompt: "اضغط على القلعة البيضاء وشوف النقاط الخضراء باش تاكل البيدق!", badge: "جرّب بيدك", voiceText: "اضغط على القطعة البيضاء، تطلعلك النقاط الخضراء للحركات القانونية. حرّك القلعة وكل البيدق!" },
      { id: "chess_promo", heading: "ترقية البيدق 👑", prompt: "اضغط على البيدق يطلع لآخر سطر واختار قطعة جديدة!", badge: "قانون مهم", voiceText: "وقت البيدق يوصل لآخر سطر، ينجم يترقى لملكة أو قلعة أو فيل أو حصان!" },
      { id: "chess_flip", heading: "وضع الطاولة للاعبين", prompt: "اضغط «اقلب القطع» باش تشوف كيفاش تلعبوا مقابلين!", badge: "تابلت", voiceText: "باش تلعبوا مقابلين على نفس التابلت، اقلب القطع الفوقية بضغطة وحدة!" },
    ],
  },
};

window.LammaInteractiveTut = (function () {
  let timers = [];

  function later(fn, ms) {
    const id = setTimeout(fn, ms);
    timers.push(id);
    return id;
  }

  function interval(fn, ms) {
    const id = setInterval(fn, ms);
    timers.push(id);
    return id;
  }

  function clearAll() {
    timers.forEach(function (id) {
      clearTimeout(id);
      clearInterval(id);
    });
    timers = [];
  }

  function setStatus(container, text, tone) {
    const el = container.querySelector(".it-status");
    if (!el) return;
    el.textContent = text;
    el.className = "it-status " + (tone || "");
  }

  /* ======================== 1. BRA EL SALFA ======================== */
  function renderOutloopRoles(el) {
    const icons = window.LammaIcons;
    const people = [
      { id: "p1", name: "يوسف", avatar: 0, color: "#0F7B82", out: false, text: "بريك" },
      { id: "p2", name: "أمين", avatar: 1, color: "#D94826", out: true, text: "برا السالفة!" },
      { id: "p3", name: "مريم", avatar: 2, color: "#8739A3", out: false, text: "بريك" },
    ];
    const opened = {};

    el.innerHTML = `
      <div class="it-stage">
        <div class="it-tag-row">
          <span class="it-mini-chip">🥘 الموضوع: ماكلة تونسية</span>
        </div>
        <div class="it-cards-row">
          ${people.map(function (p) {
            return `
              <button type="button" class="it-role-card" data-role="${p.id}">
                <div class="it-role-front">
                  ${icons.playerAvatar(p.avatar, p.color, 46)}
                  <span class="it-role-name">${p.name}</span>
                  <span class="it-role-tap">اضغط للكشف</span>
                </div>
                <div class="it-role-back ${p.out ? "is-out" : "is-in"}">
                  <span class="it-role-emoji">${p.out ? "🕵️" : "🔑"}</span>
                  <strong>${p.text}</strong>
                  <small>${p.out ? "ما يعرفش الكلمة!" : "يعرف الكلمة"}</small>
                </div>
              </button>`;
          }).join("")}
        </div>
        <div class="it-status">اضغط على الكروت الثلاثة!</div>
      </div>`;

    el.querySelectorAll("[data-role]").forEach(function (btn) {
      btn.onclick = function () {
        const id = btn.dataset.role;
        const p = people.find(function (x) { return x.id === id; });
        const willOpen = !btn.classList.contains("is-flipped");
        btn.classList.toggle("is-flipped", willOpen);
        if (willOpen) {
          opened[id] = true;
          if (p.out) window.LammaAudio.alarm();
          else window.LammaAudio.reveal();
        } else {
          window.LammaAudio.flip();
        }
        const count = Object.keys(opened).length;
        if (count >= 3) {
          setStatus(el, "فهمت الفكرة! واحد بركة برا السالفة ✓", "ok");
        } else {
          setStatus(el, "شفت " + count + " من 3 لاعبين", "");
        }
      };
    });
  }

  function renderOutloopClues(el) {
    const icons = window.LammaIcons;
    const msgs = [
      { name: "يوسف", avatar: 0, color: "#0F7B82", text: "تتاكل سخونة ومقرمشة! 🔥", sus: false },
      { name: "مريم", avatar: 2, color: "#8739A3", text: "ديما نحضّروها في رمضان 🌙", sus: false },
      { name: "أمين", avatar: 1, color: "#D94826", text: "ممم… نزيدوها فوق المقرونة؟ 😅", sus: true },
    ];
    let step = 1;

    function draw() {
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-chat-list">
            ${msgs.slice(0, step).map(function (m) {
              return `
                <div class="it-chat-bubble ${m.sus ? "is-sus" : ""}">
                  ${icons.playerAvatar(m.avatar, m.color, 34)}
                  <div class="it-chat-body">
                    <strong>${m.name} ${m.sus ? "<span class=\"it-sus-pill\">مشكوك!</span>" : ""}</strong>
                    <span>${m.text}</span>
                  </div>
                </div>`;
            }).join("")}
          </div>
          <div class="it-btn-row">
            ${step < msgs.length
              ? `<button type="button" class="pill-btn teal-pill it-act-btn" id="it-next-clue">الكلام اللي بعد ➔</button>`
              : `<button type="button" class="pill-btn gold-pill it-act-btn" id="it-replay-clue">أعد المشهد 🔁</button>`}
          </div>
          <div class="it-status ${step === msgs.length ? "warn" : ""}">
            ${step === msgs.length ? "شفت كيفاش أمين غلط في الوصف؟ هو اللي برا السالفة!" : "اسمع كلام كل واحد وراقب شكون يحكي غريب"}
          </div>
        </div>`;

      const nextBtn = el.querySelector("#it-next-clue");
      if (nextBtn) {
        nextBtn.onclick = function () {
          step += 1;
          if (step === msgs.length) window.LammaAudio.alarm();
          else window.LammaAudio.click();
          draw();
        };
      }
      const repBtn = el.querySelector("#it-replay-clue");
      if (repBtn) {
        repBtn.onclick = function () {
          step = 1;
          window.LammaAudio.click();
          draw();
        };
      }
    }
    draw();
  }

  function renderOutloopVote(el) {
    const icons = window.LammaIcons;
    const candidates = [
      { id: "y", name: "يوسف", avatar: 0, color: "#0F7B82", out: false },
      { id: "a", name: "أمين", avatar: 1, color: "#D94826", out: true },
      { id: "m", name: "مريم", avatar: 2, color: "#8739A3", out: false },
    ];

    el.innerHTML = `
      <div class="it-stage">
        <div class="it-mini-chip">تذكّر: أمين قال «فوق المقرونة»!</div>
        <div class="it-vote-row">
          ${candidates.map(function (c) {
            return `
              <button type="button" class="it-vote-card" data-vid="${c.id}">
                ${icons.playerAvatar(c.avatar, c.color, 46)}
                <strong>${c.name}</strong>
              </button>`;
          }).join("")}
        </div>
        <div class="it-status">اختار اللي تشك فيه!</div>
      </div>`;

    el.querySelectorAll("[data-vid]").forEach(function (btn) {
      btn.onclick = function () {
        const picked = candidates.find(function (c) { return c.id === btn.dataset.vid; });
        el.querySelectorAll("[data-vid]").forEach(function (b) { b.classList.remove("is-right", "is-wrong"); });
        if (picked.out) {
          btn.classList.add("is-right");
          window.LammaAudio.correct();
          setStatus(el, "صدّتوه! أمين هو اللي برا السالفة ✓ (+1 لكل واحد)", "ok");
        } else {
          btn.classList.add("is-wrong");
          window.LammaAudio.wrong();
          setStatus(el, "مش " + picked.name + "! ركّز في اللي قال المقرونة 😅", "bad");
        }
      };
    });
  }

  function renderOutloopGuess(el) {
    const words = ["كسكسي", "بريك", "لبلابي", "مقروض"];
    const secret = "بريك";
    el.innerHTML = `
      <div class="it-stage">
        <div class="it-mini-chip warn">🕵️ طيّحوا أمين! فرصتو الأخيرة (4 خيارات)</div>
        <div class="it-guess-grid">
          ${words.map(function (w) {
            return `<button type="button" class="it-choice-btn" data-gw="${w}">${w}</button>`;
          }).join("")}
        </div>
        <div class="it-status">جرب خمّن الكلمة السرية!</div>
      </div>`;

    el.querySelectorAll("[data-gw]").forEach(function (btn) {
      btn.onclick = function () {
        const w = btn.dataset.gw;
        el.querySelectorAll("[data-gw]").forEach(function (b) { b.classList.remove("is-right", "is-wrong"); });
        if (w === secret) {
          btn.classList.add("is-right");
          window.LammaAudio.bonus();
          setStatus(el, "برافو! خطف الجولة بـ +2 نقاط 🔥", "ok");
        } else {
          btn.classList.add("is-wrong");
          window.LammaAudio.wrong();
          setStatus(el, "غلط! الكلمة كانت «بريك» — يربحوا الباقي +1", "bad");
        }
      };
    });
  }

  /* ======================== 2. FOOD CHALLENGE ======================== */
  function renderFoodPreview(el) {
    const layers = window.LammaIcons.foodLayers;
    const recipe = ["bun_bottom", "beef", "cheese", "bun_top"];
    let hidden = false;

    function draw() {
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-mini-chip ${hidden ? "warn" : ""}">
            ${hidden ? "❓ اختفت الوصفة — ركّبها من ذاكرتك!" : "👀 احفظ الترتيب (من تحت لفوق)"}
          </div>
          <div class="it-plate-box ${hidden ? "is-hidden-plate" : ""}">
            ${!hidden
              ? `<div class="it-stack">${recipe.slice().reverse().map(function (k) {
                  return `<div class="it-layer-item">${layers[k].svg}<span>${layers[k].label}</span></div>`;
                }).join("")}</div>`
              : `<div class="it-plate-mystery"><span>?</span><small>وقت البناء!</small></div>`}
            <div class="it-plate-base"></div>
          </div>
          <button type="button" class="pill-btn ${hidden ? "teal-pill" : "gold-pill"} it-act-btn" id="it-food-toggle">
            ${hidden ? "أظهر الطبق مرّة أخرى 👁️" : "أخفِ الطبق وجرّب التحدي ▶"}
          </button>
          <div class="it-status">في اللعبة الحقيقية تشوفو 10 ثواني بالضبط!</div>
        </div>`;

      el.querySelector("#it-food-toggle").onclick = function () {
        hidden = !hidden;
        window.LammaAudio.flip();
        draw();
      };
    }
    draw();
  }

  function renderFoodBuild(el) {
    const layers = window.LammaIcons.foodLayers;
    const target = ["bun_bottom", "beef", "cheese", "bun_top"];
    const pool = ["cheese", "bun_top", "bun_bottom", "beef"];
    let built = [];

    function draw() {
      const done = built.length === target.length;
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-mini-chip">${done ? "🍔 تمّ! طلب مثالي!" : "المطلوب التالي: " + layers[target[built.length]].label}</div>
          <div class="it-plate-box compact">
            <div class="it-stack">
              ${built.slice().reverse().map(function (k) {
                return `<div class="it-layer-item dropped">${layers[k].svg}</div>`;
              }).join("")}
            </div>
            <div class="it-plate-base"></div>
          </div>
          <div class="it-food-btns">
            ${pool.map(function (k) {
              const used = built.includes(k);
              return `
                <button type="button" class="it-ing-btn ${used ? "is-used" : ""}" data-ing="${k}" ${used ? "disabled" : ""}>
                  <span class="it-ing-svg">${layers[k].svg}</span>
                  <span>${layers[k].label}</span>
                </button>`;
            }).join("")}
          </div>
          ${done ? `<button type="button" class="pill-btn gold-pill it-act-btn" id="it-food-reset">ركّب مرّة أخرى 🔁</button>` : ""}
          <div class="it-status ${done ? "ok" : ""}">${done ? "ممتاز! هكذا تبني كل طبق في اللعبة ✓" : "اضغط على المكوّن السفلي أولاً!"}</div>
        </div>`;

      el.querySelectorAll("[data-ing]").forEach(function (btn) {
        btn.onclick = function () {
          const pick = btn.dataset.ing;
          const expected = target[built.length];
          if (pick === expected) {
            built.push(pick);
            if (built.length === target.length) window.LammaAudio.bonus();
            else window.LammaAudio.place();
            draw();
          } else {
            btn.classList.remove("it-shake");
            void btn.offsetWidth;
            btn.classList.add("it-shake");
            window.LammaAudio.wrong();
            setStatus(el, "لا! ابدأ بـ «" + layers[expected].label + "» من تحت لفوق", "bad");
          }
        };
      });
      const rBtn = el.querySelector("#it-food-reset");
      if (rBtn) {
        rBtn.onclick = function () {
          built = [];
          window.LammaAudio.click();
          draw();
        };
      }
    }
    draw();
  }

  function renderFoodRace(el) {
    let p1 = 0;
    let p2 = 0;
    let winner = null;

    function draw() {
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-race-lanes">
            <div class="it-race-lane">
              <div class="it-race-head"><strong>اللاعب 1</strong><span>${p1}/4</span></div>
              <div class="it-race-bar"><div class="it-race-fill p1" style="width:${p1 * 25}%"></div></div>
            </div>
            <div class="it-race-lane">
              <div class="it-race-head"><strong>اللاعب 2</strong><span>${p2}/4</span></div>
              <div class="it-race-bar"><div class="it-race-fill p2" style="width:${p2 * 25}%"></div></div>
            </div>
          </div>
          <div class="it-btn-row">
            <button type="button" class="pill-btn terracotta-pill it-act-btn" id="it-p1-tap" ${winner ? "disabled" : ""}>+ طبقة (لاعب 1)</button>
            <button type="button" class="pill-btn gold-pill it-act-btn" id="it-p2-tap" ${winner ? "disabled" : ""}>+ طبقة (لاعب 2)</button>
          </div>
          ${winner ? `<button type="button" class="pill-btn teal-outline-pill it-act-btn" id="it-race-reset">إعادة السباق 🔁</button>` : ""}
          <div class="it-status ${winner ? "ok" : ""}">
            ${winner ? "فاز " + winner + " وربح بونص السرعة! 🏆" : "اضغط بسرعة — أول واحد يكمّل الطبق يربح الجولة!"}
          </div>
        </div>`;

      const b1 = el.querySelector("#it-p1-tap");
      const b2 = el.querySelector("#it-p2-tap");
      if (b1) b1.onclick = function () {
        p1 = Math.min(4, p1 + 1);
        window.LammaAudio.place();
        if (p1 === 4) { winner = "اللاعب 1"; window.LammaAudio.win(); }
        draw();
      };
      if (b2) b2.onclick = function () {
        p2 = Math.min(4, p2 + 1);
        window.LammaAudio.place();
        if (p2 === 4) { winner = "اللاعب 2"; window.LammaAudio.win(); }
        draw();
      };
      const rr = el.querySelector("#it-race-reset");
      if (rr) rr.onclick = function () { p1 = 0; p2 = 0; winner = null; window.LammaAudio.click(); draw(); };
    }
    draw();
  }

  /* ======================== 3. QUIZ ARENA ======================== */
  function renderQuizTry(el) {
    let timeLeft = 10;
    let answered = false;
    const opts = [
      { k: "أ", label: "أخضر", ok: false },
      { k: "ب", label: "أزرق", ok: true },
      { k: "ج", label: "أصفر", ok: false },
      { k: "د", label: "أحمر", ok: false },
    ];

    el.innerHTML = `
      <div class="it-stage">
        <div class="it-quiz-bar-wrap"><div class="it-quiz-bar" id="it-qbar" style="width:100%"></div></div>
        <div class="it-quiz-q">شنوّة لون أبواب سيدي بو سعيد؟</div>
        <div class="it-guess-grid">
          ${opts.map(function (o) {
            return `<button type="button" class="it-choice-btn" data-qok="${o.ok ? "1" : "0"}"><span class="it-key">${o.k}</span>${o.label}</button>`;
          }).join("")}
        </div>
        <div class="it-status">عندك <strong id="it-qsec">10</strong> ثواني — اختار بسرعة!</div>
      </div>`;

    const bar = el.querySelector("#it-qbar");
    const secEl = el.querySelector("#it-qsec");
    const iv = interval(function () {
      if (answered) return;
      timeLeft -= 1;
      if (bar) bar.style.width = Math.max(0, timeLeft * 10) + "%";
      if (secEl) secEl.textContent = String(Math.max(0, timeLeft));
      if (timeLeft <= 0) {
        answered = true;
        clearInterval(iv);
        window.LammaAudio.alarm();
        el.querySelectorAll("[data-qok]").forEach(function (b) {
          if (b.dataset.qok === "1") b.classList.add("is-right");
          else b.classList.add("is-dim");
        });
        setStatus(el, "وفى الوقت! الإجابة الصحيحة: أزرق", "warn");
      }
    }, 1000);

    el.querySelectorAll("[data-qok]").forEach(function (btn) {
      btn.onclick = function () {
        if (answered) return;
        answered = true;
        clearInterval(iv);
        const ok = btn.dataset.qok === "1";
        el.querySelectorAll("[data-qok]").forEach(function (b) {
          if (b.dataset.qok === "1") b.classList.add("is-right");
          else if (b === btn) b.classList.add("is-wrong");
          else b.classList.add("is-dim");
        });
        if (ok) {
          window.LammaAudio.correct();
          setStatus(el, "صحيح! +100 نقطة + بونص سرعة ⚡", "ok");
        } else {
          window.LammaAudio.wrong();
          setStatus(el, "قريبة! الإجابة الصحيحة: أزرق", "bad");
        }
      };
    });
  }

  function renderQuizStreak(el) {
    let streak = 0;
    const mults = [1.0, 1.2, 1.4, 1.6];

    function draw() {
      const m = mults[Math.min(streak, mults.length - 1)];
      const pts = Math.round(200 * m);
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-streak-hero ${streak > 0 ? "is-lit" : ""}">
            <div class="it-streak-flames">${streak === 0 ? "⚪" : "🔥".repeat(streak)}</div>
            <div class="it-streak-pts">${pts} <span>نقطة</span></div>
            <div class="it-mini-chip ${streak > 0 ? "warn" : ""}">المضاعف: ×${m.toFixed(1)}</div>
          </div>
          <div class="it-btn-row">
            <button type="button" class="pill-btn teal-pill it-act-btn" id="it-st-up">إجابة صحيحة ✅</button>
            <button type="button" class="pill-btn danger-outline-pill it-act-btn" id="it-st-reset">غلطت ❌</button>
          </div>
          <div class="it-status ${streak >= 3 ? "ok" : ""}">
            ${streak >= 3 ? "واو! وصلت لأعلى مضاعف 🔥" : "اضغط «إجابة صحيحة» وشوف النقاط كيفاش تزيد!"}
          </div>
        </div>`;

      el.querySelector("#it-st-up").onclick = function () {
        streak = Math.min(3, streak + 1);
        window.LammaAudio.bonus();
        draw();
      };
      el.querySelector("#it-st-reset").onclick = function () {
        streak = 0;
        window.LammaAudio.wrong();
        draw();
      };
    }
    draw();
  }

  function renderQuizTurns(el) {
    const icons = window.LammaIcons;
    const players = [
      { name: "يوسف", avatar: 0, color: "#0F7B82" },
      { name: "مريم", avatar: 2, color: "#8739A3" },
      { name: "أمين", avatar: 1, color: "#D94826" },
    ];
    let turn = 0;

    function draw() {
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-turn-row">
            ${players.map(function (p, i) {
              return `
                <div class="it-turn-chip ${i === turn ? "is-active" : ""}">
                  ${icons.playerAvatar(p.avatar, p.color, 44)}
                  <strong>${p.name}</strong>
                  ${i === turn ? `<span class="it-turn-dot">دورو توة</span>` : ""}
                </div>`;
            }).join("")}
          </div>
          <button type="button" class="pill-btn gold-pill it-act-btn" id="it-turn-next">مرّر الدور ➔</button>
          <div class="it-status">كل لاعب يجاوب سؤال واحد ويمرّ اللي بعدو!</div>
        </div>`;

      el.querySelector("#it-turn-next").onclick = function () {
        turn = (turn + 1) % players.length;
        window.LammaAudio.click();
        draw();
      };
    }
    draw();
  }

  /* ======================== 4. MEMORY CHALLENGE ======================== */
  function renderMemoryMatch(el) {
    const icons = window.LammaIcons;
    const deck = [
      { uid: 0, key: "camel", label: "جمل" },
      { uid: 1, key: "brik", label: "بريك" },
      { uid: 2, key: "camel", label: "جمل" },
      { uid: 3, key: "brik", label: "بريك" },
    ];
    let flipped = [];
    let matched = {};
    let lock = false;

    function draw() {
      const done = Object.keys(matched).length === deck.length;
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-mem-grid">
            ${deck.map(function (c) {
              const up = flipped.includes(c.uid) || matched[c.uid];
              return `
                <button type="button" class="it-mem-card ${up ? "is-up" : ""} ${matched[c.uid] ? "is-matched" : ""}" data-muid="${c.uid}">
                  <div class="it-mem-inner">
                    <div class="it-mem-face it-mem-back">${icons.memoryCardBack}</div>
                    <div class="it-mem-face it-mem-front">${icons.memoryIcons[c.key]}<small>${c.label}</small></div>
                  </div>
                </button>`;
            }).join("")}
          </div>
          ${done ? `<button type="button" class="pill-btn gold-pill it-act-btn" id="it-mem-replay">العب مرّة أخرى 🔁</button>` : ""}
          <div class="it-status ${done ? "ok" : ""}">${done ? "برافو! طابقت كل الكروت ✓" : "اقلب كارتين متشابهين!"}</div>
        </div>`;

      el.querySelectorAll("[data-muid]").forEach(function (btn) {
        btn.onclick = function () {
          if (lock) return;
          const uid = Number(btn.dataset.muid);
          if (matched[uid] || flipped.includes(uid)) return;
          flipped.push(uid);
          window.LammaAudio.flip();
          draw();
          if (flipped.length === 2) {
            const c1 = deck[flipped[0]];
            const c2 = deck[flipped[1]];
            if (c1.key === c2.key) {
              matched[c1.uid] = true;
              matched[c2.uid] = true;
              flipped = [];
              window.LammaAudio.match();
              draw();
            } else {
              lock = true;
              setStatus(el, "مش نفس الرمز — احفظ مكانهم!", "warn");
              later(function () {
                flipped = [];
                lock = false;
                draw();
              }, 700);
            }
          }
        };
      });
      const rBtn = el.querySelector("#it-mem-replay");
      if (rBtn) rBtn.onclick = function () { flipped = []; matched = {}; lock = false; window.LammaAudio.click(); draw(); };
    }
    draw();
  }

  function renderMemoryPeek(el) {
    const icons = window.LammaIcons;
    const cards = ["camel", "brik", "teapot", "jasmine"];
    let peeking = false;

    function draw() {
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-mem-row4">
            ${cards.map(function (k) {
              return `
                <div class="it-mem-mini ${peeking ? "is-up" : ""}">
                  <div class="it-mem-inner">
                    <div class="it-mem-face it-mem-back">${icons.memoryCardBack}</div>
                    <div class="it-mem-face it-mem-front">${icons.memoryIcons[k]}</div>
                  </div>
                </div>`;
            }).join("")}
          </div>
          <button type="button" class="pill-btn teal-pill it-act-btn" id="it-peek-btn" ${peeking ? "disabled" : ""}>
            ${peeking ? "احفظ بسرعة! 👀" : "شوف الكروت (لمحة)"}
          </button>
          <div class="it-status">كل ما تركز في الأماكن، كل ما تقل المحاولات!</div>
        </div>`;

      const pb = el.querySelector("#it-peek-btn");
      if (pb) pb.onclick = function () {
        peeking = true;
        window.LammaAudio.reveal();
        draw();
        later(function () {
          peeking = false;
          window.LammaAudio.flip();
          draw();
        }, 1450);
      };
    }
    draw();
  }

  function renderMemorySwap(el) {
    const icons = window.LammaIcons;
    const labels = { camel: "جمل", brik: "بريك", teapot: "شاي" };
    let order = ["camel", "brik", "teapot"];
    let swapping = false;

    function draw() {
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-swap-row ${swapping ? "is-swapping" : ""}">
            ${order.map(function (k, idx) {
              return `
                <div class="it-swap-tile slot-${idx}">
                  ${icons.memoryIcons[k]}
                  <small>${labels[k]}</small>
                </div>`;
            }).join("")}
          </div>
          <button type="button" class="pill-btn gold-pill it-act-btn" id="it-do-swap">بدّل الصف 🔀</button>
          <div class="it-status">خيار «تبديل صف» يحرّك الكروت باش يزيد التحدي!</div>
        </div>`;

      el.querySelector("#it-do-swap").onclick = function () {
        if (swapping) return;
        swapping = true;
        window.LammaAudio.flip();
        const row = el.querySelector(".it-swap-row");
        if (row) row.classList.add("is-swapping");
        later(function () {
          order = [order[2], order[0], order[1]];
          swapping = false;
          draw();
          window.LammaAudio.click();
          setStatus(el, "تبدلت الأماكن! رد بالك تنسى وين مشاو 😉", "warn");
        }, 420);
      };
    }
    draw();
  }

  /* ======================== 5. CHESS ======================== */
  function renderChessMove(el) {
    const icons = window.LammaIcons;
    // 3x3 mini board: rook at (2,0), target black pawn at (0,0), legal squares along col 0 & row 2
    let rookPos = { r: 2, c: 0 };
    let pawnAlive = true;
    let selected = false;

    function isLegal(r, c) {
      if (!selected) return false;
      if (r === rookPos.r && c === rookPos.c) return false;
      return r === rookPos.r || c === rookPos.c;
    }

    function draw() {
      const cells = [];
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 3; c++) {
          const light = (r + c) % 2 === 0;
          const hasRook = r === rookPos.r && c === rookPos.c;
          const hasPawn = pawnAlive && r === 0 && c === 0;
          const legal = isLegal(r, c);
          cells.push(`
            <button type="button" class="it-chess-sq ${light ? "light" : "dark"} ${hasRook && selected ? "is-sel" : ""} ${legal ? "is-legal" : ""}" data-r="${r}" data-c="${c}">
              ${hasRook ? icons.chessPiece("wR") : ""}
              ${hasPawn ? icons.chessPiece("bP") : ""}
              ${legal && !hasPawn ? `<span class="it-legal-dot"></span>` : ""}
              ${legal && hasPawn ? `<span class="it-capture-ring"></span>` : ""}
            </button>`);
        }
      }

      el.innerHTML = `
        <div class="it-stage">
          <div class="it-chess-board">${cells.join("")}</div>
          ${!pawnAlive ? `<button type="button" class="pill-btn gold-pill it-act-btn" id="it-chess-reset">أعد التجربة 🔁</button>` : ""}
          <div class="it-status ${!pawnAlive ? "ok" : ""}">
            ${!pawnAlive ? "ممتاز! كلت القلعة البيدق — الحركات القانونية تضوي بالخضر ✓" : (selected ? "اضغط على المربع اللي فيه البيدق الأسود باش تاكلو!" : "اضغط على القلعة البيضاء أولاً!")}
          </div>
        </div>`;

      el.querySelectorAll(".it-chess-sq").forEach(function (sq) {
        sq.onclick = function () {
          const r = Number(sq.dataset.r);
          const c = Number(sq.dataset.c);
          if (r === rookPos.r && c === rookPos.c) {
            selected = !selected;
            window.LammaAudio.click();
            draw();
            return;
          }
          if (isLegal(r, c)) {
            const captured = pawnAlive && r === 0 && c === 0;
            rookPos = { r: r, c: c };
            selected = false;
            if (captured) {
              pawnAlive = false;
              window.LammaAudio.capture();
            } else {
              window.LammaAudio.place();
            }
            draw();
          }
        };
      });
      const rBtn = el.querySelector("#it-chess-reset");
      if (rBtn) rBtn.onclick = function () { rookPos = { r: 2, c: 0 }; pawnAlive = true; selected = false; window.LammaAudio.click(); draw(); };
    }
    draw();
  }

  function renderChessPromo(el) {
    const icons = window.LammaIcons;
    let state = "ready"; // ready | pick | promoted
    let chosen = "wQ";

    function draw() {
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-promo-col">
            <div class="it-chess-sq light promo-cell">
              ${state === "promoted" ? icons.chessPiece(chosen) : ""}
              ${state === "pick" ? `<span class="it-promo-glow">؟</span>` : ""}
            </div>
            <button type="button" class="it-chess-sq dark promo-cell ${state === "ready" ? "is-sel" : ""}" id="it-pawn-push" ${state === "ready" ? "" : "disabled"}>
              ${state === "ready" ? icons.chessPiece("wP") : ""}
            </button>
          </div>
          ${state === "pick" ? `
            <div class="it-promo-picker">
              ${["wQ", "wR", "wB", "wN"].map(function (code) {
                return `<button type="button" class="it-promo-btn" data-pr="${code}">${icons.chessPiece(code)}</button>`;
              }).join("")}
            </div>
          ` : ""}
          ${state === "promoted" ? `<button type="button" class="pill-btn gold-pill it-act-btn" id="it-promo-reset">جرّب ترقية أخرى 🔁</button>` : ""}
          <div class="it-status ${state === "promoted" ? "ok" : ""}">
            ${state === "ready" ? "اضغط على البيدق الأبيض باش يوصل للسطر الأخير ⬆" : (state === "pick" ? "اختار القطعة الجديدة اللي تحبها!" : "تْرَقّى البيدق بنجاح 👑")}
          </div>
        </div>`;

      const push = el.querySelector("#it-pawn-push");
      if (push && state === "ready") {
        push.onclick = function () {
          state = "pick";
          window.LammaAudio.reveal();
          draw();
        };
      }
      el.querySelectorAll("[data-pr]").forEach(function (b) {
        b.onclick = function () {
          chosen = b.dataset.pr;
          state = "promoted";
          window.LammaAudio.bonus();
          draw();
        };
      });
      const rr = el.querySelector("#it-promo-reset");
      if (rr) rr.onclick = function () { state = "ready"; window.LammaAudio.click(); draw(); };
    }
    draw();
  }

  function renderChessFlip(el) {
    const icons = window.LammaIcons;
    let flipped = false;

    function draw() {
      el.innerHTML = `
        <div class="it-stage">
          <div class="it-flip-preview">
            <div class="it-flip-side top ${flipped ? "is-rotated" : ""}">
              <span class="it-side-label">اللاعب الأسود</span>
              <div class="it-flip-pieces">
                ${icons.chessPiece("bK")}${icons.chessPiece("bQ")}${icons.chessPiece("bN")}
              </div>
            </div>
            <div class="it-flip-divider"></div>
            <div class="it-flip-side bottom">
              <div class="it-flip-pieces">
                ${icons.chessPiece("wK")}${icons.chessPiece("wQ")}${icons.chessPiece("wN")}
              </div>
              <span class="it-side-label">اللاعب الأبيض</span>
            </div>
          </div>
          <button type="button" class="pill-btn teal-pill it-act-btn" id="it-flip-btn">
            ${flipped ? "رجّع الاتجاه العادي ↺" : "اقلب القطع الفوقية ↻"}
          </button>
          <div class="it-status">هكذا تنجموا تلعبوا مقابلين على نفس التابلت!</div>
        </div>`;

      el.querySelector("#it-flip-btn").onclick = function () {
        flipped = !flipped;
        window.LammaAudio.flip();
        draw();
      };
    }
    draw();
  }

  const RENDERERS = {
    ol_roles: renderOutloopRoles,
    ol_clues: renderOutloopClues,
    ol_vote: renderOutloopVote,
    ol_guess: renderOutloopGuess,
    food_preview: renderFoodPreview,
    food_build: renderFoodBuild,
    food_race: renderFoodRace,
    quiz_try: renderQuizTry,
    quiz_streak: renderQuizStreak,
    quiz_turns: renderQuizTurns,
    mem_match: renderMemoryMatch,
    mem_peek: renderMemoryPeek,
    mem_swap: renderMemorySwap,
    chess_move: renderChessMove,
    chess_promo: renderChessPromo,
    chess_flip: renderChessFlip,
  };

  return {
    mount: function (stepId, container) {
      clearAll();
      if (!container) return;
      const fn = RENDERERS[stepId];
      if (fn) fn(container);
    },
    destroy: clearAll,
  };
})();
