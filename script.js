const menuToggle = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuToggle && navLinks) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isOpen));
    navLinks.classList.toggle("is-open", !isOpen);
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menuToggle.setAttribute("aria-expanded", "false");
      navLinks.classList.remove("is-open");
    });
  });
}

const year = document.querySelector("#current-year");
if (year) year.textContent = String(new Date().getFullYear());

const certificateFilters = document.querySelectorAll("[data-certificate-filter]");
const certificateCards = document.querySelectorAll(".certificate-card[data-provider]");
const certificateCount = document.querySelector("[data-certificate-count]");
const certificateGrid = document.querySelector(".certificate-grid");

if (certificateGrid) {
  certificateGrid.hidden = false;
  certificateCards.forEach((card) => {
    card.hidden = false;
  });
}

certificateFilters.forEach((button) => {
  button.addEventListener("click", () => {
    if (!certificateGrid) return;

    const filter = button.dataset.certificateFilter;
    let visibleCount = 0;

    certificateFilters.forEach((filterButton) => {
      filterButton.setAttribute("aria-pressed", String(filterButton === button));
    });

    certificateCards.forEach((card) => {
      const isVisible = filter === "all" || card.dataset.provider === filter;
      card.hidden = !isVisible;
      if (isVisible) visibleCount += 1;
    });

    if (certificateCount) {
      if (filter === "all") {
        certificateCount.textContent = `${visibleCount} certificates`;
      } else {
        const provider = filter === "anthropic" ? "Anthropic" : "Udemy";
        certificateCount.textContent = `${visibleCount} ${provider} certificates`;
      }
    }

    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    certificateGrid.scrollIntoView({ behavior, block: "start" });
  });
});

const assistant = document.querySelector(".portfolio-assistant");
const assistantToggle = document.querySelector(".assistant-toggle");
const assistantPanel = document.querySelector("#assistant-panel");
const assistantClose = document.querySelector(".assistant-close");
const assistantForm = document.querySelector("#assistant-form");
const assistantInput = document.querySelector("#assistant-question");
const assistantMessages = document.querySelector("#assistant-messages");

