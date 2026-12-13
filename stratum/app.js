(() => {
  /* ========================================================================
     Theme Toggle (Light / Dark)
     ======================================================================== */
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const savedTheme = localStorage.getItem("stratum-theme");

  if (savedTheme === "dark" || savedTheme === "light") {
    root.setAttribute("data-theme", savedTheme);
  } else if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    root.setAttribute("data-theme", "dark");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      localStorage.setItem("stratum-theme", next);
    });
  }

  /* ========================================================================
     Interactive Hero Reader Simulator
     ======================================================================== */
  const STORIES = {
    article: {
      accent: "#e85d04",
      favicon: "B",
      source: "Bytecraft Journal",
      time: "14m ago · 4 min read",
      badge: "RSS",
      headline: "Why Local-First Apps Feel Instant",
      excerpt: [
        "Most modern apps wait on a network round-trip before showing your own data. When everything starts from a local SQLite database...",
        "__TRUNCATED__"
      ],
      fullText: [
        "Most modern apps wait on a network round-trip before showing your own data. When everything starts from a local SQLite database, opening a feed or searching your archive takes milliseconds—even on a flight.",
        "Sync happens quietly in the background while you read. Combined with on-device image caching, your reading list stays crisp and responsive whether you have five bars or none at all."
      ],
      aiTitle: "AI Article Summary",
      aiText:
        "Local-first apps render directly from on-device storage instead of blocking on server requests, eliminating loading spinners and making offline reading seamless while syncing changes in the background.",
      media: null,
      peekSource: "Hacker News",
      peekTitle: "Show HN: Minimal full-text RSS parser in Go"
    },
    hn: {
      accent: "#f26522",
      favicon: "Y",
      source: "Hacker News",
      time: "42m ago · 186 comments",
      badge: "HN",
      headline: "Show HN: Minimal full-text RSS parser in Go",
      excerpt: [
        "Direct link + 186 comments discussing readability heuristics, feed discovery edge cases, and avoiding headless browsers...",
        "__TRUNCATED__"
      ],
      fullText: [
        "Built a lightweight Go service that fetches RSS/Atom feeds, resolves relative URLs, strips ad banners, and extracts clean article HTML in under 40ms per page.",
        "In the discussion, readers highlight preferring single-binary deployments with SQLite over heavyweight scraping stacks—and note how valuable reliable feed discovery is for Substack and GitHub."
      ],
      aiTitle: "AI Comment Summary (186 comments)",
      aiText:
        "Commenters strongly favor fast Go/SQLite readability pipelines over headless browsers, debate edge cases around newsletters and paywalled sites, and praise RSS for avoiding algorithmic feeds.",
      media: null,
      peekSource: "Veritasium · YouTube",
      peekTitle: "How Fiber Optic Cables Carry the Entire Internet"
    },
    youtube: {
      accent: "#dc2626",
      favicon: "▶",
      source: "Veritasium · YouTube",
      time: "2h ago · 18:42",
      badge: "YouTube",
      headline: "How Fiber Optic Cables Carry the Entire Internet",
      excerpt: [
        "A look inside the glass strands, erbium-doped amplifiers, and subsea repeaters moving terabits across oceans every second."
      ],
      fullText: [
        "A look inside the glass strands, erbium-doped amplifiers, and subsea repeaters moving terabits across oceans every second.",
        "Includes chapter timestamps, embedded distraction-free playback right inside Stratum, and saved default playback speed."
      ],
      aiTitle: "AI YouTube Summary",
      aiText:
        "Explains total internal reflection in ultra-pure silica fibers, wavelength-division multiplexing (sending dozens of laser colors down one strand), and how optical amplifiers boost signals underwater without converting back to electricity.",
      media: {
        label: "Watch inline in Stratum",
        duration: "18:42"
      },
      peekSource: "Bytecraft Journal",
      peekTitle: "Why Local-First Apps Feel Instant"
    }
  };

  let activeKey = "article";
  let readabilityOn = false;
  let aiOn = false;
  let fullScreenOn = false;
  let ttsPlaying = false;
  let ttsTimer = null;
  let ttsProgress = 18;

  const screenEl = document.getElementById("demo-screen");
  const cardEl = document.getElementById("demo-card");
  const topbarLabel = document.getElementById("demo-topbar-label");
  const fullscreenBtn = document.getElementById("demo-fullscreen-btn");
  const faviconEl = document.getElementById("demo-favicon");
  const sourceEl = document.getElementById("demo-source");
  const timeEl = document.getElementById("demo-time");
  const badgeEl = document.getElementById("demo-badge");
  const headlineEl = document.getElementById("demo-headline");
  const readabilityBtn = document.getElementById("demo-readability-btn");
  const readabilityLabel = document.getElementById("demo-readability-label");
  const aiBtn = document.getElementById("demo-ai-btn");
  const aiBox = document.getElementById("demo-ai-box");
  const mediaBox = document.getElementById("demo-media-box");
  const bodyEl = document.getElementById("demo-body");
  const peekEl = document.getElementById("demo-peek");
  const peekSourceEl = document.getElementById("demo-peek-source");
  const peekTitleEl = document.getElementById("demo-peek-title");
  const ttsBtn = document.getElementById("demo-tts-btn");
  const ttsLabel = document.getElementById("demo-tts-label");
  const ttsBar = document.getElementById("demo-tts-bar");
  const ttsTitle = document.getElementById("demo-tts-title");
  const ttsFill = document.getElementById("demo-tts-fill");
  const ttsStopBtn = document.getElementById("demo-tts-stop");

  function stopHeroTts() {
    ttsPlaying = false;
    if (ttsTimer) {
      clearInterval(ttsTimer);
      ttsTimer = null;
    }
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    if (ttsBar) ttsBar.hidden = true;
    if (ttsBtn) {
      ttsBtn.classList.remove("is-active");
      ttsBtn.setAttribute("aria-pressed", "false");
    }
    if (ttsLabel) ttsLabel.textContent = "Listen";
  }

  function renderHeroStory() {
    const story = STORIES[activeKey];
    if (!story || !cardEl) return;

    cardEl.style.setProperty("--story-accent", story.accent);
    faviconEl.textContent = story.favicon;
    sourceEl.textContent = story.source;
    timeEl.textContent = story.time;
    badgeEl.textContent = readabilityOn ? "Full Text" : story.badge;
    headlineEl.textContent = story.headline;

    screenEl.classList.toggle("is-fullscreen", fullScreenOn);
    fullscreenBtn.classList.toggle("active", fullScreenOn);
    fullscreenBtn.setAttribute("aria-pressed", String(fullScreenOn));
    fullscreenBtn.textContent = fullScreenOn ? "Full Screen: On" : "Full Screen: Off";
    topbarLabel.textContent = fullScreenOn ? "Full-Screen Reader" : "All Unread · 3 stories";
    peekEl.hidden = fullScreenOn;

    readabilityBtn.classList.toggle("is-reader-active", readabilityOn);
    readabilityBtn.setAttribute("aria-pressed", String(readabilityOn));
    readabilityLabel.textContent = readabilityOn ? "Full Text ✓" : "Full Text";

    aiBtn.classList.toggle("is-ai-active", aiOn);
    aiBtn.setAttribute("aria-pressed", String(aiOn));
    if (aiOn) {
      aiBox.hidden = false;
      aiBox.innerHTML = "";
      const heading = document.createElement("strong");
      heading.textContent = "✦ " + story.aiTitle;
      const text = document.createTextNode(story.aiText);
      aiBox.appendChild(heading);
      aiBox.appendChild(text);
    } else {
      aiBox.hidden = true;
    }

    if (story.media) {
      mediaBox.hidden = false;
      mediaBox.innerHTML =
        '<span class="yt-play-chip"><span class="yt-play-dot" aria-hidden="true">▶</span>' +
        story.media.label +
        '</span><span class="yt-duration">' +
        story.media.duration +
        "</span>";
    } else {
      mediaBox.hidden = true;
    }

    bodyEl.innerHTML = "";
    const paragraphs = readabilityOn ? story.fullText : story.excerpt;
    paragraphs.forEach((line) => {
      const p = document.createElement("p");
      if (line === "__TRUNCATED__") {
        p.className = "truncated-hint";
        p.textContent = "Excerpt truncated by feed — tap Full Text to load complete article.";
      } else {
        p.textContent = line;
      }
      bodyEl.appendChild(p);
    });

    peekSourceEl.textContent = story.peekSource;
    peekTitleEl.textContent = story.peekTitle;
  }

  document.querySelectorAll(".source-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      const next = tab.getAttribute("data-story");
      if (!next || !STORIES[next]) return;
      stopHeroTts();
      activeKey = next;
      readabilityOn = false;
      aiOn = false;
      document.querySelectorAll(".source-tab").forEach((t) => {
        const isCurrent = t === tab;
        t.classList.toggle("active", isCurrent);
        t.setAttribute("aria-selected", String(isCurrent));
      });
      renderHeroStory();
    });
  });

  if (fullscreenBtn) {
    fullscreenBtn.addEventListener("click", () => {
      fullScreenOn = !fullScreenOn;
      renderHeroStory();
    });
  }

  if (readabilityBtn) {
    readabilityBtn.addEventListener("click", () => {
      readabilityOn = !readabilityOn;
      renderHeroStory();
    });
  }

  if (aiBtn) {
    aiBtn.addEventListener("click", () => {
      aiOn = !aiOn;
      renderHeroStory();
    });
  }

  if (ttsBtn) {
    ttsBtn.addEventListener("click", () => {
      if (ttsPlaying) {
        stopHeroTts();
        return;
      }
      const story = STORIES[activeKey];
      ttsPlaying = true;
      ttsProgress = 12;
      ttsBtn.classList.add("is-active");
      ttsBtn.setAttribute("aria-pressed", "true");
      ttsLabel.textContent = "Playing";
      ttsTitle.textContent = story.headline;
      ttsFill.style.width = ttsProgress + "%";
      ttsBar.hidden = false;

      if (window.speechSynthesis && typeof SpeechSynthesisUtterance !== "undefined") {
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(story.headline + ". " + (aiOn ? story.aiText : story.fullText[0]));
          utter.rate = 1.15;
          utter.onend = () => stopHeroTts();
          window.speechSynthesis.speak(utter);
        } catch (_) {}
      }

      ttsTimer = setInterval(() => {
        ttsProgress += 4;
        if (ttsProgress >= 100) {
          stopHeroTts();
        } else {
          ttsFill.style.width = ttsProgress + "%";
        }
      }, 450);
    });
  }

  if (ttsStopBtn) {
    ttsStopBtn.addEventListener("click", stopHeroTts);
  }

  renderHeroStory();

  /* ========================================================================
     Feature Vignette 1: Readability Toggle
     ======================================================================== */
  const vigReaderToggle = document.getElementById("vig-reader-toggle");
  const vigReaderPill = document.getElementById("vig-reader-pill");
  const vigReaderText = document.getElementById("vig-reader-text");
  let vigReaderOn = true;

  if (vigReaderToggle && vigReaderPill && vigReaderText) {
    vigReaderToggle.addEventListener("click", () => {
      vigReaderOn = !vigReaderOn;
      vigReaderToggle.classList.toggle("is-on", vigReaderOn);
      vigReaderToggle.setAttribute("aria-pressed", String(vigReaderOn));
      if (vigReaderOn) {
        vigReaderPill.textContent = "Full article";
        vigReaderText.textContent =
          "Most software starts simple and slowly accretes menus, feeds, and notifications until the original job gets buried. When your reader pulls only the essay—no pop-ups, sticky headers, or sidebar clutter—reading on a phone starts feeling like reading a book again.";
      } else {
        vigReaderPill.textContent = "RSS excerpt";
        vigReaderText.textContent =
          "Most software starts simple and slowly accretes menus, feeds, and notifications... [Continue reading on website →]";
      }
    });
  }

  /* ========================================================================
     Feature Vignette 2: AI Summary Tabs
     ======================================================================== */
  const AI_SAMPLES = {
    article: {
      kicker: "AI Article Summary",
      title: "SQLite at the Edge: Lessons from 10M Syncs",
      points: [
        "WAL mode and batched transactions cut mobile sync latency by 80%.",
        "Storing normalized local indexes keeps 50,000+ story queries instant offline.",
        "Conflict resolution stays simple when read/archive state uses monotonic timestamps."
      ]
    },
    youtube: {
      kicker: "AI YouTube Summary",
      title: "Building a Mechanical Split Keyboard from Scratch (22:14)",
      points: [
        "Walks through PCB routing, hot-swap sockets, and low-profile Choc switches.",
        "Compares ZMK wireless firmware battery life (6+ weeks) vs. QMK wired setups.",
        "Final bill of materials comes in around $85 for a complete pair."
      ]
    },
    comments: {
      kicker: "AI Comment Summary · Hacker News",
      title: "Key Insights from 240+ Discussion Comments",
      points: [
        "Most commenters agree RSS has quietly had a renaissance via Substack and personal blogs.",
        "Top pain points cited: truncated feeds, broken mobile web pages, and lost sync across devices.",
        "Several readers recommend pairing full-text mode with daily audio TTS queues."
      ]
    }
  };

  const vigAiKicker = document.getElementById("vig-ai-kicker");
  const vigAiTitle = document.getElementById("vig-ai-title");
  const vigAiPoints = document.getElementById("vig-ai-points");

  function renderAiSample(key) {
    const sample = AI_SAMPLES[key];
    if (!sample || !vigAiPoints) return;
    vigAiKicker.textContent = sample.kicker;
    vigAiTitle.textContent = sample.title;
    vigAiPoints.innerHTML = "";
    sample.points.forEach((pt) => {
      const li = document.createElement("li");
      li.textContent = pt;
      vigAiPoints.appendChild(li);
    });
  }

  document.querySelectorAll(".vig-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-ai");
      if (!key || !AI_SAMPLES[key]) return;
      document.querySelectorAll(".vig-tab").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      });
      renderAiSample(key);
    });
  });

  renderAiSample("article");

  /* ========================================================================
     Feature Vignette 3: TTS Queue Interactive Controls
     ======================================================================== */
  const vigTtsPlay = document.getElementById("vig-tts-play");
  const vigTtsBar = document.getElementById("vig-tts-bar");
  const vigTtsStatus = document.getElementById("vig-tts-status");
  let vigTtsPlaying = false;
  let vigTtsSpeed = 1.2;
  let vigTtsProgress = 34;
  let vigTtsInterval = null;

  function updateVigTtsStatus() {
    if (!vigTtsStatus) return;
    vigTtsStatus.textContent = vigTtsPlaying
      ? "Playing at " + vigTtsSpeed.toFixed(1) + "× · 3 stories in queue"
      : "Paused · 3 stories in queue";
  }

  if (vigTtsPlay && vigTtsBar) {
    vigTtsPlay.addEventListener("click", () => {
      vigTtsPlaying = !vigTtsPlaying;
      vigTtsPlay.classList.toggle("is-playing", vigTtsPlaying);
      vigTtsPlay.setAttribute("aria-pressed", String(vigTtsPlaying));
      updateVigTtsStatus();

      if (vigTtsPlaying) {
        vigTtsInterval = setInterval(() => {
          vigTtsProgress += 1.5 * vigTtsSpeed;
          if (vigTtsProgress >= 100) {
            vigTtsProgress = 0;
          }
          vigTtsBar.style.width = vigTtsProgress.toFixed(1) + "%";
        }, 250);
      } else if (vigTtsInterval) {
        clearInterval(vigTtsInterval);
        vigTtsInterval = null;
      }
    });
  }

  document.querySelectorAll(".vignette-tts .vig-speed-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const spd = parseFloat(btn.getAttribute("data-speed") || "1.2");
      vigTtsSpeed = Number.isNaN(spd) ? 1.2 : spd;
      document.querySelectorAll(".vignette-tts .vig-speed-btn").forEach((b) => {
        b.classList.toggle("active", b === btn);
      });
      updateVigTtsStatus();
    });
  });

  /* ========================================================================
     Supported Sources: Interactive URL Auto-Discovery Preview
     ======================================================================== */
  const SOURCE_PREVIEWS = {
    blogs: {
      input: "https://stratechery.com",
      output: "stratechery.com/feed/",
      color: "#e85d04",
      mods: ["RSS Auto-Discovery", "Hero Image Parsing", "One-Tap Full-Text Readability"]
    },
    youtube: {
      input: "https://youtube.com/@veritasium",
      output: "youtube.com/feeds/videos.xml?channel_id=UCHnyfMqiRRG1u-2MsSQLbXA",
      color: "#dc2626",
      mods: ["Built-In Player", "Playback Speed", "Video AI Summaries"]
    },
    substack: {
      input: "https://www.platformer.news",
      output: "platformer.news/feed",
      color: "#ea580c",
      mods: ["Inbox-Free Reading", "Full-Screen Mode", "Offline Precache"]
    },
    hn: {
      input: "https://news.ycombinator.com",
      output: "news.ycombinator.com/rss",
      color: "#d97706",
      mods: ["Direct Article Links", "Quick Thread Access", "AI Comment Summaries"]
    },
    github: {
      input: "https://github.com/flutter/flutter",
      output: "github.com/flutter/flutter/releases.atom",
      color: "#4f46e5",
      mods: ["Release Changelogs", "Tags & Commits", "Developer Activity"]
    },
    opml: {
      input: "my-subscriptions.opml",
      output: "48 feeds & 6 folders imported cleanly",
      color: "#059669",
      mods: ["Folders Preserved", "Instant OPML Export", "Shareable Archive RSS"]
    }
  };

  const discoveryInput = document.getElementById("discovery-input");
  const discoveryOutput = document.getElementById("discovery-output");
  const discoveryMods = document.getElementById("discovery-mods");
  const discoveryDot = document.getElementById("discovery-dot");
  const sourceCards = document.querySelectorAll(".source-card[data-source]");

  function selectSourcePreview(key) {
    const data = SOURCE_PREVIEWS[key];
    if (!data || !discoveryInput || !discoveryOutput || !discoveryMods) return;
    discoveryInput.textContent = data.input;
    discoveryOutput.textContent = data.output;
    if (discoveryDot) {
      discoveryDot.style.backgroundColor = data.color;
    }
    discoveryMods.innerHTML = "";
    data.mods.forEach((mod) => {
      const chip = document.createElement("span");
      chip.className = "discovery-mod-chip";
      chip.textContent = mod;
      discoveryMods.appendChild(chip);
    });
    sourceCards.forEach((card) => {
      const active = card.getAttribute("data-source") === key;
      card.classList.toggle("is-active", active);
      card.setAttribute("aria-pressed", String(active));
    });
  }

  sourceCards.forEach((card) => {
    card.addEventListener("click", () => {
      const key = card.getAttribute("data-source");
      if (key) selectSourcePreview(key);
    });
  });

  selectSourcePreview("youtube");
})();
