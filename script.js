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
  const stopWords = new Set(["a", "an", "and", "are", "as", "at", "amit", "be", "been", "but", "by", "can", "could", "did", "do", "does", "for", "from", "give", "he", "her", "him", "his", "i", "in", "is", "it", "me", "of", "on", "or", "please", "rasale", "she", "tell", "that", "the", "their", "them", "there", "these", "they", "this", "to", "was", "were", "what", "when", "where", "which", "who", "why", "with", "would", "you", "your"]);
  const sectionTitles = new Map();
  const portfolioContent = [];
  const synonymGroups = [
    { sectionIds: ["about"], terms: ["about", "bio", "background", "profile", "introduction"] },
    { sectionIds: ["contact"], terms: ["contact", "reach", "email", "mail", "phone", "mobile", "call", "location", "located", "based", "city", "country", "linkedin"] },
    { sectionIds: ["experience"], terms: ["experience", "career", "employment", "job", "role", "position", "company", "employer", "work", "worked", "working"] },
    { sectionIds: ["projects"], terms: ["project", "portfolio", "built", "build", "developed", "product", "solution", "application", "app", "achievement", "impact", "outcome"] },
    { sectionIds: ["toolkit", "expertise"], terms: ["skill", "capability", "tool", "technology", "stack", "framework", "language", "programming", "database", "cloud", "backend", "frontend", "model", "ai", "genai", "generative", "llm", "rag", "agent"] },
    { sectionIds: ["certificates"], terms: ["certificate", "certification", "course", "training"] },
    { sectionIds: ["home"], terms: ["resume", "cv", "download", "preview"] },
  ];
  const broadSearchPattern = /\b(everything|overview|summary|summarize|all|full profile)\b/;
  const broadSectionIds = new Set(["about", "expertise", "experience", "projects", "toolkit", "certificates"]);

  document.querySelectorAll("main section[id]").forEach((section) => {
    const heading = section.querySelector("h1, h2");
    const title = heading ? cleanText(heading) : section.id;
    const keywords = `${title} ${section.id} ${cleanText(section.querySelector(".eyebrow"))}`;
    sectionTitles.set(section.id, title);

    if (section.id === "toolkit") {
      section.querySelectorAll(".stack-group").forEach((group) => {
        const label = cleanText(group.querySelector(".stack-label"));
        const skills = [...group.querySelectorAll(".stack-item span")].map(cleanText).filter(Boolean);
        if (!label || !skills.length) return;
        portfolioContent.push({
          sectionId: section.id,
          title,
          label,
          keywords: normalize(`${keywords} ${label} ${skills.join(" ")}`),
          passages: [skills.join(", ")],
          text: label,
          searchText: skills.join(" "),
          isStructuredGroup: true,
        });
      });
    }

    const cards = section.querySelectorAll(".project-card, .experience-row, .expertise-card, .certificate-card");
    if (cards.length) {
      cards.forEach((card) => {
        const content = card.querySelector(".project-info, .certificate-info") || card;
        const cardTitle = cleanText(content.querySelector("h3")) || title;
        const passages = [...content.querySelectorAll("h3, p:not(.project-type):not(.certificate-provider), li, span, .stack-item span, .contact-details a, .resume-actions a")]
          .filter((node) => !node.matches(".eyebrow, .project-type, .certificate-provider, .caption-label, .section-heading .eyebrow, .stack-label"))
          .map(cleanText)
          .filter((text) => text.length > 2);
        const searchText = passages.join(" ");
        portfolioContent.push({
          sectionId: section.id,
          title,
          label: cardTitle,
          keywords: normalize(`${keywords} ${cardTitle}`),
          passages: [...new Set(passages)],
          text: cardTitle,
          searchText,
        });
      });
      return;
    }

    section.querySelectorAll("h3, p, li, span, .stack-item span, .contact-details a, .resume-actions a").forEach((node) => {
      if (node.matches(".eyebrow, .project-type, .certificate-provider, .caption-label, .section-heading .eyebrow, .stack-label")) return;
      if (section.id === "toolkit" && node.closest(".stack-group")) return;
      const text = cleanText(node);
      if (text.length > 2) portfolioContent.push({
        sectionId: section.id,
        title,
        label: title,
        keywords: normalize(keywords),
        passages: [text],
        text,
        searchText: text,
      });
    });
  });

  function normalize(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9+@.]+/g, " ").trim();
  }

  function cleanText(node) {
    return node?.innerText.replace(/\s+/g, " ").trim() || "";
  }

  function tokenize(value) {
    return normalize(value).split(/\s+/)
      .map((word) => word.endsWith("ies") && word.length > 4
        ? `${word.slice(0, -3)}y`
        : word.endsWith("s") && !word.endsWith("ss") && word.length > 3
          ? word.slice(0, -1)
          : word)
      .filter((word) => word.length > 1 && !stopWords.has(word));
  }

  function editDistance(left, right) {
    let previous = Array.from({ length: right.length + 1 }, (_value, index) => index);
    for (let leftIndex = 0; leftIndex < left.length; leftIndex += 1) {
      const current = [leftIndex + 1];
      for (let rightIndex = 0; rightIndex < right.length; rightIndex += 1) {
        current.push(Math.min(
          current[rightIndex] + 1,
          previous[rightIndex + 1] + 1,
          previous[rightIndex] + (left[leftIndex] === right[rightIndex] ? 0 : 1),
        ));
      }
      previous = current;
    }
    return previous[right.length];
  }

  const vocabulary = new Set(portfolioContent.flatMap((item) => tokenize(`${item.label} ${item.keywords} ${item.searchText}`)));

  function getQueryTerms(question) {
    const originalTerms = new Set(tokenize(question));
    const weightedTerms = new Map([...originalTerms].map((term) => [term, 1]));
    synonymGroups.forEach((group) => {
      if (group.terms.some((term) => originalTerms.has(term))) {
        group.terms.forEach((term) => {
          weightedTerms.set(term, Math.max(weightedTerms.get(term) || 0, 0.35));
        });
      }
    });

    [...weightedTerms.keys()].forEach((term) => {
      if (term.length < 5 || vocabulary.has(term)) return;
      let closestTerm = "";
      let closestDistance = Infinity;
      vocabulary.forEach((candidate) => {
        if (Math.abs(candidate.length - term.length) > 2) return;
        const distance = editDistance(term, candidate);
        if (distance < closestDistance) {
          closestTerm = candidate;
          closestDistance = distance;
        }
      });
      const allowedDistance = Math.max(1, Math.floor(term.length * 0.2));
      if (closestTerm && closestDistance <= allowedDistance) {
        weightedTerms.set(closestTerm, Math.max(weightedTerms.get(closestTerm) || 0, 0.45));
      }
    });
    return { originalTerms, weightedTerms };
  }

  function getQuestionIntents(question, originalTerms) {
    const sections = new Set();
    synonymGroups.forEach((group) => {
      if (group.terms.some((term) => originalTerms.has(term))) {
        group.sectionIds.forEach((sectionId) => sections.add(sectionId));
      }
    });
    if (/\b(who|about|background|bio|profile)\b/.test(normalize(question))) sections.add("about");
    const broad = broadSearchPattern.test(normalize(question));
    if (broad && (!sections.size || sections.has("about"))) {
      broadSectionIds.forEach((sectionId) => sections.add(sectionId));
    }
    return { sections, broad };
  }

  function appendMessage(text, role, results = []) {
    const message = document.createElement("div");
    message.className = `assistant-message assistant-message--${role}`;
    const paragraph = document.createElement("p");
    if (role === "bot") paragraph.className = "assistant-local-status";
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
      return appendMessage("Hi! Ask me about Amit’s experience, projects, skills, résumé, certificates, or contact details.", "bot");
    }

    const { originalTerms, weightedTerms } = getQueryTerms(question);
    const { sections: intentSections, broad } = getQuestionIntents(question, originalTerms);
    const rankedResults = portfolioContent
      .map((item) => {
        const contentTerms = new Set(tokenize(`${item.label} ${item.keywords} ${item.searchText}`));
        const titleTerms = new Set(tokenize(`${item.label} ${item.title}`));
        let score = 0;
        weightedTerms.forEach((weight, term) => {
          if (contentTerms.has(term)) score += (originalTerms.has(term) ? 3 : 0.65) * weight;
          if (titleTerms.has(term)) score += (originalTerms.has(term) ? 2 : 0.5) * weight;
        });
        if (intentSections.has(item.sectionId)) score += 7;
        if (item.isStructuredGroup && intentSections.has(item.sectionId)) score += 2;
        if (broad && broadSectionIds.has(item.sectionId)) score += 2;
        if (intentSections.has(item.sectionId) && item.passages.some((passage) => passage.length < 45 && !/[.!?]/.test(passage))) {
          score += 1;
        }

        const passageMatches = item.passages
          .map((passage) => {
            const passageTerms = new Set(tokenize(passage));
            let passageScore = 0;
            weightedTerms.forEach((weight, term) => {
              if (passageTerms.has(term)) passageScore += (originalTerms.has(term) ? 2 : 0.5) * weight;
            });
            return { passage, score: passageScore };
          })
          .filter((match) => match.score > 0)
          .sort((first, second) => second.score - first.score)
          .slice(0, 2)
          .map((match) => match.passage);

        if (score > 0 && passageMatches.length === 0 && item.passages.length) {
          passageMatches.push(...item.passages.slice(0, item.sectionId === "experience" ? 2 : 1));
        }
        return {
          ...item,
          score,
          answerText: passageMatches.length
            ? `${item.label}: ${passageMatches.join(" ")}`
            : item.label,
        };
      })
      .filter((item) => item.score > 0)
      .sort((first, second) => second.score - first.score)
      .filter((item, index, matches) => matches.findIndex((match) => match.answerText === item.answerText) === index);
    const results = [];
    intentSections.forEach((sectionId) => {
      const sectionResult = rankedResults.find((item) => item.sectionId === sectionId);
      if (sectionResult && !results.includes(sectionResult)) results.push(sectionResult);
    });
    rankedResults.forEach((item) => {
      if (results.length < (broad ? 5 : 3) && !results.includes(item)) results.push(item);
    });
    results.length = Math.min(results.length, broad ? 5 : 3);

    if (results.length) {
      return appendMessage("I’ll search the portfolio page instead.", "bot", results.map((item) => ({
        ...item,
        text: item.answerText,
      })));
    }
    return appendMessage(
      "I’ll search the portfolio page instead. I couldn’t find a close match; try asking about Amit’s projects, experience, skills, certificates, résumé, or contact details.",
      "bot",
    );
  }

  async function submitQuestion(question) {
    const trimmed = question.trim();
    if (!trimmed) return;
    appendMessage(trimmed, "user");
    const localAnswer = answerQuestion(trimmed);
    assistantInput.value = "";
    assistantInput.focus();
    if (/^(hi|hello|hey|good morning|good afternoon)$/i.test(normalize(trimmed))) {
      return;
    }

    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 4000);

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

      localAnswer.remove();
      appendAiAnswer(result.answer, Array.isArray(result.sources) ? result.sources : []);
    } catch (error) {
      const localStatus = localAnswer.querySelector(".assistant-local-status");
      if (localStatus) {
        localStatus.textContent = "The AI service isn’t available right now; I’ll search the portfolio page instead.";
      }
      if (error.name !== "AbortError") {
        console.info("AI request failed; the immediate portfolio search remains available.", error);
      }
    } finally {
      window.clearTimeout(timeout);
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

const analyticsRoot = document.querySelector("[data-analytics-api-url]");
const analyticsConsentNotice = document.querySelector("#analytics-consent");
const analyticsConsentKey = "portfolio-aggregate-analytics-consent";

if (analyticsRoot && analyticsConsentNotice) {
  let analyticsConsent = null;
  try {
    analyticsConsent = window.localStorage.getItem(analyticsConsentKey);
  } catch (error) {
    console.info("Analytics consent could not be read from local storage.", error);
  }

  function recordAggregateEvent(eventType, target) {
    const endpoint = analyticsRoot.dataset.analyticsApiUrl;
    if (analyticsConsent !== "accepted" || !endpoint) return;

    const configuredEndpoint = new URL(endpoint, window.location.href);
    const assistantEndpoint = new URL(
      analyticsRoot.dataset.apiUrl || endpoint,
      window.location.href,
    );
    const analyticsEndpoint = endpoint.startsWith("/") && assistantEndpoint.origin !== window.location.origin
      ? new URL(endpoint, assistantEndpoint)
      : configuredEndpoint;

    fetch(analyticsEndpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: eventType, target }),
      keepalive: true,
    })
      .then((response) => {
        if (!response.ok) throw new Error(`Analytics endpoint returned HTTP ${response.status}.`);
      })
      .catch((error) => console.info("Aggregate analytics could not be sent.", error));
  }

  function chooseAnalyticsConsent(choice) {
    analyticsConsent = choice;
    try {
      window.localStorage.setItem(analyticsConsentKey, choice);
    } catch (error) {
      console.info("Analytics consent could not be saved in local storage.", error);
    }
    analyticsConsentNotice.hidden = true;
    if (choice === "accepted") recordAggregateEvent("page_view", "portfolio");
  }

  analyticsConsentNotice.hidden = analyticsConsent === "accepted" || analyticsConsent === "declined";
  if (analyticsConsent === "accepted") recordAggregateEvent("page_view", "portfolio");

  document.querySelector("#analytics-accept")?.addEventListener("click", () => {
    chooseAnalyticsConsent("accepted");
  });
  document.querySelector("#analytics-decline")?.addEventListener("click", () => {
    chooseAnalyticsConsent("declined");
  });
  document.querySelector("#analytics-settings")?.addEventListener("click", () => {
    analyticsConsentNotice.hidden = false;
  });
  document.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest('a[href^="#"]') : null;
    const target = link?.getAttribute("href")?.slice(1);
    if (target && document.getElementById(target)) recordAggregateEvent("section_click", target);
  });
}
