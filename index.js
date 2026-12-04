/* WeftCut — "Cinematic Timeline" */
(() => {
  "use strict";

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- localizable UI strings ----------
     Baked into each page as static JSON (see #ui-strings in the head), so this
     file carries no English of its own and the zh build localizes with it. */
  const STRINGS = (() => {
    const el = document.getElementById("ui-strings");
    if (!el) return {};
    try {
      return JSON.parse(el.textContent);
    } catch {
      return {};
    }
  })();

  // Falls back to the key rather than an empty string — a missing entry should
  // be visible in review, not silently blank a label or an aria-label.
  const t = (key, vars) => {
    const template = key in STRINGS ? STRINGS[key] : key;
    if (!vars) return template;
    return template.replace(/\{(\w+)\}/g, (whole, name) =>
      name in vars ? String(vars[name]) : whole
    );
  };

  /* ---------- scroll reveals ---------- */
  const rvEls = document.querySelectorAll(".rv");
  if (reduced || !("IntersectionObserver" in window)) {
    rvEls.forEach((el) => el.classList.add("in"));
  } else {
    document.documentElement.classList.add("reveal-ready");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
    );
    rvEls.forEach((el) => io.observe(el));
  }

  /* ---------- prompt card typing ---------- */
  const promptList = document.querySelector(".prompt-list");
  if (promptList && !reduced && "IntersectionObserver" in window) {
    const promptItems = [...promptList.querySelectorAll("li")];
    const fullTexts = promptItems.map((li) => li.textContent.trim());

    promptList.classList.add("armed");
    promptItems.forEach((li, i) => {
      // A hidden ghost of the full line holds its final size, so typing never
      // reflows the page (anchor jumps below this section rely on that).
      const line = document.createElement("span");
      line.className = "prompt-line";
      const ghost = document.createElement("span");
      ghost.className = "prompt-ghost";
      ghost.textContent = fullTexts[i];
      ghost.setAttribute("aria-hidden", "true");
      const span = document.createElement("span");
      span.className = "prompt-text";
      line.append(ghost, span);
      li.textContent = "";
      li.appendChild(line);
      li.setAttribute("aria-label", fullTexts[i]);
    });

    const typeLine = (index) => {
      if (index >= promptItems.length) return;
      const li = promptItems[index];
      const span = li.querySelector(".prompt-text");
      const text = fullTexts[index];
      li.classList.add("typing");
      let i = 0;
      // Fresh prompt line first, a beat, then typing — like hitting enter.
      setTimeout(function step() {
        i += 1;
        span.textContent = text.slice(0, i);
        if (i < text.length) setTimeout(step, 22);
        else {
          li.classList.replace("typing", "typed");
          setTimeout(() => typeLine(index + 1), 220);
        }
      }, 400);
    };

    const pio = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            pio.disconnect();
            typeLine(0);
          }
        }
      },
      { threshold: 0.4 }
    );
    pio.observe(promptList);
  }

  /* ---------- platform-aware download ----------
     The installers carry no version in their names — electron-builder's
     artifactName is `${productName}-${os}-${arch}.${ext}` — so
     releases/latest/download/<name> is a permanent link to the current build
     and nothing here ever learns a version number. Those four names are the
     whole shipping matrix: an Intel Mac or an arm64 Linux box is handed the
     repository rather than a binary that cannot run on it, and a 32-bit
     machine is told plainly that there is no build. */
  const REPO = "https://github.com/WeftCut/WeftCut";
  const RELEASE = REPO + "/releases/latest";
  const installer = (file) => ({ file, href: RELEASE + "/download/" + file });
  const WIN = installer("WeftCut-win-x64.exe");
  const MAC = installer("WeftCut-mac-arm64.dmg");
  const APPIMAGE = installer("WeftCut-linux-x86_64.AppImage");
  const DEB = installer("WeftCut-linux-amd64.deb");

  // The installer rows in index.html inline these same glyphs.
  const ICONS = {
    windows: '<svg viewBox="0 0 24 24" focusable="false"><path fill="currentColor" d="M3 5.1 10.3 4v7H3V5.1Zm8.3-1.25L21 2.4V11h-9.7V3.85ZM3 12h7.3v7L3 17.9V12Zm8.3 0H21v8.6l-9.7-1.45V12Z"/></svg>',
    macos: '<svg viewBox="0 0 24 24" focusable="false"><path fill="currentColor" d="M16.6 12.5c0-2.2 1.8-3.3 1.9-3.4-1-1.5-2.7-1.7-3.3-1.7-1.4-.1-2.7.8-3.4.8-.7 0-1.8-.8-3-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.8-.4 7 1.1 9.3.8 1.1 1.7 2.4 2.9 2.3 1.2 0 1.6-.7 3.1-.7 1.4 0 1.9.7 3.1.7 1.3 0 2.1-1.1 2.8-2.2.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.8-1.1-2.8-4.1ZM14.3 5.9c.6-.8 1.1-2 1-3.1-1 .1-2.2.7-2.9 1.5-.6.7-1.1 1.9-1 3 1.1.1 2.2-.6 2.9-1.4Z"/></svg>',
    linux: '<svg viewBox="0 0 24 24" focusable="false"><path fill="currentColor" d="M3 4h18v16H3V4Zm2 2v12h14V6H5Zm1.5 2.2L9.3 11l-2.8 2.8 1.4 1.4 4.2-4.2-4.2-4.2-1.4 1.4ZM12 14h5v2h-5v-2Z"/></svg>',
    github: '<svg viewBox="0 0 16 16" focusable="false"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.6-.18-3.29-.82-3.29-3.56 0-.79.28-1.43.74-1.93-.07-.18-.32-.91.07-1.9 0 0 .6-.19 1.97.74A6.8 6.8 0 0 1 8 3.8a6.8 6.8 0 0 1 1.79.24c1.37-.93 1.97-.74 1.97-.74.39.99.14 1.72.07 1.9.46.5.74 1.14.74 1.93 0 2.75-1.69 3.38-3.3 3.56.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8"/></svg>',
  };

  // One entry per desktop OS: the build it ships and what that build needs.
  // A machine that meets `req` is handed the installer, one that doesn't the
  // repository; either way `req` sits under the button, since the button
  // already says which case this is, and the list row that would otherwise
  // carry the requirement is dropped as a repeat.
  const PLATFORMS = {
    windows: { platform: "Windows", href: WIN.href, req: "reqWindows" },
    macos: { platform: "macOS", href: MAC.href, req: "reqMacos" },
    linux: {
      platform: "Linux", href: APPIMAGE.href, req: "reqLinux",
      caveat: ["caveatLinux", DEB.href],
    },
  };

  const downloadCtas = document.querySelectorAll("[data-download-cta]");
  if (downloadCtas.length) {
    const note = document.getElementById("downloadNote");
    const rows = document.querySelectorAll(".dl-list li[data-target]");

    const line = (text) => {
      const span = document.createElement("span");
      span.textContent = text;
      return span;
    };

    // `os` is a PLATFORMS key or "mobile"; `fits` says whether the machine
    // meets that platform's requirement.
    const apply = ({ os, fits }) => {
      const p = PLATFORMS[os];
      const offer = p && fits;
      for (const cta of downloadCtas) {
        cta.href = offer ? p.href : REPO;
        const icon = cta.querySelector(".platform-icon");
        const label = cta.querySelector(".btn-label");
        if (icon) icon.innerHTML = ICONS[offer ? os : "github"];
        if (!label) continue;
        if (offer) {
          const get = cta.dataset.downloadCta === "get";
          label.textContent = t(get ? "getFor" : "downloadFor", { platform: p.platform });
          cta.setAttribute(
            "aria-label",
            t(get ? "getAria" : "downloadAria", { platform: p.platform })
          );
        } else {
          label.textContent = t("viewOnGitHub");
          cta.setAttribute("aria-label", t("repoAria"));
        }
      }
      // The list is for every other machine: the build the button already
      // offers is dropped from it.
      for (const li of rows) li.hidden = offer && li.dataset.target === os;
      if (!note) return;
      const parts = [];
      if (!p) parts.push(line(t("noteMobile")));
      else {
        parts.push(line(t("needs", { req: t(p.req) })));
        if (offer && p.caveat) {
          // Every caveat is somewhere to go, not just something to know: the
          // package this platform probably wanted instead.
          const link = document.createElement("a");
          link.href = p.caveat[1];
          link.rel = "noopener";
          link.textContent = t(p.caveat[0]);
          const caveat = line("");
          caveat.className = "dl-caveat";
          caveat.appendChild(link);
          parts.push(caveat);
        }
      }
      note.replaceChildren(...parts);
      note.classList.toggle("in", parts.length > 0);
    };

    const source = [
      navigator.userAgentData && navigator.userAgentData.platform,
      navigator.platform,
      navigator.userAgent,
    ]
      .filter(Boolean)
      .join(" ");
    // An iPad reports itself as a Mac and would otherwise be offered a .dmg;
    // touch points are all that still separates the two.
    const isTablet = navigator.maxTouchPoints > 1 && /MacIntel|Macintosh/i.test(source);
    const os =
      isTablet || /Android|iPhone|iPad|iPod|CrOS/i.test(source) ? "mobile"
      : /Windows|Win32|Win64/i.test(source) ? "windows"
      : /macOS|Macintosh|MacIntel|MacPPC|Mac68K/i.test(source) ? "macos"
      : /Linux|X11/i.test(source) ? "linux"
      : null;

    // What the UA string still admits. Firefox reports it faithfully: "Linux
    // aarch64", "Linux i686", a Windows UA with neither Win64 nor WOW64 is a
    // 32-bit OS, and "Windows NT 6.x" is 7, 8 or 8.1. Chromium froze all of
    // it — x86_64, Win64, "NT 10.0", every Mac at "10_15_7" — so there the
    // truth comes from the high-entropy hints below. Safari answers for
    // neither a Mac's CPU nor its version, and glibc can't be read from any
    // browser; for those the requirement line under the button has to do.
    const fromString = {
      arch: /aarch64|arm64|armv\d/i.test(source) ? "arm" : null,
      bits: /Win64|WOW64|x86_64|amd64|aarch64|arm64/i.test(source)
        ? "64"
        : /Windows|i[3-6]86|armv[5-7]/i.test(source) ? "32" : null,
      old: /Windows NT [56]\./.test(source),
    };

    // Chromium's platformVersion hint: on Windows, 0 is 7, 8 or 8.1 and 1 and
    // up are 10 and 11; on macOS it is the real release.
    const tooOld = (platformVersion) => {
      const major = parseInt(platformVersion, 10);
      if (Number.isNaN(major)) return fromString.old;
      if (os === "windows") return major < 1;
      if (os === "macos") return major < 13;
      return false;
    };

    // Each build's requirement, as far as the browser will tell. The x64
    // Windows installer also runs on Windows on ARM through emulation.
    const fitsBuild = ({ arch, bits, old }) =>
      os === "windows" ? !old && bits !== "32"
      : os === "macos" ? !old && arch !== "x86"
      : os === "linux" ? arch !== "arm" && bits !== "32"
      : false;

    // Two passes. The OS and whatever the UA string admits are readable
    // synchronously; Chromium's architecture, bitness and OS version only
    // come through its high-entropy hints, and only through a promise. So the
    // first pass assumes the machine fits wherever the string is silent —
    // right for every Mac still sold and every Linux desktop there's a build
    // for — and the second corrects the minority. When the OS isn't
    // recognised the markup is left alone: its own "Download" pointing at the
    // release page is the honest fallback.
    if (os) {
      const fits = fitsBuild(fromString);
      apply({ os, fits });
      const hints = navigator.userAgentData;
      if (os !== "mobile" && hints && typeof hints.getHighEntropyValues === "function") {
        hints.getHighEntropyValues(["architecture", "bitness", "platformVersion"]).then(
          (values) => {
            const refined = fitsBuild({
              arch: values.architecture || fromString.arch,
              bits: values.bitness || fromString.bits,
              old: tooOld(values.platformVersion),
            });
            if (refined !== fits) apply({ os, fits: refined });
          },
          () => {
            /* the hints can be denied; the synchronous pass already stands */
          }
        );
      }
    }
  }

  /* ---------- download menu ----------
     <details> gives the toggle and the no-script fallback for free; what it
     lacks is light dismiss, so a click elsewhere, Escape, or picking a
     download closes it here. */
  const menu = document.querySelector(".dl-menu");
  if (menu) {
    const summary = menu.querySelector("summary");
    const panel = menu.querySelector(".dl-panel");
    document.addEventListener("pointerdown", (e) => {
      if (menu.open && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.open) {
        menu.open = false;
        summary.focus();
      }
    });
    menu.addEventListener("click", (e) => {
      if (e.target.closest(".dl-list a")) menu.open = false;
    });

    // Below the button by default; above it when the viewport would cut the
    // panel off. A closed <details> has nothing to measure, so opening is
    // taken over from the summary: open it, read the real height, place it —
    // all in one task, so the panel never paints in one spot and jumps.
    summary.addEventListener("click", (e) => {
      if (menu.open) return;
      e.preventDefault();
      menu.open = true;
      const height = panel.offsetHeight;
      const rect = menu.getBoundingClientRect();
      const below = innerHeight - rect.bottom - 8;
      menu.classList.toggle("is-up", below < height && rect.top - 8 >= height);
    });
  }

  /* ---------- SMPTE helpers ---------- */
  const pad = (n) => String(n).padStart(2, "0");
  function smpte(t, fps) {
    const f = Math.floor((t % 1) * fps);
    const s = Math.floor(t) % 60;
    const m = Math.floor(t / 60) % 60;
    const h = Math.floor(t / 3600);
    return `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
  }

  /* ---------- page scroll timeline ---------- */
  const timelineDock = document.getElementById("timelineDock");
  const pageTimeline = document.getElementById("pageTimeline");
  if (timelineDock && pageTimeline) {
    const timelineRail = pageTimeline.querySelector(".timeline-rail");
    const timelinePlayhead = pageTimeline.querySelector(".timeline-playhead");
    const siteNav = document.querySelector(".nav");
    const markerEls = [...pageTimeline.querySelectorAll("[data-timeline-marker]")];

    let timelineEnd = 1;
    let markerStops = [];
    let timelineFrame = 0;
    let measureFrame = 0;
    let isDocked = false;
    let dragPointerId = null;
    let dragProgress = null;

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const documentY = (el) => el.getBoundingClientRect().top + window.scrollY;
    // Half the first label's width, measured in measureTimeline(). The film's
    // 0%–100% runs inset from the rail ends by this much, so every marker —
    // the first included — centers on its stop; the ruler running past both
    // ends is the film's deliberate leader and trailer.
    let timelineInset = 0;
    const playheadWidth = 20;

    function progressToRailX(progress, width = timelineRail ? timelineRail.clientWidth : 0) {
      return width > timelineInset * 2
        ? timelineInset + progress * (width - timelineInset * 2)
        : timelineInset;
    }

    function setPlayheadProgress(progress) {
      const width = timelineRail ? timelineRail.clientWidth : 0;
      const center = progressToRailX(progress, width);
      if (timelinePlayhead) {
        timelinePlayhead.style.setProperty("--playhead-x", `${(center - playheadWidth / 2).toFixed(2)}px`);
      }
    }

    function updateTimeline() {
      timelineFrame = 0;

      const timelineHeight = pageTimeline.offsetHeight;
      const progress = clamp(window.scrollY / timelineEnd, 0, 1);
      const displayedProgress = dragProgress === null ? progress : dragProgress;
      const percent = Math.round(displayedProgress * 100);

      setPlayheadProgress(displayedProgress);

      let activeIndex = 0;
      for (let i = 0; i < markerStops.length; i++) {
        if (window.scrollY + 2 >= markerStops[i].scrollY) activeIndex = i;
      }

      markerStops.forEach((stop, index) => {
        const active = index === activeIndex;
        stop.marker.classList.toggle("is-active", active);
        if (active) stop.link.setAttribute("aria-current", "location");
        else stop.link.removeAttribute("aria-current");
      });

      if (timelinePlayhead) {
        const activeStop = markerStops[activeIndex];
        const chapter = activeStop && activeStop.link ? activeStop.link.getAttribute("aria-label") : "";
        timelinePlayhead.setAttribute("aria-valuenow", String(percent));
        timelinePlayhead.setAttribute("aria-valuetext", chapter ? `${percent}% — ${chapter}` : `${percent}%`);
      }

      const shouldDock = timelineDock.getBoundingClientRect().top <= window.innerHeight - timelineHeight + 0.5;
      if (shouldDock !== isDocked) {
        isDocked = shouldDock;
        timelineDock.classList.toggle("is-docked", isDocked);
      }
    }

    function requestTimelineUpdate() {
      if (!timelineFrame) timelineFrame = requestAnimationFrame(updateTimeline);
    }

    function measureTimeline() {
      measureFrame = 0;
      const navHeight = siteNav ? siteNav.offsetHeight : 0;
      const rootStyles = getComputedStyle(document.documentElement);
      const measuredScrollPaddingTop = Number.parseFloat(rootStyles.scrollPaddingTop);
      const scrollPaddingTop = Number.isFinite(measuredScrollPaddingTop)
        ? measuredScrollPaddingTop
        : navHeight;
      const railWidth = timelineRail ? timelineRail.clientWidth : 0;
      const firstLink = markerEls.length ? markerEls[0].querySelector("a") : null;
      timelineInset = firstLink ? firstLink.offsetWidth / 2 : 0;
      const railLeft = timelineRail ? timelineRail.offsetLeft : 0;
      pageTimeline.style.setProperty("--ruler-phase", `${(railLeft + timelineInset).toFixed(2)}px`);
      // The film covers the full scroll range, footer included — if 100% ended
      // at the dock instead, grabbing the playhead while the footer is open
      // would snap the page up by the footer's height.
      timelineEnd = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      markerStops = markerEls.map((marker, index) => {
        const link = marker.querySelector("a");
        const target = link ? document.querySelector(link.hash) : null;
        const measuredScrollMarginTop = target
          ? Number.parseFloat(getComputedStyle(target).scrollMarginTop)
          : 0;
        const scrollMarginTop = Number.isFinite(measuredScrollMarginTop)
          ? measuredScrollMarginTop
          : 0;
        const rawTargetY = index === 0 || !target
          ? 0
          : documentY(target) - scrollPaddingTop - scrollMarginTop;
        const scrollY = clamp(rawTargetY, 0, timelineEnd);
        const ratio = scrollY / timelineEnd;
        const markerX = progressToRailX(ratio, railWidth);

        marker.style.setProperty("--marker-position", `${(ratio * 100).toFixed(3)}%`);
        marker.style.setProperty("--marker-x", `${markerX.toFixed(2)}px`);

        return { marker, link, scrollY, ratio };
      });

      updateTimeline();
    }

    function requestTimelineMeasure() {
      if (!measureFrame) measureFrame = requestAnimationFrame(measureTimeline);
    }

    function scrubToRatio(ratio) {
      const nextProgress = clamp(ratio, 0, 1);
      if (dragPointerId !== null) dragProgress = nextProgress;
      setPlayheadProgress(nextProgress);
      window.scrollTo({ top: nextProgress * timelineEnd, behavior: "instant" });
      requestTimelineUpdate();
    }

    function scrubToPointer(clientX) {
      if (!timelineRail) return;
      const rect = timelineRail.getBoundingClientRect();
      const usableWidth = Math.max(1, rect.width - timelineInset * 2);
      scrubToRatio((clientX - rect.left - timelineInset) / usableWidth);
    }

    if (timelinePlayhead) {
      timelinePlayhead.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        event.preventDefault();
        dragPointerId = event.pointerId;
        dragProgress = clamp(window.scrollY / timelineEnd, 0, 1);
        timelinePlayhead.classList.add("is-dragging");
        document.documentElement.classList.add("is-scrubbing");
        timelinePlayhead.setPointerCapture(event.pointerId);
        scrubToPointer(event.clientX);
      });

      timelinePlayhead.addEventListener("pointermove", (event) => {
        if (event.pointerId !== dragPointerId) return;
        scrubToPointer(event.clientX);
      });

      const finishDrag = (event) => {
        if (event.pointerId !== dragPointerId) return;
        if (event.type === "pointerup") scrubToPointer(event.clientX);
        dragPointerId = null;
        dragProgress = null;
        timelinePlayhead.classList.remove("is-dragging");
        document.documentElement.classList.remove("is-scrubbing");
        if (timelinePlayhead.hasPointerCapture(event.pointerId)) {
          timelinePlayhead.releasePointerCapture(event.pointerId);
        }
        requestTimelineUpdate();
      };

      timelinePlayhead.addEventListener("pointerup", finishDrag);
      timelinePlayhead.addEventListener("pointercancel", finishDrag);
      timelinePlayhead.addEventListener("lostpointercapture", (event) => {
        if (event.pointerId !== dragPointerId) return;
        dragPointerId = null;
        dragProgress = null;
        timelinePlayhead.classList.remove("is-dragging");
        document.documentElement.classList.remove("is-scrubbing");
        requestTimelineUpdate();
      });

      timelinePlayhead.addEventListener("keydown", (event) => {
        const current = clamp(window.scrollY / timelineEnd, 0, 1);
        const fineStep = event.shiftKey ? 0.05 : 0.01;
        const keys = {
          ArrowLeft: current - fineStep,
          ArrowDown: current - fineStep,
          ArrowRight: current + fineStep,
          ArrowUp: current + fineStep,
          PageDown: current + 0.1,
          PageUp: current - 0.1,
          Home: 0,
          End: 1,
        };
        if (!(event.key in keys)) return;
        event.preventDefault();
        scrubToRatio(keys[event.key]);
      });
    }

    window.addEventListener("scroll", requestTimelineUpdate, { passive: true });
    window.addEventListener("resize", requestTimelineMeasure, { passive: true });
    window.addEventListener("load", requestTimelineMeasure, { once: true });
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", requestTimelineMeasure, { passive: true });
    }
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(requestTimelineMeasure);
    }
    if ("ResizeObserver" in window) {
      const timelineResizeObserver = new ResizeObserver(requestTimelineMeasure);
      timelineResizeObserver.observe(document.querySelector("main"));
    }

    measureTimeline();
  }

  /* ---------- one-shot Motif autoplay with manual replay ---------- */
  const motifExportVideo = document.getElementById("motifExportVideo");
  const motifReplayButton = document.getElementById("motifReplayButton");
  if (motifExportVideo) {
    motifExportVideo.pause();
    motifExportVideo.currentTime = 0;

    motifExportVideo.addEventListener("ended", () => {
      motifExportVideo.classList.add("motif-export-video-played");
    });

    if (motifReplayButton) {
      motifReplayButton.addEventListener("click", () => {
        motifExportVideo.pause();
        motifExportVideo.currentTime = 0;
        motifExportVideo.classList.remove("motif-export-video-played");
        motifExportVideo.play().catch(() => {});
      });
    }

    if (!reduced) {
      let motifHasPlayed = false;
      const playMotifOnce = () => {
        if (motifHasPlayed) return;
        motifHasPlayed = true;
        motifExportVideo.play().catch(() => {
          // A transient autoplay rejection should not permanently consume the run.
          motifHasPlayed = false;
        });
      };

      if ("IntersectionObserver" in window) {
        const motifVideoObserver = new IntersectionObserver(
          (entries) => {
            if (!entries.some((entry) => entry.isIntersecting)) return;
            motifVideoObserver.disconnect();
            playMotifOnce();
          },
          { threshold: 0.45 }
        );
        motifVideoObserver.observe(motifExportVideo);
      } else {
        playMotifOnce();
      }

    }
  }

  /* ---------- screenshot lightbox ----------
     Every still on the page is a shot of the app's UI, and at grid width the
     labels in it are unreadable. Clicking one opens it full-size over a dimmed
     page. The affordance is added here rather than in the markup so a page
     without JS never advertises an interaction it cannot perform. */
  const zoomable = document.querySelectorAll(".film img, .motif-controls-shot img");
  if (zoomable.length) {
    let overlay = null;
    let opener = null;
    let background = [];

    // Opening projects the still: where the browser has view transitions, the
    // card's still and the overlay's picture share one transition name, so the
    // frame flies from its place on the page to the screen and back. Only one
    // element may hold the name in each snapshot, hence the hand-off inside
    // the update callback.
    const projects = !reduced && typeof document.startViewTransition === "function";
    const project = (from, update, to) => {
      if (!projects || !from || !to) { update(); return; }
      from.style.viewTransitionName = "projected-still";
      const vt = document.startViewTransition(() => {
        from.style.viewTransitionName = "";
        update();
        to().style.viewTransitionName = "projected-still";
      });
      vt.finished.finally(() => { to().style.viewTransitionName = ""; });
    };

    const teardown = () => {
      overlay.remove();
      overlay = null;
      background.forEach((el) => { el.inert = false; });
      background = [];
      document.body.classList.remove("has-lightbox");
      document.removeEventListener("keydown", onKeydown);
    };

    const close = () => {
      if (!overlay) return;
      const back = opener;
      opener = null;
      // Focus can only go back once the page is no longer inert.
      project(overlay.querySelector("img"), () => {
        teardown();
        if (back) back.focus({ preventScroll: true });
      }, back ? () => back : null);
    };

    function onKeydown(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      } else if (e.key === "Tab") {
        // The close button is the image viewer's only focusable control.
        e.preventDefault();
        overlay.querySelector(".lightbox-close").focus();
      }
    }

    // The edge print under the projected frame: the still's own caption, or
    // the heading of the card it sits in.
    const titleOf = (img) => {
      const caption = img.closest("figure")?.querySelector("figcaption");
      const heading = img.closest("article, aside")?.querySelector("h3");
      return (caption || heading)?.textContent.trim() || "";
    };

    const open = (img) => {
      if (overlay) teardown();
      opener = img;
      overlay = document.createElement("div");
      overlay.className = "lightbox";
      // Small panels should keep their intrinsic size on phones, unlike
      // full editor screenshots that need horizontal panning to read.
      overlay.classList.toggle("lightbox-compact", img.naturalWidth <= 700);
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      // The still's own alt text is the best name this dialog can have; it is
      // what the reader just activated.
      overlay.setAttribute("aria-label", img.alt || "");

      const frame = document.createElement("figure");
      const full = document.createElement("img");
      full.src = img.currentSrc || img.src;
      full.alt = img.alt;
      frame.appendChild(full);
      const title = titleOf(img);
      if (title) {
        const edge = document.createElement("figcaption");
        edge.textContent = title;
        edge.setAttribute("aria-hidden", "true");
        frame.appendChild(edge);
      }
      overlay.appendChild(frame);

      const closeButton = document.createElement("button");
      closeButton.type = "button";
      closeButton.className = "lightbox-close";
      closeButton.setAttribute("aria-label", t("zoomClose"));
      closeButton.innerHTML =
        '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">' +
        '<path d="M3.5 3.5 12.5 12.5M12.5 3.5 3.5 12.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
      closeButton.addEventListener("click", close);
      overlay.appendChild(closeButton);

      // Anywhere off the picture closes it; the picture itself does not.
      overlay.addEventListener("click", (e) => {
        if (e.target === overlay || e.target === frame) close();
      });

      overlay.classList.toggle("lightbox-vt", projects);
      project(img, () => {
        background = [...document.body.children].filter((el) => !el.inert);
        background.forEach((el) => { el.inert = true; });
        document.body.classList.add("has-lightbox");
        document.body.appendChild(overlay);
        document.addEventListener("keydown", onKeydown);
        closeButton.focus();
      }, () => full);
    };

    for (const img of zoomable) {
      // A film still gets a gate to carry the backlight its hover switches on
      // (index.css, .film-gate); the image cannot draw over itself.
      if (img.parentElement.classList.contains("film")) {
        const gate = document.createElement("span");
        gate.className = "film-gate";
        img.before(gate);
        gate.appendChild(img);
      }
      img.setAttribute("role", "button");
      img.setAttribute("tabindex", "0");
      img.setAttribute("aria-haspopup", "dialog");
      img.addEventListener("click", () => open(img));
      img.addEventListener("keydown", (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        open(img);
      });
    }
  }

  /* ---------- synced MCP tool-call replay ---------- */
  const demoVideo = document.getElementById("demoVideo");
  const logBody = document.getElementById("logBody");
  const logStat = document.getElementById("logStat");
  const logMeta = document.getElementById("logMeta");
  if (!demoVideo || !logBody) return;

  // The demo sits below the fold, where autoplay doesn't always engage —
  // start/stop it on visibility instead. Also saves a decoder offscreen.
  if (reduced) {
    demoVideo.pause();
  } else if ("IntersectionObserver" in window) {
    const vio = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) demoVideo.play().catch(() => {});
          else demoVideo.pause();
        }
      },
      { threshold: 0.15 }
    );
    vio.observe(demoVideo);
  } else {
    demoVideo.play().catch(() => {});
  }

  // The agent's prose arrives as markdown. Render the two inline forms the
  // terminal itself renders — bold and code — as nodes, never as innerHTML.
  function mdInline(text) {
    const frag = document.createDocumentFragment();
    const re = /\*\*([^*]+)\*\*|`([^`]+)`/g;
    let last = 0;
    let m;
    while ((m = re.exec(text))) {
      if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      const node = document.createElement(m[1] ? "strong" : "code");
      node.textContent = m[1] || m[2];
      frag.appendChild(node);
      last = re.lastIndex;
    }
    if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
    return frag;
  }

  // One transcript row: the ⏺/> gutter mark plus everything to the right of it.
  function tuiRow(cls, mark) {
    const el = document.createElement("div");
    el.className = "tui " + cls;
    const gutter = document.createElement("span");
    gutter.className = "tui-mark";
    gutter.textContent = mark;
    gutter.setAttribute("aria-hidden", "true");
    const body = document.createElement("div");
    body.className = "tui-text";
    el.append(gutter, body);
    return { el, body };
  }

  // The ⎿ block under a call: the result as the terminal prints it, clipped to
  // the first few lines with a "+N lines" tail.
  function tuiResult(ev) {
    const out = document.createElement("div");
    out.className = "tui-out";
    const elbow = document.createElement("span");
    elbow.className = "tui-elbow";
    elbow.textContent = "⎿";
    elbow.setAttribute("aria-hidden", "true");
    const lines = document.createElement("div");
    lines.className = "tui-lines";
    for (const l of ev.out) {
      const s = document.createElement("span");
      s.className = "tui-outline";
      s.textContent = l;
      lines.appendChild(s);
    }
    if (ev.more) {
      const s = document.createElement("span");
      s.className = "tui-more";
      s.textContent = t("moreLines", { n: ev.more });
      lines.appendChild(s);
    }
    out.append(elbow, lines);
    return out;
  }

  function makeSeekable(el, t) {
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    const seek = () => {
      demoVideo.currentTime = t + 0.01;
      demoVideo.play().catch(() => {});
    };
    el.addEventListener("click", seek);
    el.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        seek();
      }
    });
  }

  let entries = []; // every timed line — calls and narration alike
  let callCount = 0;
  let lastCur = -2;

  function buildLines(session) {
    for (const el of logBody.querySelectorAll(".tui, .log-empty")) el.remove();
    entries = [];
    callCount = 0;

    if (session.prompt) {
      const { el, body } = tuiRow("tui-user", ">");
      body.textContent = session.prompt;
      el.setAttribute("aria-label", t("briefAria"));
      makeSeekable(el, 0);
      logBody.appendChild(el);
    }

    for (const ev of session.events) {
      let row;
      if (ev.kind === "call") {
        row = tuiRow("tui-call" + (ev.aux ? " tui-aux" : "") + (ev.error ? " tui-err" : ""), "⏺");
        const head = document.createElement("div");
        head.className = "tui-head";
        const tool = document.createElement("span");
        tool.className = "tui-tool";
        tool.textContent = ev.display;
        const params = document.createElement("span");
        params.className = "tui-params";
        params.textContent = `(${ev.params})`;
        head.append(tool, params);
        row.body.appendChild(head);
        if (ev.out && ev.out.length) row.body.appendChild(tuiResult(ev));
        row.el.title = t("callTitle", {
          tool: ev.display,
          params: ev.params,
          status: t(ev.error ? "callRejected" : "callOk"),
          ms: ev.ms,
        });
        row.el.setAttribute("aria-label", t("callAria", { tool: ev.display }));
        if (!ev.aux) callCount++;
      } else {
        row = tuiRow(ev.kind === "final" ? "tui-say tui-final" : "tui-say", "⏺");
        row.body.appendChild(mdInline(ev.text));
        row.el.setAttribute("aria-label", t("messageAria"));
      }
      makeSeekable(row.el, ev.t);
      logBody.appendChild(row.el);
      entries.push({ t: ev.t, el: row.el, call: ev.kind === "call" && !ev.aux });
    }

    lastCur = -2;
    if (logStat) logStat.textContent = t("logStatIdle", { count: callCount });
    if (logMeta) {
      const lat = session.events.filter((e) => e.kind === "call" && !e.aux).map((e) => e.ms).sort((a, b) => a - b);
      const median = lat.length ? lat[lat.length >> 1] : null;
      logMeta.textContent =
        median !== null
          ? t("logMetaMedian", { count: callCount, median })
          : t("logMeta", { count: callCount });
    }
  }

  function sync() {
    const ct = demoVideo.currentTime;
    let cur = -1;
    for (let i = 0; i < entries.length; i++) {
      const on = entries[i].t <= ct;
      entries[i].el.classList.toggle("on", on);
      if (on) cur = i;
    }
    if (cur === lastCur) return;
    for (const e of entries) e.el.classList.remove("cur");
    if (cur >= 0) {
      const el = entries[cur].el;
      el.classList.add("cur");
      // Short rows sit a third of the way down; a block taller than that (the
      // closing summary) goes to the top instead, so its tail stays on screen.
      const lead = el.offsetHeight > logBody.clientHeight * 0.45 ? 10 : logBody.clientHeight * 0.35;
      const target = Math.max(0, el.offsetTop - lead);
      logBody.scrollTo({ top: target, behavior: reduced ? "auto" : "smooth" });
    } else {
      logBody.scrollTo({ top: 0, behavior: "auto" });
    }
    if (logStat && entries.length) {
      let moveNo = 0;
      for (let i = 0; i <= cur; i++) if (entries[i].call) moveNo++;
      logStat.textContent =
        cur >= 0
          ? t("logStatProgress", { done: moveNo, count: callCount, time: smpte(ct, 30).slice(3) })
          : t("logStatIdle", { count: callCount });
    }
    lastCur = cur;
  }

  fetch("/assets/agent-session.json")
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    })
    .then((session) => {
      buildLines(session);
      sync();
      demoVideo.addEventListener("timeupdate", sync);
      demoVideo.addEventListener("seeked", sync);
      demoVideo.addEventListener("play", sync);
    })
    .catch(() => {
      const p = document.createElement("p");
      p.className = "log-empty";
      p.textContent = t("traceUnavailable");
      logBody.appendChild(p);
    });

  /* ---------- WebMCP tool surface ----------
     A page whose argument is "your agent should be able to drive this" ought to
     be drivable itself. Every tool below reads something the page already
     publishes — its JSON-LD, its own section markup, its Markdown twin, its
     server card — rather than restating it, so an agent and a human can never
     be told two different things. Nothing here mutates anything: this is a
     marketing page, and the only honest verbs it has are read verbs. */
  if (navigator.modelContext && typeof navigator.modelContext.provideContext === "function") {
    const clean = (el) => (el ? el.textContent.replace(/\s+/g, " ").trim() : "");

    const linkedData = (type) => {
      for (const el of document.querySelectorAll('script[type="application/ld+json"]')) {
        try {
          const data = JSON.parse(el.textContent);
          if (data && data["@type"] === type) return data;
        } catch {
          /* a malformed block shouldn't take the others down with it */
        }
      }
      return null;
    };

    const reply = (value) => ({
      content: [
        {
          type: "text",
          text: typeof value === "string" ? value : JSON.stringify(value, null, 2),
        },
      ],
    });

    const readFile = async (path) => {
      const res = await fetch(path, { headers: { accept: "*/*" } });
      if (!res.ok) return reply(t("mcpFetchFailed", { path, status: res.status }));
      return reply(await res.text());
    };

    const noInput = { type: "object", properties: {}, additionalProperties: false };

    const productSummary = () => {
      const app = linkedData("SoftwareApplication") || {};
      const canonical = document.querySelector('link[rel="canonical"]');
      return {
        name: app.name || "WeftCut",
        summary: app.description || "",
        operatingSystem: app.operatingSystem || "",
        license: app.license || "",
        price: app.offers ? `${app.offers.price} ${app.offers.priceCurrency}` : "",
        repository: app.url || "",
        // Read off the page rather than hard-coded: the hero CTA only becomes
        // a download link once there's something to download, so its presence
        // is the most current release signal this page has.
        availability: document.getElementById("downloadButton") ? "released" : "unreleased",
        // The hero's own installer list, so an agent asked to fetch WeftCut
        // gets the four real asset URLs instead of a release page to scrape.
        downloads: [...document.querySelectorAll(".dl-list li")].map((row) => {
          const url = row.querySelector("a").href;
          return {
            target: clean(row.querySelector(".dl-os")),
            // The asset name is the URL's last segment; the source row has none.
            file: url.includes("/releases/latest/download/") ? url.split("/").pop() : "",
            url,
            notes: clean(row.querySelector(".dl-hint")),
          };
        }),
        pageLanguage: document.documentElement.lang || "",
        pageUrl: canonical ? canonical.href : location.href,
      };
    };

    const capabilities = () =>
      [...document.querySelectorAll("main section[id]")].map((section) => {
        const points = [];
        // h3s title the editor and FAQ cards; .cue-tag titles the agent grid.
        // Both sit next to the paragraph that explains them.
        for (const label of section.querySelectorAll("h3, .cue-tag")) {
          const name = clean(label);
          if (!name) continue;
          const parent = label.parentElement;
          points.push({ name, detail: clean(parent && parent.querySelector("p")) });
        }
        return {
          id: section.id,
          heading: clean(section.querySelector("h2")),
          lede: clean(section.querySelector(".lede")),
          points,
        };
      });

    const faq = () => {
      const page = linkedData("FAQPage");
      if (!page || !Array.isArray(page.mainEntity)) return [];
      return page.mainEntity.map((entry) => ({
        question: entry.name,
        answer: entry.acceptedAnswer ? entry.acceptedAnswer.text : "",
      }));
    };

    const markdownHref = () => {
      const link = document.querySelector('link[rel="alternate"][type="text/markdown"]');
      return link ? link.getAttribute("href") : "/index.md";
    };

    navigator.modelContext.provideContext({
      tools: [
        {
          name: "get_product_summary",
          description: t("mcpProductTool"),
          inputSchema: noInput,
          execute: async () => reply(productSummary()),
        },
        {
          name: "list_capabilities",
          description: t("mcpCapabilitiesTool"),
          inputSchema: {
            type: "object",
            properties: {
              section: {
                type: "string",
                description: "Limit to one section id, e.g. agent, editor, motifs, oss, faq.",
              },
            },
            additionalProperties: false,
          },
          execute: async (args) => {
            const all = capabilities();
            const wanted = args && args.section;
            return reply(wanted ? all.filter((s) => s.id === wanted) : all);
          },
        },
        {
          name: "get_faq",
          description: t("mcpFaqTool"),
          inputSchema: noInput,
          execute: async () => reply(faq()),
        },
        {
          name: "get_mcp_server_card",
          description: t("mcpServerCardTool"),
          inputSchema: noInput,
          execute: async () => readFile("/.well-known/mcp/server-card.json"),
        },
        {
          name: "read_page_as_markdown",
          description: t("mcpMarkdownTool"),
          inputSchema: noInput,
          execute: async () => readFile(markdownHref()),
        },
      ],
    });
  }
})();
