(() => {
  /* ========================================================================
     Theme Toggle (Light / Dark)
     ======================================================================== */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("ctrlc-theme");

  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    root.setAttribute("data-theme", "dark");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("ctrlc-theme", next);
    });
  }

  /* ========================================================================
     Interactive Chapter 1 Mini-Simulator (Library Of Stacklandia)
     ======================================================================== */
  const GENERATORS = [
    { id: "mouse", name: "Mouse", baseCost: 5, mult: 1.3, baseYield: 0.6 },
    { id: "keyboard", name: "Keyboard", baseCost: 25, mult: 1.32, baseYield: 3 },
    { id: "mech", name: "Mechanical Keyboard", baseCost: 110, mult: 1.34, baseYield: 14 },
    { id: "rgb", name: "RGB Keyboard", baseCost: 420, mult: 1.36, baseYield: 58 }
  ];

  const isApple = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  let shortcutMode = isApple ? "cmd" : "ctrl";
  let lines = 0;
  let linesThisRun = 0;
  let knowledge = 0;
  let overclock = false;
  let copied = false;
  let owned = [0, 0, 0, 0];
  let popTimeout = null;
  let toastTimeout = null;

  const modeTabs = document.querySelectorAll(".mode-tab");
  const modKeyEl = document.getElementById("demo-mod-key");
  const copyBtn = document.getElementById("demo-copy-btn");
  const pasteBtn = document.getElementById("demo-paste-btn");
  const overclockBtn = document.getElementById("demo-overclock-btn");
  const linesEl = document.getElementById("demo-lines");
  const rateEl = document.getElementById("demo-rate");
  const knowledgeEl = document.getElementById("demo-knowledge-tag");
  const popEl = document.getElementById("demo-pop");
  const hintEl = document.getElementById("demo-clipboard-hint");
  const gensWrap = document.getElementById("demo-generators");
  const rewriteBtn = document.getElementById("demo-rewrite-btn");
  const rewriteSubEl = document.getElementById("demo-rewrite-sub");
  const toastEl = document.getElementById("demo-toast");

  function fmt(num) {
    if (num >= 1e6) return (num / 1e6).toFixed(2) + "M";
    if (num >= 1e3) return (num / 1e3).toFixed(2) + "K";
    if (num >= 100) return Math.floor(num).toString();
    if (num >= 10) return num.toFixed(1);
    return num % 1 === 0 ? num.toString() : num.toFixed(1);
  }

  function getMultiplier() {
    const knowledgeMult = 1 + knowledge * 0.05;
    const overclockMult = overclock ? 2 : 1;
    return knowledgeMult * overclockMult;
  }

  function getGenCost(idx) {
    const g = GENERATORS[idx];
    return Math.ceil(g.baseCost * Math.pow(g.mult, owned[idx]));
  }

  function getLinesPerSecond() {
    let raw = 0;
    for (let i = 0; i < GENERATORS.length; i++) {
      raw += owned[i] * GENERATORS[i].baseYield;
    }
    return raw * getMultiplier();
  }

  function getPendingKnowledge() {
    if (linesThisRun < 100) return 0;
    return Math.max(1, Math.floor(Math.sqrt(linesThisRun / 25)));
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.textContent = "";
    }, 2600);
  }

  function flashPop(text) {
    if (!popEl) return;
    popEl.textContent = text;
    popEl.classList.add("show");
    clearTimeout(popTimeout);
    popTimeout = setTimeout(() => {
      popEl.classList.remove("show");
    }, 340);
  }

  function syncModeTabs() {
    modeTabs.forEach((tab) => {
      const active = tab.getAttribute("data-mode") === shortcutMode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
    if (modKeyEl) {
      modKeyEl.textContent = shortcutMode === "cmd" ? "⌘ Cmd" : "Ctrl";
    }
  }

  function doCopy() {
    copied = true;
    renderGame();
  }

  function doPaste() {
    const baseGain = copied ? 2 : 1;
    const gain = baseGain * getMultiplier();
    lines += gain;
    linesThisRun += gain;
    const wasCopied = copied;
    copied = false;
    flashPop(`+${fmt(gain)}`);
    if (!wasCopied && linesThisRun < 15) {
      showToast("Tip: tap C then V for a 2× Stacklandia paste!");
    }
    renderGame();
  }

  function buyGenerator(idx) {
    const cost = getGenCost(idx);
    if (lines < cost) return;
    lines -= cost;
    owned[idx] += 1;
    showToast(`Bought ${GENERATORS[idx].name} (×${owned[idx]})`);
    renderGame();
  }

  function doRewrite() {
    const gain = getPendingKnowledge();
    if (gain <= 0) return;
    knowledge += gain;
    lines = 0;
    linesThisRun = 0;
    owned = [0, 0, 0, 0];
    copied = false;
    showToast(`Rewrote codebase · +${gain} Knowledge (+${gain * 5}% speed)`);
    renderGame();
  }

  function buildGeneratorRows() {
    if (!gensWrap) return;
    gensWrap.innerHTML = GENERATORS.map(
      (g, idx) => `
      <div class="gen-tile" data-gen-tile="${idx}">
        <div class="gen-info">
          <div class="gen-name-row">
            <span class="gen-name">${g.name}</span>
            <span class="gen-count" data-gen-count="${idx}">×0</span>
          </div>
          <span class="gen-yield" data-gen-yield="${idx}">+${g.baseYield}/s each</span>
        </div>
        <button type="button" class="gen-buy-btn" data-gen-buy="${idx}" disabled>${g.baseCost} L</button>
      </div>
    `
    ).join("");

    gensWrap.querySelectorAll("[data-gen-buy]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-gen-buy"));
        buyGenerator(idx);
      });
    });
  }

  function renderGame() {
    const mult = getMultiplier();
    const lps = getLinesPerSecond();

    if (linesEl) linesEl.textContent = fmt(lines);
    if (rateEl) rateEl.textContent = `${fmt(lps)}/s`;
    if (knowledgeEl) {
      knowledgeEl.textContent = `Knowledge: ${knowledge} (+${knowledge * 5}%)`;
    }

    if (overclockBtn) {
      overclockBtn.classList.toggle("active", overclock);
      overclockBtn.setAttribute("aria-pressed", String(overclock));
      overclockBtn.textContent = overclock ? "Overclock: 2×" : "Overclock: Off";
    }

    if (copyBtn) copyBtn.classList.toggle("is-primed", copied);
    if (pasteBtn) pasteBtn.classList.toggle("is-ready", copied);

    if (hintEl) {
      if (copied) {
        hintEl.innerHTML = `Snippet copied! Tap <strong>V</strong> to paste <strong>+${fmt(2 * mult)}</strong> lines`;
      } else {
        const modLabel = shortcutMode === "cmd" ? "Cmd" : "Ctrl";
        hintEl.innerHTML = `Tap <strong>C</strong> → <strong>V</strong> for 2× paste (or use ${modLabel}+C / V)`;
      }
    }

    for (let i = 0; i < GENERATORS.length; i++) {
      const cost = getGenCost(i);
      const canAfford = lines >= cost;
      const tile = gensWrap?.querySelector(`[data-gen-tile="${i}"]`);
      const countEl = gensWrap?.querySelector(`[data-gen-count="${i}"]`);
      const yieldEl = gensWrap?.querySelector(`[data-gen-yield="${i}"]`);
      const buyEl = gensWrap?.querySelector(`[data-gen-buy="${i}"]`);

      if (tile) tile.classList.toggle("can-afford", canAfford);
      if (countEl) countEl.textContent = `×${owned[i]}`;
      if (yieldEl) {
        const eachYield = GENERATORS[i].baseYield * mult;
        yieldEl.textContent = `+${fmt(eachYield)}/s each`;
      }
      if (buyEl) {
        buyEl.textContent = `${fmt(cost)} L`;
        buyEl.disabled = !canAfford;
      }
    }

    const pendingK = getPendingKnowledge();
    if (rewriteBtn && rewriteSubEl) {
      rewriteBtn.disabled = pendingK <= 0;
      rewriteSubEl.textContent =
        pendingK > 0 ? `+${pendingK} Knowledge` : `Reach 100 lines (${Math.min(100, Math.floor(linesThisRun))}/100)`;
    }
  }

  modeTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      shortcutMode = tab.getAttribute("data-mode");
      syncModeTabs();
      renderGame();
    });
  });

  if (copyBtn) copyBtn.addEventListener("click", doCopy);
  if (pasteBtn) pasteBtn.addEventListener("click", doPaste);
  if (rewriteBtn) rewriteBtn.addEventListener("click", doRewrite);

  if (overclockBtn) {
    overclockBtn.addEventListener("click", () => {
      overclock = !overclock;
      showToast(overclock ? "Overclock active · All yields 2×" : "Overclock turned off");
      renderGame();
    });
  }

  // Real keyboard support for Ctrl/Cmd + C and Ctrl/Cmd + V when user isn't selecting text
  document.addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    const selection = window.getSelection ? window.getSelection().toString() : "";
    if (selection) return;

    const key = e.key.toLowerCase();
    if (key === "c") {
      e.preventDefault();
      doCopy();
    } else if (key === "v") {
      e.preventDefault();
      doPaste();
    }
  });

  buildGeneratorRows();
  syncModeTabs();
  renderGame();

  // Smooth 10Hz idle tick loop
  setInterval(() => {
    const lps = getLinesPerSecond();
    if (lps > 0) {
      const delta = lps * 0.1;
      lines += delta;
      linesThisRun += delta;
      renderGame();
    }
  }, 100);

  /* ========================================================================
     Vignette 1: Interactive Slack-Style Opening Chat (#introduction)
     Real opening lines from StoryPointManager.dart
     ======================================================================== */
  const CHAT_SCRIPT = [
    { who: "boss", name: "Bossman", time: "9:01 AM", text: "Hey, I need you to do something for me." },
    { who: "you", name: "You", time: "9:01 AM", text: "What?" },
    { who: "boss", name: "Bossman", time: "9:02 AM", text: "My dev just quit. I need you to manage the website." },
    { who: "you", name: "You", time: "9:02 AM", text: "But I don't know anything about coding." },
    { who: "boss", name: "Bossman", time: "9:02 AM", text: "Neither do I. Just search it up online." },
    {
      who: "boss",
      name: "Bossman",
      time: "9:03 AM",
      text: "I think there's a website the previous dev used. I think it was called stacklandia.com. See if it helps."
    }
  ];

  let chatVisibleCount = 3;
  const chatFeedEl = document.getElementById("chat-feed");
  const chatStepEl = document.getElementById("chat-step");
  const chatNextBtn = document.getElementById("chat-next-btn");
  const chatResetBtn = document.getElementById("chat-reset-btn");

  function renderChat() {
    if (!chatFeedEl) return;
    const visible = CHAT_SCRIPT.slice(0, chatVisibleCount);
    chatFeedEl.innerHTML = visible
      .map(
        (m) => `
      <div class="chat-msg">
        <div class="chat-avatar ${m.who === "boss" ? "is-boss" : "is-you"}" aria-hidden="true">
          ${m.who === "boss" ? "B" : "Y"}
        </div>
        <div class="chat-body">
          <div class="chat-meta">
            <span class="chat-author">${m.name}</span>
            <span class="chat-time">${m.time}</span>
          </div>
          <p class="chat-text">${m.text}</p>
        </div>
      </div>
    `
      )
      .join("");
    chatFeedEl.scrollTop = chatFeedEl.scrollHeight;

    if (chatStepEl) {
      chatStepEl.textContent = `${chatVisibleCount} / ${CHAT_SCRIPT.length}`;
    }
    if (chatNextBtn) {
      chatNextBtn.textContent =
        chatVisibleCount < CHAT_SCRIPT.length ? "Next message" : "Start Chapter 1 ↑";
    }
  }

  if (chatNextBtn) {
    chatNextBtn.addEventListener("click", () => {
      if (chatVisibleCount < CHAT_SCRIPT.length) {
        chatVisibleCount += 1;
        renderChat();
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  if (chatResetBtn) {
    chatResetBtn.addEventListener("click", () => {
      chatVisibleCount = 1;
      renderChat();
    });
  }

  renderChat();

  /* ========================================================================
     Vignette 3: Completion Tokens & Difficulty Selector
     ======================================================================== */
  const DIFF_DATA = {
    1: {
      tokens: "1.00",
      boost: "1.25×",
      width: "26%",
      note: "Baseline clear earns your first Primary Token for this chapter."
    },
    2: {
      tokens: "2.00",
      boost: "1.62×",
      width: "48%",
      note: "Each chapter's token boosts stack multiplicatively across the campaign."
    },
    4: {
      tokens: "3.00",
      boost: "2.38×",
      width: "72%",
      note: "Higher difficulty scales requirements—and accelerates every other chapter."
    },
    8: {
      tokens: "4.00",
      boost: "3.64×",
      width: "96%",
      note: "Chase faster completion times and push deep into high-difficulty runs."
    }
  };

  const diffBtns = document.querySelectorAll(".vig-diff-btn");
  const vigTokensVal = document.getElementById("vig-tokens-val");
  const vigBoostVal = document.getElementById("vig-boost-val");
  const vigTokenBar = document.getElementById("vig-token-bar");
  const vigTokenNote = document.getElementById("vig-token-note");

  diffBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const diff = btn.getAttribute("data-diff");
      const info = DIFF_DATA[diff];
      if (!info) return;
      diffBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      if (vigTokensVal) vigTokensVal.textContent = info.tokens;
      if (vigBoostVal) vigBoostVal.textContent = info.boost;
      if (vigTokenBar) vigTokenBar.style.width = info.width;
      if (vigTokenNote) vigTokenNote.textContent = info.note;
    });
  });

  /* ========================================================================
     Campaign Acts & Chapters Directory
     Matches ChaptersDisplay.dart & GameStateManager.dart (spoiler-light)
     ======================================================================== */
  const ACTS = {
    1: {
      title: "Act 1: Humble Beginnings",
      span: "Chapters 1 – 3",
      summary:
        "Thrown into the deep end after the only developer quits, you learn to copy-paste your way up the ladder—from frantic Stacklandia searches to managing a growing team and yak-shaving infrastructure.",
      chapters: [
        {
          num: "Chapter 1",
          name: "Library Of Stacklandia",
          mech: "Rewrite & New Project",
          blurb: "Master Ctrl/Cmd + C & V, buy keyboards, unlock automation, and earn Knowledge."
        },
        {
          num: "Chapter 2",
          name: "Calling Yourself Agile Over Being Agile",
          mech: "Promotions & Story Points",
          blurb: "Train new hires, juggle sprint ceremonies, and meet an ambitious cloud executive."
        },
        {
          num: "Chapter 3",
          name: "Embrace The Yak Shave",
          mech: "Multi-Track Resets",
          blurb: "Fix one small bug by rebuilding five dependencies in a row—and realize it's time to move on."
        }
      ]
    },
    2: {
      title: "Act 2: Striking Out",
      span: "Chapters 4 – 8",
      summary:
        "You leave to launch your own startup. Raise funding rounds, wrestle compounding tech debt, pick an open-source license, and learn firsthand why Relentless Web Services earned its name.",
      chapters: [
        {
          num: "Chapter 4",
          name: "Unicorns Don't Exist",
          mech: "Seed → Series C",
          blurb: "Pitch angels and VCs across escalating funding rounds to keep the runway alive."
        },
        {
          num: "Chapter 5",
          name: "Recurse, Recurse, Recurse",
          mech: "Reorg & Deploy",
          blurb: "Balance rapid shipping against mounting technical debt before the codebase collapses."
        },
        {
          num: "Chapter 6",
          name: "Free As In Beer",
          mech: "Git Rebase & Conferences",
          blurb: "Adopt the Standard Public License and build an open-source community around your product."
        },
        {
          num: "Chapter 7",
          name: "TL;DR",
          mech: "High-Stakes Rewrite",
          blurb: "Read the fine print when a tech giant clones your work and tests your survival."
        },
        {
          num: "Chapter 8",
          name: "Glory To The Coming Age Of Free Software",
          mech: "Liquidate & Buy Shares",
          blurb: "A corporate showdown that changes everything you thought you owned."
        }
      ]
    },
    3: {
      title: "Act 3: Fall From Grace",
      span: "Chapters 9 – 11",
      summary:
        "Starting back from the bottom, you cross paths with Leignis and dig into the history of free software—uncovering how an idealistic movement took a far darker turn.",
      chapters: [
        {
          num: "Chapter 9",
          name: "Tivoization",
          mech: "Rebuild & New Project",
          blurb: "Rebuild your career from scratch and uncover the origins of a looming license shift."
        },
        {
          num: "Chapter 10",
          name: "LNU/Leinix",
          mech: "Upgrade Kernel & Refactor",
          blurb: "Step back in time to witness the birth of the kernel that powered the modern web."
        },
        {
          num: "Chapter 11",
          name: "Or Any Later Version",
          mech: "Tiered Recruitment",
          blurb: "See how three quiet words in a software license set the stage for The Great Reset."
        }
      ]
    },
    4: {
      title: "Act 4: The Price of Progress",
      span: "Chapters 12 – 14",
      summary:
        "With the clock ticking on a sweeping license takeover, your team races to research an alternative and architect a clean-room microkernel before the ecosystem locks down.",
      chapters: [
        {
          num: "Chapter 12",
          name: "The Great Reset",
          mech: "Record Research",
          blurb: "Piece together the full plan behind SPL 4 and rally allies to stop it."
        },
        {
          num: "Chapter 13",
          name: "Best Laid Plans Of Devs And Managers",
          mech: "Sprint Meetings & Research",
          blurb: "Coordinate ambitious research tracks while deadlines close in fast."
        },
        {
          num: "Chapter 14",
          name: "Return Of The Mach",
          mech: "Rewrite In Rust & Shims",
          blurb: "Build a brand-new microkernel from first principles and optimize every layer."
        }
      ]
    },
    5: {
      title: "Act 5: Freax",
      span: "Chapters 15 – 16+",
      summary:
        "The endgame arrives. Maintain user-space compatibility, win hardware and industry adoption, and fight for the future of open software—with new finale chapters actively in development.",
      chapters: [
        {
          num: "Chapter 15",
          name: "We Don't Break User Space",
          mech: "Merge & Make Release",
          blurb: "Bridge legacy software onto your new kernel without breaking everything people rely on."
        },
        {
          num: "Chapter 16",
          name: "You'll Own Nothing And You'll Be Happy",
          mech: "Ecosystem Mapping",
          blurb: "Win over hardware makers and companies as the industry chooses sides."
        },
        {
          num: "Upcoming",
          name: "Act 5 Finale Chapters",
          mech: "In Active Development",
          blurb: "The closing chapters of the Freax arc are currently being built and shipped in free updates."
        }
      ]
    }
  };

  const actTabs = document.querySelectorAll(".act-tab");
  const actPanel = document.getElementById("act-panel");

  function renderAct(actNum) {
    if (!actPanel) return;
    const act = ACTS[actNum];
    if (!act) return;

    actPanel.innerHTML = `
      <div class="act-head">
        <h3 class="act-title">${act.title}</h3>
        <span class="act-span">${act.span}</span>
      </div>
      <p class="act-summary">${act.summary}</p>
      <div class="chapters-grid">
        ${act.chapters
          .map(
            (ch) => `
          <article class="chapter-card">
            <div class="chapter-card-top">
              <span class="chapter-num">${ch.num}</span>
              <span class="chapter-mech">${ch.mech}</span>
            </div>
            <div class="chapter-name">${ch.name}</div>
            <p class="chapter-blurb">${ch.blurb}</p>
          </article>
        `
          )
          .join("")}
      </div>
    `;
  }

  actTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      actTabs.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderAct(btn.getAttribute("data-act"));
    });
  });

  renderAct("1");
})();
