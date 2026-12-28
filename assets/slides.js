/* ==========================================================================
   國立臺東大學 115 學年度第 2 學期｜個別化教育計畫的理念與實施
   共用投影片互動引擎（純原生 JS，離線可執行）
   ========================================================================== */

(function () {
  "use strict";

  const isDeck = document.body.classList.contains("deck-page");

  /* 柔和鐘聲提醒（Web Audio API） */
  function playSoftChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.22;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.16, start + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.6);
      });
    } catch (e) {}
  }

  /* 1. 自學解答展開盒 */
  function initRevealBoxes() {
    document.querySelectorAll(".reveal-box").forEach((box) => {
      const btn = box.querySelector(".reveal-trigger");
      if (!btn) return;
      const hint = btn.querySelector(".pill-hint");
      const openText = btn.dataset.openText || "收合說明";
      const closedText = btn.dataset.closedText || "展開說明";
      btn.addEventListener("click", () => {
        const isOpen = box.classList.toggle("is-open");
        btn.setAttribute("aria-expanded", String(isOpen));
        if (hint) hint.textContent = isOpen ? openText : closedText;
      });
    });
  }

  /* 2. 現場舉手統計條 */
  function initPolls() {
    document.querySelectorAll(".poll-widget").forEach((widget) => {
      const rows = Array.from(widget.querySelectorAll(".poll-row"));
      const counts = rows.map(() => 0);
      const totalEl = widget.querySelector(".poll-total");
      const resetBtn = widget.querySelector(".poll-reset");

      function render() {
        const total = counts.reduce((a, b) => a + b, 0);
        rows.forEach((row, idx) => {
          const pct = total > 0 ? Math.round((counts[idx] / total) * 100) : 0;
          const bar = row.querySelector(".poll-bar-fill");
          const cnt = row.querySelector(".poll-count");
          if (bar) bar.style.width = pct + "%";
          if (cnt) cnt.textContent = `${counts[idx]} 人 (${pct}%)`;
        });
        if (totalEl) totalEl.textContent = `合計：${total} 人`;
      }

      rows.forEach((row, idx) => {
        row.querySelector(".poll-plus")?.addEventListener("click", () => {
          counts[idx] += 1;
          render();
        });
        row.querySelector(".poll-minus")?.addEventListener("click", () => {
          if (counts[idx] > 0) counts[idx] -= 1;
          render();
        });
      });

      resetBtn?.addEventListener("click", () => {
        counts.fill(0);
        render();
      });
      render();
    });
  }

  /* 3. 互動步驟圖 */
  function initSteppers() {
    document.querySelectorAll(".stepper-wrap").forEach((wrap) => {
      const nodes = Array.from(wrap.querySelectorAll(".step-node"));
      const detailTitle = wrap.querySelector(".stepper-detail-title");
      const detailOwner = wrap.querySelector(".stepper-detail-owner");
      const detailBody = wrap.querySelector(".stepper-detail-body");

      function activate(node) {
        nodes.forEach((n) => n.classList.remove("active"));
        node.classList.add("active");
        if (detailTitle) detailTitle.textContent = node.dataset.title || "";
        if (detailOwner) detailOwner.textContent = node.dataset.owner || "";
        if (detailBody) detailBody.innerHTML = node.dataset.desc || "";
      }

      nodes.forEach((node) => node.addEventListener("click", () => activate(node)));
      if (nodes[0]) activate(nodes[0]);
    });
  }

  /* 4. 比較表遮罩自測模式 */
  function initMaskableTables() {
    document.querySelectorAll(".maskable-table-wrap").forEach((wrap) => {
      const table = wrap.querySelector("table.styled-table");
      const toggleBtn = wrap.querySelector(".btn-toggle-mask");
      const revealAllBtn = wrap.querySelector(".btn-reveal-all");
      if (!table || !toggleBtn) return;

      const cells = Array.from(table.querySelectorAll("td[data-maskable]"));

      cells.forEach((cell) => {
        cell.addEventListener("click", () => {
          if (table.classList.contains("mask-mode")) {
            cell.classList.toggle("unmasked");
          }
        });
      });

      toggleBtn.addEventListener("click", () => {
        const masking = table.classList.toggle("mask-mode");
        cells.forEach((c) => c.classList.remove("unmasked"));
        toggleBtn.textContent = masking ? "結束自測（顯示全部）" : "開啟遮罩自測";
      });

      revealAllBtn?.addEventListener("click", () => {
        table.classList.remove("mask-mode");
        cells.forEach((c) => c.classList.remove("unmasked"));
        toggleBtn.textContent = "開啟遮罩自測";
      });
    });
  }

  /* 5. 自學互動選擇題 */
  function initQuizzes() {
    document.querySelectorAll(".quiz-list").forEach((list) => {
      const items = Array.from(list.querySelectorAll(".quiz-item"));
      const scoreEl = list.parentElement.querySelector(".quiz-score");
      const resetBtn = list.parentElement.querySelector(".quiz-reset");
      const status = items.map(() => null);

      function updateScore() {
        if (!scoreEl) return;
        const answered = status.filter((s) => s !== null).length;
        const correct = status.filter((s) => s === true).length;
        scoreEl.textContent = `作答進度：${answered} / ${items.length} 題（答對 ${correct} 題）`;
      }

      items.forEach((item, qIdx) => {
        const answer = item.dataset.answer;
        const opts = Array.from(item.querySelectorAll(".quiz-opt"));
        const fb = item.querySelector(".quiz-feedback");

        opts.forEach((opt) => {
          opt.addEventListener("click", () => {
            opts.forEach((o) => o.classList.remove("is-correct", "is-wrong"));
            const chosen = opt.dataset.opt;
            if (chosen === answer) {
              opt.classList.add("is-correct");
              status[qIdx] = true;
            } else {
              opt.classList.add("is-wrong");
              const rightOpt = opts.find((o) => o.dataset.opt === answer);
              if (rightOpt) rightOpt.classList.add("is-correct");
              status[qIdx] = false;
            }
            if (fb) fb.classList.add("show");
            updateScore();
          });
        });
      });

      resetBtn?.addEventListener("click", () => {
        status.fill(null);
        items.forEach((item) => {
          item.querySelectorAll(".quiz-opt").forEach((o) => o.classList.remove("is-correct", "is-wrong"));
          item.querySelector(".quiz-feedback")?.classList.remove("show");
        });
        updateScore();
      });
      updateScore();
    });
  }

  /* 6. 頁內嵌入式計時器 */
  function initInlineTimers() {
    document.querySelectorAll(".inline-timer").forEach((box) => {
      const display = box.querySelector(".timer-display");
      const startBtn = box.querySelector(".it-start");
      const resetBtn = box.querySelector(".it-reset");
      const presets = Array.from(box.querySelectorAll(".it-preset"));

      let defaultSec = parseInt(box.dataset.seconds || "900", 10);
      let remaining = defaultSec;
      let timerId = null;

      function fmt(sec) {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
      }
      function render() {
        if (display) display.textContent = fmt(remaining);
      }
      function stop() {
        if (timerId) {
          clearInterval(timerId);
          timerId = null;
        }
        if (startBtn) startBtn.textContent = "開始計時";
      }

      startBtn?.addEventListener("click", () => {
        if (timerId) {
          stop();
          return;
        }
        if (remaining <= 0) remaining = defaultSec;
        startBtn.textContent = "暫停計時";
        timerId = setInterval(() => {
          remaining -= 1;
          render();
          if (remaining <= 0) {
            stop();
            playSoftChime();
          }
        }, 1000);
      });

      resetBtn?.addEventListener("click", () => {
        stop();
        remaining = defaultSec;
        render();
      });

      presets.forEach((btn) => {
        btn.addEventListener("click", () => {
          stop();
          defaultSec = parseInt(btn.dataset.seconds || "300", 10);
          remaining = defaultSec;
          render();
        });
      });

      render();
    });
  }

  /* 7. 課前小問卷網址設定（優先讀取共用 course-config.js；僅本機開啟時顯示編輯框） */
  function initSurveyWidgets() {
    const isLocalHost =
      window.location.protocol === "file:" ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";

    document.querySelectorAll(".survey-widget").forEach((box) => {
      const weekKey = box.dataset.key || "default";
      const storageKey = "iep_survey_url_" + weekKey;
      const inputRow = box.querySelector(".survey-input-row");
      const input = box.querySelector(".survey-url-input");
      const saveBtn = box.querySelector(".survey-save-btn");
      const linkArea = box.querySelector(".survey-link-area");

      const sharedUrl =
        (window.COURSE_CONFIG &&
          window.COURSE_CONFIG.surveys &&
          window.COURSE_CONFIG.surveys[weekKey]) ||
        "";

      function renderUrl(url, isShared) {
        if (!linkArea) return;
        if (url && /^https?:\/\//i.test(url)) {
          linkArea.innerHTML =
            `<a href="${url}" target="_blank" rel="noopener" class="btn-primary" style="display:inline-block;margin-top:8px;">前往填答本週課前小問卷</a>` +
            `<div style="font-size:0.8rem;color:var(--ink-muted);margin-top:5px;word-break:break-all;">${url}</div>`;
        } else if (isLocalHost) {
          linkArea.innerHTML = `<div style="font-size:0.84rem;color:var(--ink-muted);margin-top:6px;">尚未指定表單網址（可於下方暫存於本機，或寫入 <code>assets/course-config.js</code> 同步給全班）。</div>`;
        } else {
          linkArea.innerHTML = `<div style="font-size:0.84rem;color:var(--ink-muted);margin-top:6px;">本週課前小問卷連結將於上課前公告或由教師於課堂現場提供。</div>`;
        }
        if (inputRow && (!isLocalHost || isShared)) {
          inputRow.style.display = "none";
        }
      }

      if (sharedUrl && /^https?:\/\//i.test(sharedUrl)) {
        renderUrl(sharedUrl, true);
        return;
      }

      let localSaved = "";
      if (isLocalHost) {
        try {
          localSaved = localStorage.getItem(storageKey) || "";
          if (input) input.value = localSaved;
        } catch (e) {}
      }
      renderUrl(localSaved, false);

      saveBtn?.addEventListener("click", () => {
        if (!input) return;
        const val = input.value.trim();
        try {
          localStorage.setItem(storageKey, val);
        } catch (e) {}
        renderUrl(val, false);
      });
    });
  }

  /* 首頁模組篩選 */
  function initHubFilters() {
    const btns = Array.from(document.querySelectorAll(".filter-btn"));
    const cards = Array.from(document.querySelectorAll(".week-card"));
    if (!btns.length || !cards.length) return;

    btns.forEach((btn) => {
      btn.addEventListener("click", () => {
        btns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        const target = btn.dataset.filter;
        cards.forEach((card) => {
          const show = target === "all" || card.dataset.module === target;
          card.style.display = show ? "flex" : "none";
        });
      });
    });
  }

  /* 投影片主控 */
  function initDeck() {
    const slides = Array.from(document.querySelectorAll(".slide"));
    if (!slides.length) return;

    const prevBtn = document.getElementById("btnPrev");
    const nextBtn = document.getElementById("btnNext");
    const counterEl = document.getElementById("slideCounter");
    const secNameEl = document.getElementById("slideSectionName");
    const progressEl = document.getElementById("deckProgressBar");

    const notesDrawer = document.getElementById("notesDrawer");
    const notesBody = document.getElementById("notesBody");
    const btnNotes = document.getElementById("btnNotes");
    const btnNotesClose = document.getElementById("btnNotesClose");

    const overviewModal = document.getElementById("overviewModal");
    const overviewGrid = document.getElementById("overviewGrid");
    const btnOverview = document.getElementById("btnOverview");
    const btnOverviewClose = document.getElementById("btnOverviewClose");

    const floatingTimer = document.getElementById("floatingTimer");
    const btnTimer = document.getElementById("btnTimer");
    const btnTimerClose = document.getElementById("btnTimerClose");

    const btnPrint = document.getElementById("btnPrint");
    const btnFullscreen = document.getElementById("btnFullscreen");

    let current = 0;

    if (overviewGrid) {
      overviewGrid.innerHTML = "";
      slides.forEach((s, idx) => {
        const title = s.dataset.title || s.querySelector(".slide-title, .cover-title")?.textContent?.trim() || `第 ${idx + 1} 頁`;
        const sec = s.dataset.section || "";
        const card = document.createElement("button");
        card.type = "button";
        card.className = "ov-card";
        card.innerHTML = `<div class="ov-num">P.${idx + 1}${sec ? "｜" + sec : ""}</div><div class="ov-title">${title}</div>`;
        card.addEventListener("click", () => {
          goTo(idx);
          overviewModal.classList.remove("open");
        });
        overviewGrid.appendChild(card);
      });
    }

    function goTo(index) {
      if (index < 0) index = 0;
      if (index >= slides.length) index = slides.length - 1;
      current = index;

      slides.forEach((s, idx) => {
        s.classList.toggle("active", idx === current);
        if (idx === current) s.scrollTop = 0;
      });

      if (counterEl) counterEl.textContent = `${current + 1} / ${slides.length}`;
      if (secNameEl) {
        const sec = slides[current].dataset.section || "";
        secNameEl.textContent = sec;
        secNameEl.style.display = sec ? "inline-block" : "none";
      }
      if (progressEl) {
        progressEl.style.width = (((current + 1) / slides.length) * 100).toFixed(1) + "%";
      }
      if (prevBtn) prevBtn.disabled = current === 0;
      if (nextBtn) nextBtn.disabled = current === slides.length - 1;

      if (notesBody) {
        const noteEl = slides[current].querySelector(".slide-notes");
        notesBody.innerHTML = noteEl ? noteEl.innerHTML : "本頁無額外補充說明。";
      }

      if (overviewGrid) {
        Array.from(overviewGrid.children).forEach((c, idx) => {
          c.classList.toggle("current", idx === current);
        });
      }

      if (history.replaceState) {
        history.replaceState(null, "", `#slide-${current + 1}`);
      }
    }

    prevBtn?.addEventListener("click", () => goTo(current - 1));
    nextBtn?.addEventListener("click", () => goTo(current + 1));

    function toggleNotes() {
      if (!notesDrawer) return;
      const open = notesDrawer.classList.toggle("open");
      btnNotes?.classList.toggle("active", open);
    }
    btnNotes?.addEventListener("click", toggleNotes);
    btnNotesClose?.addEventListener("click", toggleNotes);

    function toggleOverview() {
      overviewModal?.classList.toggle("open");
    }
    btnOverview?.addEventListener("click", toggleOverview);
    btnOverviewClose?.addEventListener("click", toggleOverview);
    overviewModal?.addEventListener("click", (e) => {
      if (e.target === overviewModal) overviewModal.classList.remove("open");
    });

    /* 懸浮計時器 */
    let ftRemaining = 300;
    let ftDefault = 300;
    let ftInterval = null;
    const ftDisplay = document.getElementById("ftDisplay");
    const ftStart = document.getElementById("ftStart");
    const ftReset = document.getElementById("ftReset");

    function renderFt() {
      if (!ftDisplay) return;
      const m = Math.floor(ftRemaining / 60);
      const s = ftRemaining % 60;
      ftDisplay.textContent = String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
      ftDisplay.classList.toggle("is-urgent", ftRemaining > 0 && ftRemaining <= 30);
    }
    function stopFt() {
      if (ftInterval) {
        clearInterval(ftInterval);
        ftInterval = null;
      }
      if (ftStart) ftStart.textContent = "開始";
    }
    btnTimer?.addEventListener("click", () => {
      if (!floatingTimer) return;
      const open = floatingTimer.classList.toggle("open");
      btnTimer.classList.toggle("active", open);
    });
    btnTimerClose?.addEventListener("click", () => {
      floatingTimer?.classList.remove("open");
      btnTimer?.classList.remove("active");
    });
    floatingTimer?.querySelectorAll("[data-ft-sec]").forEach((b) => {
      b.addEventListener("click", () => {
        stopFt();
        ftDefault = parseInt(b.dataset.ftSec, 10);
        ftRemaining = ftDefault;
        renderFt();
      });
    });
    ftStart?.addEventListener("click", () => {
      if (ftInterval) {
        stopFt();
        return;
      }
      if (ftRemaining <= 0) ftRemaining = ftDefault;
      ftStart.textContent = "暫停";
      ftInterval = setInterval(() => {
        ftRemaining -= 1;
        renderFt();
        if (ftRemaining <= 0) {
          stopFt();
          playSoftChime();
        }
      }, 1000);
    });
    ftReset?.addEventListener("click", () => {
      stopFt();
      ftRemaining = ftDefault;
      renderFt();
    });
    renderFt();

    btnPrint?.addEventListener("click", () => {
      const includeAns = window.confirm("列印或另存 PDF 時，是否一併展開頁面中的參考解答？\n\n・按【確定】：展開解答（適合課後複習）\n・按【取消】：保留空白（適合課堂講義）");
      document.body.classList.toggle("print-with-answers", includeAns);
      window.print();
    });

    function toggleFullscreen() {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    }
    btnFullscreen?.addEventListener("click", toggleFullscreen);

    document.addEventListener("keydown", (e) => {
      const tag = (e.target.tagName || "").toLowerCase();
      if (tag === "input" || tag === "textarea") return;

      if (e.key === "ArrowRight" || e.key === "PageDown" || (e.key === " " && !e.shiftKey)) {
        e.preventDefault();
        goTo(current + 1);
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goTo(current - 1);
      } else if (e.key === "g" || e.key === "G") {
        toggleOverview();
      } else if (e.key === "n" || e.key === "N") {
        toggleNotes();
      } else if (e.key === "t" || e.key === "T") {
        if (floatingTimer) {
          const open = floatingTimer.classList.toggle("open");
          btnTimer?.classList.toggle("active", open);
        }
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      } else if (e.key === "Escape") {
        overviewModal?.classList.remove("open");
        notesDrawer?.classList.remove("open");
        btnNotes?.classList.remove("active");
      }
    });

    let touchStartX = 0;
    let touchStartY = 0;
    document.addEventListener("touchstart", (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }, { passive: true });
    document.addEventListener("touchend", (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) goTo(current + 1);
        else goTo(current - 1);
      }
    }, { passive: true });

    const hashMatch = window.location.hash.match(/^#slide-(\d+)$/);
    const startIdx = hashMatch ? parseInt(hashMatch[1], 10) - 1 : 0;
    goTo(startIdx);
  }

  initRevealBoxes();
  initPolls();
  initSteppers();
  initMaskableTables();
  initQuizzes();
  initInlineTimers();
  initSurveyWidgets();
  initHubFilters();
  if (isDeck) initDeck();
})();
