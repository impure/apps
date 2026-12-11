(() => {
  /* ========================================================================
     Theme Toggle (Light / Dark)
     ======================================================================== */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("litany-theme");

  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    root.setAttribute("data-theme", "dark");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("litany-theme", next);
    });
  }

  /* ========================================================================
     Interactive Litany Flashcard Demo
     Demonstrates real i + 1 sentence progression and word-level SRS.
     ======================================================================== */
  const DEMO_DECKS = {
    es: {
      name: "Spanish",
      speechLang: "es-ES",
      cards: [
        {
          english: "I know.",
          note: "Short foundation card — teaches the high-frequency verb “sé”.",
          tokens: [
            { text: "Lo", meaning: "it", status: "known", rank: "#12" },
            { text: "sé.", meaning: "I know (saber)", status: "new", rank: "#184" }
          ]
        },
        {
          english: "I know that you're right.",
          note: "“sé” is now known; only “razón” is introduced as i + 1.",
          tokens: [
            { text: "Sé", meaning: "I know", status: "known", rank: "#184" },
            { text: "que", meaning: "that", status: "known", rank: "#3" },
            { text: "tienes", meaning: "you have", status: "known", rank: "#95" },
            { text: "razón.", meaning: "reason / right", status: "new", rank: "#412" }
          ]
        },
        {
          english: "I don't know why she said that.",
          note: "Builds naturally on familiar words while introducing “dijo”.",
          tokens: [
            { text: "No", meaning: "not", status: "known", rank: "#5" },
            { text: "sé", meaning: "I know", status: "known", rank: "#184" },
            { text: "por", meaning: "for / why", status: "known", rank: "#14" },
            { text: "qué", meaning: "what / why", status: "known", rank: "#19" },
            { text: "dijo", meaning: "he/she said (decir)", status: "new", rank: "#268" },
            { text: "eso.", meaning: "that", status: "known", rank: "#52" }
          ]
        }
      ]
    },
    fr: {
      name: "French",
      speechLang: "fr-FR",
      cards: [
        {
          english: "I know.",
          note: "Clean opener introducing the high-frequency verb “sais”.",
          tokens: [
            { text: "Je", meaning: "I", status: "known", rank: "#4" },
            { text: "sais.", meaning: "know (savoir)", status: "new", rank: "#142" }
          ]
        },
        {
          english: "I know what you want.",
          note: "Reuses “Je sais” in context and introduces “veux”.",
          tokens: [
            { text: "Je", meaning: "I", status: "known", rank: "#4" },
            { text: "sais", meaning: "know", status: "known", rank: "#142" },
            { text: "ce", meaning: "this / what", status: "known", rank: "#16" },
            { text: "que", meaning: "that / what", status: "known", rank: "#7" },
            { text: "tu", meaning: "you", status: "known", rank: "#11" },
            { text: "veux.", meaning: "want (vouloir)", status: "new", rank: "#205" }
          ]
        },
        {
          english: "I don't know where he is going.",
          note: "Adds negation and introduces “où” without overwhelming you.",
          tokens: [
            { text: "Je", meaning: "I", status: "known", rank: "#4" },
            { text: "ne", meaning: "not (part 1)", status: "known", rank: "#10" },
            { text: "sais", meaning: "know", status: "known", rank: "#142" },
            { text: "pas", meaning: "not (part 2)", status: "known", rank: "#8" },
            { text: "où", meaning: "where", status: "new", rank: "#163" },
            { text: "il", meaning: "he", status: "known", rank: "#6" },
            { text: "va.", meaning: "is going (aller)", status: "known", rank: "#74" }
          ]
        }
      ]
    },
    de: {
      name: "German",
      speechLang: "de-DE",
      cards: [
        {
          english: "I know.",
          note: "Introduces “weiß” from the verb wissen.",
          tokens: [
            { text: "Ich", meaning: "I", status: "known", rank: "#3" },
            { text: "weiß.", meaning: "know (wissen)", status: "new", rank: "#138" }
          ]
        },
        {
          english: "I know what you mean.",
          note: "Only “meinst” is new — every other word is already familiar.",
          tokens: [
            { text: "Ich", meaning: "I", status: "known", rank: "#3" },
            { text: "weiß,", meaning: "know", status: "known", rank: "#138" },
            { text: "was", meaning: "what", status: "known", rank: "#24" },
            { text: "du", meaning: "you", status: "known", rank: "#13" },
            { text: "meinst.", meaning: "mean (meinen)", status: "new", rank: "#389" }
          ]
        },
        {
          english: "I don't know when he's coming.",
          note: "Reinforces subordinate word order while introducing “wann”.",
          tokens: [
            { text: "Ich", meaning: "I", status: "known", rank: "#3" },
            { text: "weiß", meaning: "know", status: "known", rank: "#138" },
            { text: "nicht,", meaning: "not", status: "known", rank: "#6" },
            { text: "wann", meaning: "when", status: "new", rank: "#214" },
            { text: "er", meaning: "he", status: "known", rank: "#12" },
            { text: "kommt.", meaning: "comes (kommen)", status: "known", rank: "#119" }
          ]
        }
      ]
    },
    zh: {
      name: "Mandarin",
      speechLang: "zh-CN",
      cards: [
        {
          english: "I know.",
          pinyin: "wǒ zhīdào.",
          note: "Includes optional Pinyin toggle and segmented word chips.",
          tokens: [
            { text: "我", meaning: "I (wǒ)", status: "known", rank: "#2" },
            { text: "知道。", meaning: "know (zhīdào)", status: "new", rank: "#64" }
          ]
        },
        {
          english: "I know what you're saying.",
          pinyin: "wǒ zhīdào nǐ zài shuō shénme.",
          note: "Reuses “知道” and introduces “什么” (what) in natural speech.",
          tokens: [
            { text: "我", meaning: "I (wǒ)", status: "known", rank: "#2" },
            { text: "知道", meaning: "know (zhīdào)", status: "known", rank: "#64" },
            { text: "你", meaning: "you (nǐ)", status: "known", rank: "#5" },
            { text: "在", meaning: "in progress (zài)", status: "known", rank: "#8" },
            { text: "说", meaning: "speak/say (shuō)", status: "known", rank: "#29" },
            { text: "什么。", meaning: "what (shénme)", status: "new", rank: "#43" }
          ]
        },
        {
          english: "I don't know when he's coming.",
          pinyin: "wǒ bù zhīdào tā shénme shíhou lái.",
          note: "Pairs “什么” with “时候” so compound phrases click naturally.",
          tokens: [
            { text: "我", meaning: "I (wǒ)", status: "known", rank: "#2" },
            { text: "不", meaning: "not (bù)", status: "known", rank: "#4" },
            { text: "知道", meaning: "know (zhīdào)", status: "known", rank: "#64" },
            { text: "他", meaning: "he (tā)", status: "known", rank: "#9" },
            { text: "什么", meaning: "what (shénme)", status: "known", rank: "#43" },
            { text: "时候", meaning: "time / when (shíhou)", status: "new", rank: "#117" },
            { text: "来。", meaning: "come (lái)", status: "known", rank: "#34" }
          ]
        }
      ]
    }
  };

  const RATING_MESSAGES = {
    again: "Reset · Reappears in this session",
    hard: "Words boosted · Next review ~2d",
    good: "Words boosted · Next review ~4d",
    easy: "Mastery jumped · Next review ~9d"
  };

  let currentLang = "es";
  let cardIndex = 0;
  let revealed = false;
  let blurred = false;
  let selectedTokenIdx = null;
  let toastTimeout = null;

  const langTabs = document.querySelectorAll(".lang-tab");
  const dotsWrap = document.getElementById("demo-dots");
  const counterEl = document.getElementById("demo-counter");
  const blurBtn = document.getElementById("demo-blur-btn");
  const speakBtn = document.getElementById("demo-speak-btn");
  const tokensWrap = document.getElementById("demo-tokens");
  const pinyinEl = document.getElementById("demo-pinyin");
  const inspectorEl = document.getElementById("demo-inspector");
  const answerPanel = document.getElementById("demo-answer");
  const toastEl = document.getElementById("demo-toast");

  function speakCurrentPhrase() {
    const deck = DEMO_DECKS[currentLang];
    const card = deck.cards[cardIndex];
    const text = card.tokens.map((t) => t.text).join(currentLang === "zh" ? "" : " ");

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = deck.speechLang;
      utter.rate = 0.94;
      window.speechSynthesis.speak(utter);
    } else {
      showToast("Audio playback uses device TTS inside Litany.");
    }
  }

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.textContent = "";
    }, 2800);
  }

  function renderInspector(card) {
    if (!inspectorEl) return;
    if (selectedTokenIdx === null) {
      inspectorEl.innerHTML = `<span class="inspector-hint">Tap any word to inspect meaning &amp; rank</span>`;
      return;
    }

    const token = card.tokens[selectedTokenIdx];
    const badgeLabel = token.status === "new" ? `NEW · ${token.rank}` : `KNOWN · ${token.rank}`;
    inspectorEl.innerHTML = `
      <div class="inspector-left">
        <span class="inspector-word">${token.text}</span>
        <span class="inspector-meaning">→ ${token.meaning}</span>
      </div>
      <span class="inspector-badge">${badgeLabel}</span>
    `;
  }

  function renderDemo() {
    const deck = DEMO_DECKS[currentLang];
    const card = deck.cards[cardIndex];

    if (counterEl) {
      counterEl.textContent = `${deck.name} · ${cardIndex + 1}/${deck.cards.length}`;
    }

    if (dotsWrap) {
      dotsWrap.innerHTML = deck.cards
        .map((_, i) => {
          const cls = i < cardIndex ? "done" : i === cardIndex ? "current" : "";
          return `<span class="p-dot ${cls}"></span>`;
        })
        .join("");
    }

    if (blurBtn) {
      blurBtn.classList.toggle("active", blurred);
      blurBtn.setAttribute("aria-pressed", String(blurred));
      blurBtn.textContent = blurred ? "Blur: On" : "Blur: Off";
    }

    if (tokensWrap) {
      const shouldBlur = blurred && !revealed;
      tokensWrap.classList.toggle("is-blurred", shouldBlur);
      tokensWrap.innerHTML = "";
      card.tokens.forEach((token, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "word-chip";
        if (token.status === "new") btn.classList.add("is-new");
        if (selectedTokenIdx === idx) btn.classList.add("is-selected");
        btn.textContent = token.text;
        btn.addEventListener("click", () => {
          if (blurred && !revealed) {
            blurred = false;
            renderDemo();
            return;
          }
          selectedTokenIdx = selectedTokenIdx === idx ? null : idx;
          renderDemo();
        });
        tokensWrap.appendChild(btn);
      });
    }

    if (pinyinEl) {
      if (card.pinyin) {
        pinyinEl.hidden = false;
        pinyinEl.textContent = card.pinyin;
      } else {
        pinyinEl.hidden = true;
      }
    }

    renderInspector(card);

    if (answerPanel) {
      if (!revealed) {
        answerPanel.innerHTML = `
          <div class="answer-translation">
            <div class="answer-label">Active Recall</div>
            <p class="answer-text" style="opacity:0.45">Think of the English meaning…</p>
            <p class="answer-note">Highlighted word is your single new <strong>i + 1</strong> word.</p>
          </div>
          <button type="button" class="reveal-btn" id="demo-reveal-btn">Show Translation</button>
        `;
        const revealBtn = document.getElementById("demo-reveal-btn");
        if (revealBtn) {
          revealBtn.addEventListener("click", () => {
            revealed = true;
            renderDemo();
          });
        }
      } else {
        answerPanel.innerHTML = `
          <div class="answer-translation">
            <div class="answer-label">Translation</div>
            <p class="answer-text">${card.english}</p>
            <p class="answer-note">${card.note}</p>
          </div>
          <div class="srs-buttons" role="group" aria-label="Rate how well you remembered this phrase">
            <button type="button" class="srs-btn srs-again" data-rate="again">Again<span>&lt;1m</span></button>
            <button type="button" class="srs-btn srs-hard" data-rate="hard">Hard<span>2d</span></button>
            <button type="button" class="srs-btn srs-good" data-rate="good">Good<span>4d</span></button>
            <button type="button" class="srs-btn srs-easy" data-rate="easy">Easy<span>9d</span></button>
          </div>
        `;
        answerPanel.querySelectorAll(".srs-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const rate = btn.getAttribute("data-rate");
            showToast(RATING_MESSAGES[rate] || "Scheduled!");
            revealed = false;
            selectedTokenIdx = null;
            cardIndex = (cardIndex + 1) % deck.cards.length;
            renderDemo();
          });
        });
      }
    }
  }

  langTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      langTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      currentLang = tab.getAttribute("data-lang");
      cardIndex = 0;
      revealed = false;
      selectedTokenIdx = null;
      if (toastEl) toastEl.textContent = "";
      renderDemo();
    });
  });

  if (blurBtn) {
    blurBtn.addEventListener("click", () => {
      blurred = !blurred;
      renderDemo();
    });
  }

  if (speakBtn) {
    speakBtn.addEventListener("click", speakCurrentPhrase);
  }

  renderDemo();

  /* ========================================================================
     Supported Languages Directory (Matches lib/Data/LanguagePairHolder.dart)
     ======================================================================== */
  const LANGUAGES = {
    fromEnglish: [
      { flag: "🇪🇸", name: "Spanish", sub: "Español" },
      { flag: "🇫🇷", name: "French", sub: "Français" },
      { flag: "🇩🇪", name: "German", sub: "Deutsch" },
      { flag: "🇮🇹", name: "Italian", sub: "Italiano" },
      { flag: "🇨🇳", name: "Chinese (Mandarin)", sub: "Simplified + Pinyin" },
      { flag: "🇸🇪", name: "Swedish", sub: "Svenska" },
      { flag: "🇫🇮", name: "Finnish", sub: "Suomi" },
      { flag: "🇰🇷", name: "Korean", sub: "한국어" },
      { flag: "🇧🇷", name: "Portuguese", sub: "Brazilian" },
      { flag: "🇳🇱", name: "Dutch", sub: "Nederlands" },
      { flag: "🇵🇱", name: "Polish", sub: "Polski" },
      { flag: "🇳🇴", name: "Norwegian", sub: "Bokmål" },
      { flag: "🇩🇰", name: "Danish", sub: "Dansk" },
      { flag: "🇹🇷", name: "Turkish", sub: "Türkçe" },
      { flag: "🇷🇺", name: "Russian", sub: "Русский", beta: true },
      { flag: "🇺🇦", name: "Ukrainian", sub: "Українська", beta: true },
      { flag: "🇯🇵", name: "Japanese", sub: "日本語", beta: true },
      { flag: "🇮🇸", name: "Icelandic", sub: "Íslenska", beta: true }
    ],
    toEnglish: [
      { flag: "🇪🇸", name: "From Spanish", sub: "Aprender inglés" },
      { flag: "🇫🇷", name: "From French", sub: "Apprendre l'anglais" },
      { flag: "🇩🇪", name: "From German", sub: "Englisch lernen" },
      { flag: "🇮🇹", name: "From Italian", sub: "Imparare l'inglese" },
      { flag: "🇷🇺", name: "From Russian", sub: "Изучать английский" },
      { flag: "🇭🇺", name: "From Hungarian", sub: "Angol tanulás" }
    ]
  };

  const langGrid = document.getElementById("languages-grid");
  const langDirTabs = document.querySelectorAll(".lang-dir-tab");

  function renderLanguages(group) {
    if (!langGrid) return;
    const list = LANGUAGES[group] || [];
    langGrid.innerHTML = list
      .map(
        (lang) => `
      <div class="lang-pill">
        <div class="lang-pill-main">
          <span class="lang-flag" aria-hidden="true">${lang.flag}</span>
          <div>
            <span class="lang-name">${lang.name}</span>
            <span class="lang-sub">${lang.sub}</span>
          </div>
        </div>
        ${lang.beta ? '<span class="lang-beta">Beta</span>' : ""}
      </div>
    `
      )
      .join("");
  }

  langDirTabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      langDirTabs.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      renderLanguages(btn.getAttribute("data-group"));
    });
  });

  renderLanguages("fromEnglish");

  /* ========================================================================
     Feature Vignettes (Interactive Blur Preview + Heatmap Grid)
     ======================================================================== */
  const vigBlurToggle = document.getElementById("vig-blur-toggle");
  const vigBlurCard = document.getElementById("vig-blur-card");
  const vigBlurPhrase = document.getElementById("vig-blur-phrase");
  const vigBlurHint = document.getElementById("vig-blur-hint");
  let vigBlurred = true;

  function syncVigBlur() {
    if (!vigBlurToggle || !vigBlurPhrase || !vigBlurHint) return;
    vigBlurToggle.classList.toggle("is-on", vigBlurred);
    vigBlurToggle.setAttribute("aria-pressed", String(vigBlurred));
    vigBlurPhrase.classList.toggle("is-blurred", vigBlurred);
    vigBlurHint.textContent = vigBlurred ? "Tap to unblur" : "Tap to blur again";
  }

  if (vigBlurToggle) {
    vigBlurToggle.addEventListener("click", () => {
      vigBlurred = !vigBlurred;
      syncVigBlur();
    });
  }

  if (vigBlurCard) {
    vigBlurCard.addEventListener("click", () => {
      vigBlurred = !vigBlurred;
      syncVigBlur();
    });
  }

  document.querySelectorAll(".vig-speed-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".vig-speed-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
    });
  });

  const heatmapEl = document.getElementById("vig-heatmap");
  if (heatmapEl) {
    // 5 rows x 16 cols realistic daily review pattern (ending on a 19-day streak)
    const levels = [
      0, 1, 2, 1, 0, 2, 3, 2, 1, 0, 1, 2, 3, 2, 3, 4,
      1, 2, 3, 2, 1, 1, 2, 0, 2, 3, 2, 1, 2, 4, 3, 3,
      0, 1, 1, 3, 2, 0, 1, 2, 3, 2, 2, 3, 4, 3, 2, 4,
      2, 3, 2, 1, 0, 2, 3, 4, 2, 1, 3, 2, 3, 3, 4, 3,
      1, 0, 2, 2, 1, 3, 2, 1, 2, 3, 4, 3, 2, 4, 3, 4
    ];
    heatmapEl.innerHTML = levels
      .map((lvl) => `<span class="hm-cell${lvl ? ` l${lvl}` : ""}"></span>`)
      .join("");
  }
})();