if (assistant && assistantToggle && assistantPanel && assistantForm && assistantInput && assistantMessages) {
  const stopWords = new Set(["a", "an", "and", "are", "about", "amit", "can", "does", "for", "from", "has", "how", "i", "in", "is", "me", "of", "on", "or", "rasale", "the", "this", "to", "what", "which", "who", "with"]);
  const sectionTitles = new Map();
  const portfolioContent = [];

  document.querySelectorAll("main section[id]").forEach((section) => {
    const heading = section.querySelector("h1, h2");
    const title = heading ? heading.innerText.replace(/\s+/g, " ").trim() : section.id;
    const keywords = normalize(`${title} ${section.id} ${section.querySelector(".eyebrow")?.innerText || ""}`);
    sectionTitles.set(section.id, title);

    const cards = section.querySelectorAll(".project-card, .experience-row, .expertise-card, .certificate-card");
    if (cards.length) {
      cards.forEach((card) => {
        const content = card.querySelector(".project-info, .certificate-info") || card;
        const cardTitle = content.querySelector("h3")?.innerText.replace(/\s+/g, " ").trim() || title;
        const description = content.querySelector("p:not(.project-type):not(.certificate-provider)")?.innerText.replace(/\s+/g, " ").trim();
        const searchText = content.innerText.replace(/\s+/g, " ").trim();
        portfolioContent.push({
          sectionId: section.id,
          title,
          keywords,
          text: description ? `${cardTitle} — ${description}` : cardTitle,
          searchText,
        });
      });
      return;
    }

    section.querySelectorAll("h3, p, li, .stack-item span, .contact-details a, .resume-actions a").forEach((node) => {
      if (node.matches(".eyebrow, .project-type, .certificate-provider, .caption-label, .section-heading .eyebrow")) return;
      const text = node.innerText.replace(/\s+/g, " ").trim();
      if (text.length > 2) portfolioContent.push({ sectionId: section.id, title, keywords, text, searchText: text });
    });
  });

  const intents = [
    { pattern: /\b(phone|number|call)\b/, sectionId: "contact", extraTerms: ["98606"] },
    { pattern: /\b(email|mail)\b/, sectionId: "contact", extraTerms: ["amitrasale4411"] },
    { pattern: /\blinkedin\b/, sectionId: "contact", extraTerms: ["linkedin"] },
    { pattern: /\b(contact|reach)\b/, sectionId: "contact", extraTerms: ["amitrasale4411"] },
    { pattern: /\b(cv|resume|download|preview)\b/, sectionId: "home", extraTerms: ["resume"] },
    { pattern: /\b(certificates?|certifications?)\b/, sectionId: "certificates" },
    { pattern: /\b(experience|careers?|jobs?|employers?|companies)\b/, sectionId: "experience" },
    { pattern: /\b(projects?|portfolio|built|work(?:s|ed|ing)?)\b/, sectionId: "projects" },
    { pattern: /\b(skills?|tools?|stack|technolog(?:y|ies)|languages?|databases?|cloud|frameworks?|models?)\b/, sectionId: "toolkit" },
    { pattern: /\b(ai|python|backend|genai|generative|llm|rag)\b/, sectionId: "expertise" },
    { pattern: /\b(about|background|who|amit|rasale)\b/, sectionId: "about" },
  ];

  function normalize(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9+@.]+/g, " ").trim();
  }

  function appendMessage(text, role, results = []) {
    const message = document.createElement("div");
    message.className = `assistant-message assistant-message--${role}`;
    const paragraph = document.createElement("p");
    paragraph.textContent = text;
    message.append(paragraph);

    results.forEach((result) => {
      const snippet = document.createElement("p");
      snippet.className = "assistant-result";
      snippet.textContent = result.text;
      const link = document.createElement("a");
      link.className = "assistant-result-link";
      link.href = `#${result.sectionId}`;
      link.textContent = `Open ${sectionTitles.get(result.sectionId)}`;
      message.append(snippet, link);
    });

    assistantMessages.append(message);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
    return message;
  }

  function appendAiAnswer(answer, sources = []) {
    const message = document.createElement("div");
    message.className = "assistant-message assistant-message--bot";
    const paragraph = document.createElement("p");
    paragraph.textContent = answer;
    message.append(paragraph);

    sources.forEach((source) => {
      const href = typeof source.url === "string" ? source.url : "";
      if (/^(https?:\/\/|#[a-zA-Z0-9_-]+$)/.test(href)) {
        const link = document.createElement("a");
        link.className = "assistant-result-link";
        link.href = href;
        link.textContent = `Source: ${source.title || "Portfolio content"}`;
        if (/^https?:\/\//.test(href)) {
          link.target = "_blank";
          link.rel = "noreferrer";
        }
        message.append(link);
      } else {
        const label = document.createElement("p");
        label.className = "assistant-result";
        label.textContent = `Source: ${source.title || "Portfolio content"}`;
        message.append(label);
      }
    });

    assistantMessages.append(message);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
  }

  function answerQuestion(question) {
    const normalized = normalize(question);
    if (/^(hi|hello|hey|good morning|good afternoon)$/.test(normalized)) {
      appendMessage("Hi! Ask me about Amit’s experience, projects, skills, résumé, certificates, or contact details.", "bot");
      return;
    }

    const intent = intents.find((item) => item.pattern.test(normalized));
    const words = normalized.split(/\s+/)
      .map((word) => word.endsWith("ies") ? `${word.slice(0, -3)}y` : word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word)
      .filter((word) => word.length > 1 && !stopWords.has(word));
    const terms = [...new Set([...words, ...(intent?.extraTerms || [])])];
    const results = portfolioContent
      .map((item) => {
        const content = normalize(`${item.keywords} ${item.searchText}`);
        const matchedTerms = terms.filter((term) => content.includes(term));
        const score = matchedTerms.length + (item.sectionId === intent?.sectionId ? 3 : 0);
        return { ...item, score };
      })
      .filter((item) => item.score > 0)
      .sort((first, second) => second.score - first.score)
      .filter((item, index, matches) => matches.findIndex((match) => match.text === item.text) === index)
      .slice(0, 3);

    if (results.length) {
      appendMessage("Here’s what I found on Amit’s portfolio:", "bot", results);
    } else {
      appendMessage("I couldn’t find that detail on this page. Try asking about Amit’s projects, experience, skills, certificates, résumé, or contact information.", "bot");
    }
  }

  async function submitQuestion(question) {
    const trimmed = question.trim();
    if (!trimmed) return;
    appendMessage(trimmed, "user");
    const pending = appendMessage("Searching Amit’s profile…", "bot");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch(assistant.dataset.apiUrl || "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`AI backend returned HTTP ${response.status}`);
      }

      const result = await response.json();
      if (typeof result.answer !== "string" || !result.answer.trim()) {
        throw new Error("AI backend returned an empty answer");
      }

      pending.remove();
      appendAiAnswer(result.answer, Array.isArray(result.sources) ? result.sources : []);
    } catch (error) {
      pending.remove();
      console.warn("Portfolio AI is unavailable; using local page search.", error);
      appendMessage("The AI service isn’t available right now; I’ll search the portfolio page instead.", "bot");
      answerQuestion(trimmed);
    } finally {
      window.clearTimeout(timeout);
      assistantInput.value = "";
      assistantInput.focus();
    }
  }

  function setAssistantOpen(isOpen, restoreFocus = true) {
    assistantPanel.hidden = !isOpen;
    assistantToggle.setAttribute("aria-expanded", String(isOpen));
    if (isOpen) assistantInput.focus();
    else if (restoreFocus) assistantToggle.focus();
  }

  assistantToggle.addEventListener("click", () => setAssistantOpen(assistantPanel.hidden));
  assistantClose?.addEventListener("click", () => setAssistantOpen(false));
  assistantForm.addEventListener("submit", (event) => {
    event.preventDefault();
    submitQuestion(assistantInput.value);
  });

  assistant.querySelectorAll("[data-assistant-prompt]").forEach((button) => {
    button.addEventListener("click", () => submitQuestion(button.dataset.assistantPrompt));
  });

  assistantMessages.addEventListener("click", (event) => {
    if (event.target.closest(".assistant-result-link")) setAssistantOpen(false, false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !assistantPanel.hidden) setAssistantOpen(false);
  });
}
