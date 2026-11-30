const revealTargets = document.querySelectorAll(
  ".section-heading, .aboutbox, .abouttext, .expertbox, .skillbox, .projectbox, .certbox, .contactbox"
);
const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

if (revealTargets.length && !prefersReducedMotion && "IntersectionObserver" in window) {
  document.documentElement.classList.add("motion-enabled");

  const revealObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
  );

  revealTargets.forEach((target) => {
    target.classList.add("reveal");
    revealObserver.observe(target);
  });
}

const navLinks = document.querySelectorAll(".d2 a[href^='#']");
const homeSection = document.querySelector(".home");
const siteHeader = document.querySelector(".head");

document.querySelectorAll("a[href='#home']").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();

    if (window.location.hash !== "#home") {
      window.history.pushState(null, "", "#home");
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

if (siteHeader) {
  const updateHeaderOffset = () => {
    document.documentElement.style.setProperty(
      "--header-offset",
      `${siteHeader.getBoundingClientRect().height}px`
    );
  };

  updateHeaderOffset();
  window.addEventListener("resize", updateHeaderOffset);
}

const navTargets = Array.from(navLinks)
  .map((link) => {
    const href = link.getAttribute("href");
    return {
      link,
      section: href === "#home" ? homeSection : document.querySelector(href),
    };
  })
  .filter((target) => target.section !== null);
const expertiseSection = document.querySelector("#expertise");
const skillsLink = Array.from(navLinks).find(
  (link) => link.getAttribute("href") === "#skills"
);

if (expertiseSection && skillsLink) {
  navTargets.push({ link: skillsLink, section: expertiseSection });
}

if (navTargets.length && "IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(
    (entries) => {
      const visibleSections = entries.filter((entry) => entry.isIntersecting);
      if (!visibleSections.length) return;

      visibleSections.sort((first, second) => second.intersectionRatio - first.intersectionRatio);
      const activeTarget = navTargets.find(
        (target) => target.section === visibleSections[0].target
      );
      if (!activeTarget) return;

      navLinks.forEach((link) => {
        if (link === activeTarget.link) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    },
    { rootMargin: "-25% 0px -70% 0px", threshold: 0 }
  );

  navTargets.forEach((target) => navObserver.observe(target.section));
}

const themeToggle = document.querySelector(".theme-toggle");

if (themeToggle) {
  const themeIcon = themeToggle.querySelector("i");
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");
  let savedTheme = null;

  try {
    savedTheme = localStorage.getItem("portfolio-theme");
  } catch (error) {
    console.warn("Could not read saved theme preference.", error);
  }

  let hasSavedTheme = savedTheme === "light" || savedTheme === "dark";

  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.dataset.theme = theme;
    themeToggle.setAttribute("aria-pressed", String(isDark));
    themeToggle.title = isDark ? "Switch to light theme" : "Switch to dark theme";
    themeIcon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
  }

  applyTheme(hasSavedTheme ? savedTheme : systemTheme.matches ? "dark" : "light");

  themeToggle.addEventListener("click", () => {
    const nextTheme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    hasSavedTheme = true;

    try {
      localStorage.setItem("portfolio-theme", nextTheme);
    } catch (error) {
      console.warn("Could not save theme preference.", error);
    }
  });

  const followSystemTheme = (event) => {
    if (!hasSavedTheme) {
      applyTheme(event.matches ? "dark" : "light");
    }
  };

  if (typeof systemTheme.addEventListener === "function") {
    systemTheme.addEventListener("change", followSystemTheme);
  } else if (typeof systemTheme.addListener === "function") {
    systemTheme.addListener(followSystemTheme);
  }
}

const pdfViewer = document.querySelector("#pdf-viewer");
const pdfViewerFrame = document.querySelector("#pdf-viewer-frame");
const pdfViewerTitle = document.querySelector("#pdf-viewer-title");
const pdfViewerClose = document.querySelector(".pdf-viewer-close");

if (
  pdfViewer &&
  pdfViewerFrame &&
  pdfViewerTitle &&
  typeof pdfViewer.show === "function"
) {
  document.querySelectorAll("a[data-pdf-viewer]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      pdfViewerTitle.textContent =
        link.dataset.pdfTitle || link.getAttribute("aria-label") || "PDF preview";
      pdfViewerFrame.src = `${link.href}#navpanes=0`;
      pdfViewer.show();

      if (pdfViewerClose) {
        pdfViewerClose.focus();
      }
    });
  });

  if (pdfViewerClose) {
    pdfViewerClose.addEventListener("click", () => pdfViewer.close());
  }

  document.querySelectorAll("a[href^='#']").forEach((link) => {
    link.addEventListener("click", () => {
      if (pdfViewer.open) {
        pdfViewer.close();
      }
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && pdfViewer.open) {
      pdfViewer.close();
    }
  });

  pdfViewer.addEventListener("close", () => {
    pdfViewerFrame.src = "about:blank";
  });
}
