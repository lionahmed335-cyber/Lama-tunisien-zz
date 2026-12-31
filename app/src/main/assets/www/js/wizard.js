/* Reusable Animated Step-by-Step Setup Wizard for All 5 Lamma Games */
window.LammaWizard = (function () {
  function render(opts) {
    const esc = window.LammaStore.escapeHtml;
    const steps = opts.steps || [];
    const total = steps.length;
    const cur = Math.max(0, Math.min(total - 1, opts.step || 0));
    const stepObj = steps[cur];
    const dir = opts.dir === "prev" ? "dir-prev" : "dir-next";
    const pct = total <= 1 ? 100 : Math.round(((cur + 1) / total) * 100);
    const isLast = cur === total - 1;
    const startCls = opts.startClass || "pill-btn teal-pill btn-lively-glow";
    const startLabel = opts.startLabel || "ابدأ اللعب! 🚀";

    const pillsHtml = steps.map(function (s, i) {
      const cls = i < cur ? "done" : (i === cur ? "active" : "");
      return `
        <button type="button" class="wiz-step-pill ${cls}" data-wiz-goto="${i}" aria-label="الخطوة ${i + 1}: ${esc(s.label)}">
          <span class="wiz-step-num">${i < cur ? "✓" : (i + 1)}</span>
          <span class="wiz-step-lbl">${esc(s.label)}</span>
        </button>`;
    }).join("");

    return `
      <div class="stage-container wiz-stage-enter">
        <div class="card-surface wiz-shell" data-wiz-accent="${esc(opts.accent || "teal")}">
          <div class="wiz-top">
            <div class="wiz-progress-track" aria-hidden="true">
              <div class="wiz-progress-fill" style="width:${pct}%"></div>
            </div>
            <div class="wiz-steps-bar" role="tablist" aria-label="خطوات الإعداد">
              ${pillsHtml}
            </div>
          </div>

          <div class="wiz-panel ${dir}">
            <div class="wiz-heading">
              <span class="wiz-icon-orb" aria-hidden="true">${stepObj.icon || "✨"}</span>
              <div class="wiz-heading-text">
                <span class="wiz-step-kicker">الخطوة ${cur + 1} من ${total}</span>
                <h3 class="wiz-title">${esc(stepObj.title)}</h3>
                ${stepObj.subtitle ? `<p class="wiz-subtitle">${esc(stepObj.subtitle)}</p>` : ""}
              </div>
            </div>
            <div class="wiz-body">
              ${stepObj.html}
            </div>
          </div>

          <div class="wiz-nav-row">
            ${cur > 0
              ? `<button type="button" class="pill-btn teal-outline-pill wiz-back-btn" data-wiz-prev="1">رجوع ↩</button>`
              : `<button type="button" class="pill-btn teal-outline-pill wiz-back-btn" data-wiz-home="1">الرئيسية 🏠</button>`
            }
            ${isLast
              ? `<button type="button" id="${esc(opts.startId || "wiz-start")}" class="${startCls} wiz-next-btn">${esc(startLabel)}</button>`
              : `<button type="button" class="pill-btn gold-pill wiz-next-btn" data-wiz-next="1">التالي ➔</button>`
            }
          </div>
        </div>
      </div>`;
  }

  function bind(root, opts) {
    if (!root) return;
    const total = (opts.steps || []).length;
    const cur = opts.step || 0;

    root.querySelectorAll("[data-wiz-goto]").forEach(function (btn) {
      btn.onclick = function () {
        const target = Number(btn.dataset.wizGoto);
        if (target === cur || target < 0 || target >= total) return;
        if (target > cur && opts.canProceed && !opts.canProceed(cur)) return;
        window.LammaAudio.click();
        opts.onStepChange(target, target < cur ? "prev" : "next");
      };
    });

    const prevBtn = root.querySelector("[data-wiz-prev]");
    if (prevBtn) {
      prevBtn.onclick = function () {
        if (cur <= 0) return;
        window.LammaAudio.click();
        opts.onStepChange(cur - 1, "prev");
      };
    }

    const homeBtn = root.querySelector("[data-wiz-home]");
    if (homeBtn && opts.onHome) {
      homeBtn.onclick = function () {
        window.LammaAudio.click();
        opts.onHome();
      };
    }

    const nextBtn = root.querySelector("[data-wiz-next]");
    if (nextBtn) {
      nextBtn.onclick = function () {
        if (opts.canProceed && !opts.canProceed(cur)) return;
        if (cur + 1 < total) {
          window.LammaAudio.flip();
          opts.onStepChange(cur + 1, "next");
        }
      };
    }

    const startBtn = root.querySelector("#" + (opts.startId || "wiz-start"));
    if (startBtn && opts.onStart) {
      startBtn.onclick = opts.onStart;
    }
  }

  return { render: render, bind: bind };
})();
