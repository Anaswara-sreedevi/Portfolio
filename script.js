/* ==========================================================================
   BCA 1st-Year Student Portfolio - JavaScript
   Pure Vanilla JS (No External Libraries) | Beginner-Friendly & Commented
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  /* ------------------------------------------------------------------------
     1. Dark / Light Mode Toggle
     ------------------------------------------------------------------------ */
  const htmlRoot = document.documentElement;
  const themeToggleBtn = document.getElementById("themeToggle");

  function applyTheme(theme) {
    htmlRoot.setAttribute("data-theme", theme);
    if (themeToggleBtn) {
      const nextLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
      themeToggleBtn.setAttribute("aria-label", nextLabel);
    }
    try {
      localStorage.setItem("portfolio_theme", theme);
    } catch (err) {
      // Ignore storage errors in restricted browser contexts
    }
  }

  // Load saved theme preference if available
  try {
    const savedTheme = localStorage.getItem("portfolio_theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      applyTheme(savedTheme);
    }
  } catch (err) {
    // Default theme remains "dark"
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const currentTheme = htmlRoot.getAttribute("data-theme") || "dark";
      applyTheme(currentTheme === "dark" ? "light" : "dark");
    });
  }

  /* ------------------------------------------------------------------------
     2. Responsive Hamburger Menu & Smooth Navigation
     ------------------------------------------------------------------------ */
  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const navMenu = document.getElementById("navMenu");
  const navLinks = document.querySelectorAll(".nav-link");

  function setMobileMenu(isOpen) {
    if (!hamburgerBtn || !navMenu) return;
    navMenu.classList.toggle("open", isOpen);
    hamburgerBtn.classList.toggle("open", isOpen);
    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    hamburgerBtn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  }

  if (hamburgerBtn && navMenu) {
    hamburgerBtn.addEventListener("click", () => {
      const isCurrentlyOpen = navMenu.classList.contains("open");
      setMobileMenu(!isCurrentlyOpen);
    });

    // Close mobile menu when a link is clicked
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setMobileMenu(false);
      });
    });

    // Close mobile menu on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu.classList.contains("open")) {
        setMobileMenu(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Active Navigation Highlighting & Back-to-Top Button
     ------------------------------------------------------------------------ */
  const sections = document.querySelectorAll("main section[id]");
  const backToTopBtn = document.getElementById("backToTopBtn");

  function updateActiveNavAndTopBtn() {
    const scrollPos = window.scrollY;

    // Show/hide Back-to-Top button after scrolling 360px
    if (backToTopBtn) {
      backToTopBtn.classList.toggle("visible", scrollPos > 360);
    }

    // Highlight the nav item corresponding to the current visible section
    let activeSectionId = "home";
    const offset = 120;

    sections.forEach((section) => {
      const sectionTop = section.offsetTop - offset;
      const sectionBottom = sectionTop + section.offsetHeight;
      if (scrollPos >= sectionTop && scrollPos < sectionBottom) {
        activeSectionId = section.id;
      }
    });

    // Map "education" section scroll position to keep navigation clean
    const mappedNavId = activeSectionId === "education" ? "activities" : activeSectionId;

    navLinks.forEach((link) => {
      const targetId = link.getAttribute("data-section");
      link.classList.toggle("active", targetId === mappedNavId);
    });
  }

  window.addEventListener("scroll", updateActiveNavAndTopBtn, { passive: true });
  updateActiveNavAndTopBtn();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ------------------------------------------------------------------------
     4. Hero Typing Animation
     ------------------------------------------------------------------------ */
  const typingElement = document.getElementById("typingText");
  const phrases = [
    "C & Python Programming",
    "HTML, CSS & JavaScript",
    "Problem Solving & Logic",
    "Database & SQL Basics",
    "Building Mini Projects"
  ];

  // Skip animation if user prefers reduced motion
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (typingElement && !prefersReducedMotion) {
    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = true;

    function runTypingEffect() {
      const currentPhrase = phrases[phraseIndex];

      if (isDeleting) {
        charIndex -= 1;
        typingElement.textContent = currentPhrase.substring(0, charIndex);
      } else {
        charIndex += 1;
        typingElement.textContent = currentPhrase.substring(0, charIndex);
      }

      let delay = isDeleting ? 45 : 85;

      if (!isDeleting && charIndex === currentPhrase.length) {
        isDeleting = true;
        delay = 1600; // Pause at full phrase
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        phraseIndex = (phraseIndex + 1) % phrases.length;
        delay = 350; // Pause before typing next phrase
      }

      setTimeout(runTypingEffect, delay);
    }

    setTimeout(runTypingEffect, 1400);
  }

  /* ------------------------------------------------------------------------
     5. Scroll-Based Reveal Animations (IntersectionObserver)
     ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px 0px" }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    // Immediate fallback if IntersectionObserver is unavailable
    revealElements.forEach((el) => el.classList.add("revealed"));
  }

  /* ------------------------------------------------------------------------
     6. Editable Skills (Hide/Remove Technologies Not Yet Learned)
     ------------------------------------------------------------------------ */
  const skillsSection = document.getElementById("skills");
  const toggleEditSkillsBtn = document.getElementById("toggleEditSkillsBtn");
  const resetSkillsBtn = document.getElementById("resetSkillsBtn");
  const skillsEditHint = document.getElementById("skillsEditHint");
  const skillItems = document.querySelectorAll(".skill-item[data-skill-id]");
  const REMOVED_SKILLS_KEY = "bca_portfolio_removed_skills";

  function getRemovedSkills() {
    try {
      const stored = localStorage.getItem(REMOVED_SKILLS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (err) {
      return [];
    }
  }

  function saveRemovedSkills(list) {
    try {
      localStorage.setItem(REMOVED_SKILLS_KEY, JSON.stringify(list));
    } catch (err) {
      // Ignore storage errors
    }
  }

  function applyRemovedSkills() {
    const removed = getRemovedSkills();
    skillItems.forEach((item) => {
      const skillId = item.getAttribute("data-skill-id");
      item.classList.toggle("hidden", removed.includes(skillId));
    });

    if (resetSkillsBtn) {
      resetSkillsBtn.classList.toggle("hidden", removed.length === 0);
    }
  }

  applyRemovedSkills();

  if (toggleEditSkillsBtn && skillsSection) {
    toggleEditSkillsBtn.addEventListener("click", () => {
      const isEditing = skillsSection.classList.toggle("skills-editing");
      toggleEditSkillsBtn.textContent = isEditing
        ? "Done Customizing Skills"
        : "Customize Skills (Hide / Remove)";
      if (skillsEditHint) {
        skillsEditHint.classList.toggle("hidden", !isEditing);
      }
    });
  }

  skillItems.forEach((item) => {
    const removeBtn = item.querySelector(".skill-remove-btn");
    if (!removeBtn) return;

    removeBtn.addEventListener("click", () => {
      const skillId = item.getAttribute("data-skill-id");
      const removed = getRemovedSkills();
      if (!removed.includes(skillId)) {
        removed.push(skillId);
        saveRemovedSkills(removed);
        applyRemovedSkills();
      }
    });
  });

  if (resetSkillsBtn) {
    resetSkillsBtn.addEventListener("click", () => {
      saveRemovedSkills([]);
      applyRemovedSkills();
    });
  }

  /* ------------------------------------------------------------------------
     7. Achievements Category Filter Tabs
     ------------------------------------------------------------------------ */
  const filterTabs = document.querySelectorAll(".filter-tab");
  const achievementCards = document.querySelectorAll(".achievement-card");

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selectedCategory = tab.getAttribute("data-filter");

      // Update active tab button state
      filterTabs.forEach((btn) => {
        const isSelected = btn === tab;
        btn.classList.toggle("active", isSelected);
        btn.setAttribute("aria-selected", String(isSelected));
      });

      // Filter achievement cards
      achievementCards.forEach((card) => {
        const cardCategory = card.getAttribute("data-category");
        const shouldShow = selectedCategory === "all" || cardCategory === selectedCategory;
        card.classList.toggle("hidden", !shouldShow);
      });
    });
  });

  /* ------------------------------------------------------------------------
     8. Reusable Preview Modal (Certificates, Proofs, Project Demos, Resume)
     ------------------------------------------------------------------------ */
  const previewModal = document.getElementById("previewModal");
  const modalTag = document.getElementById("modalTag");
  const modalTitle = document.getElementById("modalTitle");
  const modalMeta = document.getElementById("modalMeta");
  const modalVisual = document.getElementById("modalVisual");
  const modalDescription = document.getElementById("modalDescription");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalOkBtn = document.getElementById("modalOkBtn");

  let lastFocusedTrigger = null;

  function openModal({ tag, title, meta, visualTitle, visualSub, description }) {
    if (!previewModal) return;
    lastFocusedTrigger = document.activeElement;

    modalTag.textContent = tag;
    modalTitle.textContent = title;
    modalMeta.textContent = meta;
    modalDescription.textContent = description;

    // Safely build modal preview box using textContent (avoids XSS)
    modalVisual.innerHTML = "";
    const boxTitle = document.createElement("strong");
    boxTitle.style.display = "block";
    boxTitle.style.marginBottom = "6px";
    boxTitle.textContent = visualTitle;

    const boxSub = document.createElement("span");
    boxSub.style.fontSize = "0.86rem";
    boxSub.style.color = "var(--text-muted)";
    boxSub.textContent = visualSub;

    modalVisual.appendChild(boxTitle);
    modalVisual.appendChild(boxSub);

    previewModal.classList.remove("hidden");
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeModal() {
    if (!previewModal) return;
    previewModal.classList.add("hidden");
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeModal);
  if (modalOkBtn) modalOkBtn.addEventListener("click", closeModal);

  if (previewModal) {
    previewModal.addEventListener("click", (event) => {
      if (event.target === previewModal) {
        closeModal();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !previewModal.classList.contains("hidden")) {
        closeModal();
      }
    });
  }

  // Certificate preview buttons
  document.querySelectorAll(".view-cert-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal({
        tag: "Certificate Preview (Placeholder)",
        title: btn.dataset.title || "Certificate",
        meta: `${btn.dataset.issuer || ""} • ${btn.dataset.date || ""}`,
        visualTitle: "Certificate Image / PDF Placeholder",
        visualSub: "Save your real certificate image (e.g., images/cert-python.png) and link it here.",
        description: btn.dataset.summary || ""
      });
    });
  });

  // Achievement proof preview buttons
  document.querySelectorAll(".preview-proof-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal({
        tag: "Achievement Proof (Placeholder)",
        title: btn.dataset.title || "Achievement Proof",
        meta: `${btn.dataset.issuer || ""} • ${btn.dataset.date || ""}`,
        visualTitle: "Proof Document / Screenshot Placeholder",
        visualSub: "Replace with your official marksheet snippet, badge screenshot, or event certificate.",
        description: btn.dataset.summary || ""
      });
    });
  });

  // Project live demo buttons
  document.querySelectorAll(".project-demo-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      openModal({
        tag: "Project Demo Preview",
        title: btn.dataset.projectTitle || "Project Demo",
        meta: `Tech Stack: ${btn.dataset.projectStack || ""}`,
        visualTitle: "Interactive Demo Ready for Deployment",
        visualSub: "Host this project on GitHub Pages or Replit and update the Live Demo link in index.html.",
        description: btn.dataset.projectDesc || ""
      });
    });
  });

  // Download Resume button action
  const downloadResumeBtn = document.getElementById("downloadResumeBtn");
  if (downloadResumeBtn) {
    downloadResumeBtn.addEventListener("click", () => {
      openModal({
        tag: "Resume Action",
        title: "Add Your Resume PDF",
        meta: "BCA 1st-Year Student Resume Placeholder",
        visualTitle: "No Resume PDF Attached Yet",
        visualSub: "Save your PDF as assets/resume.pdf and update this button in index.html to an <a href=\"assets/resume.pdf\" download> link.",
        description: "Tip: As a 1st-year BCA student, keep your resume to 1 page highlighting your degree, skills, mini-projects, and certifications."
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Contact Form Validation (Client-Side Only)
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contactForm");
  const nameInput = document.getElementById("contactName");
  const emailInput = document.getElementById("contactEmail");
  const subjectInput = document.getElementById("contactSubject");
  const messageInput = document.getElementById("contactMessage");

  const nameError = document.getElementById("nameError");
  const emailError = document.getElementById("emailError");
  const subjectError = document.getElementById("subjectError");
  const messageError = document.getElementById("messageError");
  const formStatus = document.getElementById("formStatus");

  function setFieldError(inputEl, errorEl, message) {
    if (!inputEl || !errorEl) return;
    errorEl.textContent = message;
    inputEl.classList.toggle("input-error", Boolean(message));
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  if (contactForm) {
    // Clear individual field errors as the user types
    [
      [nameInput, nameError],
      [emailInput, emailError],
      [subjectInput, subjectError],
      [messageInput, messageError]
    ].forEach(([inputEl, errorEl]) => {
      if (inputEl) {
        inputEl.addEventListener("input", () => setFieldError(inputEl, errorEl, ""));
      }
    });

    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (formStatus) {
        formStatus.classList.add("hidden");
        formStatus.textContent = "";
      }

      const nameVal = nameInput.value.trim();
      const emailVal = emailInput.value.trim();
      const subjectVal = subjectInput.value.trim();
      const messageVal = messageInput.value.trim();

      let isValid = true;

      if (nameVal.length < 2) {
        setFieldError(nameInput, nameError, "Please enter your name (at least 2 characters).");
        isValid = false;
      } else {
        setFieldError(nameInput, nameError, "");
      }

      if (!isValidEmail(emailVal)) {
        setFieldError(emailInput, emailError, "Please enter a valid email address.");
        isValid = false;
      } else {
        setFieldError(emailInput, emailError, "");
      }

      if (subjectVal.length < 3) {
        setFieldError(subjectInput, subjectError, "Please enter a short subject.");
        isValid = false;
      } else {
        setFieldError(subjectInput, subjectError, "");
      }

      if (messageVal.length < 10) {
        setFieldError(messageInput, messageError, "Please write a message of at least 10 characters.");
        isValid = false;
      } else {
        setFieldError(messageInput, messageError, "");
      }

      if (!isValid) return;

      // Honest client-side feedback: does NOT pretend to send to a backend server
      const mailtoHref =
        "mailto:your.email@example.com?subject=" +
        encodeURIComponent(subjectVal) +
        "&body=" +
        encodeURIComponent(`From: ${nameVal} (${emailVal})\n\n${messageVal}`);

      if (formStatus) {
        formStatus.innerHTML = "";

        const statusText = document.createElement("span");
        statusText.textContent =
          "Validation passed! Since this static website has no backend server, your message was not sent automatically. ";

        const mailLink = document.createElement("a");
        mailLink.href = mailtoHref;
        mailLink.textContent = "Open in your Email App";

        formStatus.appendChild(statusText);
        formStatus.appendChild(mailLink);
        formStatus.classList.remove("hidden");
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Footer Current Year
     ------------------------------------------------------------------------ */
  const currentYearEl = document.getElementById("currentYear");
  if (currentYearEl) {
    currentYearEl.textContent = String(new Date().getFullYear());
  }
});
