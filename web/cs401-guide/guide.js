import { glossary } from "./glossary.js";

const content = document.getElementById("guide-content");
const topicsNav = document.getElementById("guide-topics");
const pager = document.getElementById("guide-pager");
const menu = document.getElementById("guide-menu");
const tooltip = document.getElementById("guide-tooltip");
const chapterLinks = [...menu.querySelectorAll("[data-chapter]")];
const chapterOrder = chapterLinks.map((link) => link.dataset.chapter);
const narrow = window.matchMedia("(max-width: 820px)");
const chapters = new Map();
const termPattern = Object.keys(glossary).join("|");
const codeTerms = new RegExp(`\\b(?:${termPattern})\\b`, "gi");
const proseTerms = new RegExp(`\\b(?:${termPattern})\\b`, "g");
const ambiguousProse = new Set(["IF", "NOT", "OR", "AND", "ADD", "TEST", "CALL"]);
let navigationId = 0;
let activeTerm = null;
let pinned = false;
let hideTimer;

function currentRoute() {
  const [chapter, topic] = window.location.hash.slice(1).split("/");
  return chapterOrder.includes(chapter) ? { chapter, topic } : { chapter: "overview" };
}

function chapterLabel(chapter) {
  return chapterLinks.find((link) => link.dataset.chapter === chapter).textContent;
}

function decorateTerms(region) {
  const walker = document.createTreeWalker(region, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      if (!node.data.trim() || node.parentElement.closest("a, button, script, style, kbd")) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    }
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    const insideCode = !!node.parentElement.closest("code, pre");
    const matches = [...node.data.matchAll(insideCode ? codeTerms : proseTerms)]
      .filter(([word]) => insideCode || !ambiguousProse.has(word));
    if (!matches.length) continue;
    const fragment = document.createDocumentFragment();
    let start = 0;
    for (const { 0: word, index } of matches) {
      const term = word.toUpperCase();
      const button = document.createElement("button");
      button.type = "button";
      button.className = "guide-term";
      button.dataset.term = term;
      button.textContent = word;
      button.setAttribute("aria-description", glossary[term]);
      fragment.append(node.data.slice(start, index), button);
      start = index + word.length;
    }
    fragment.append(node.data.slice(start));
    node.replaceWith(fragment);
  }
}

async function loadChapter(chapter) {
  if (chapters.has(chapter)) return chapters.get(chapter);
  const response = await fetch(`/cs401-guide/${chapter}.html`);
  if (!response.ok) throw new Error("Chapter unavailable");
  const template = document.createElement("template");
  template.innerHTML = await response.text();
  const container = document.createElement("div");
  container.append(template.content);
  for (const table of container.querySelectorAll("table")) {
    const wrapper = document.createElement("div");
    wrapper.className = "guide-table";
    wrapper.tabIndex = 0;
    wrapper.setAttribute("role", "region");
    wrapper.setAttribute("aria-label", "Study table");
    table.before(wrapper);
    wrapper.append(table);
  }
  chapters.set(chapter, container);
  return container;
}

function topicHref(chapter, section) {
  return `#${chapter}/${section.id.slice("topic-".length)}`;
}

function renderPager(chapter, topics, index) {
  const chapterIndex = chapterOrder.indexOf(chapter);
  const previousChapter = chapterOrder[chapterIndex - 1];
  const nextChapter = chapterOrder[chapterIndex + 1];
  const destinations = [
    topics[index - 1] ? [topicHref(chapter, topics[index - 1]), "Previous topic"] :
      previousChapter ? [`#${previousChapter}`, chapterLabel(previousChapter)] : null,
    topics[index + 1] ? [topicHref(chapter, topics[index + 1]), "Next topic"] :
      nextChapter ? [`#${nextChapter}`, chapterLabel(nextChapter)] : null
  ];
  pager.replaceChildren();
  destinations.forEach((target, direction) => {
    if (!target) return;
    const link = document.createElement("a");
    link.href = target[0];
    link.textContent = direction ? `${target[1]} →` : `← ${target[1]}`;
    pager.append(link);
  });
  pager.hidden = !pager.childElementCount;
}

async function showRoute(moveFocus = false) {
  const request = ++navigationId;
  closeHint();
  const { chapter, topic } = currentRoute();
  for (const link of chapterLinks) {
    if (link.dataset.chapter === chapter) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  content.setAttribute("aria-busy", "true");
  try {
    const chapterContent = await loadChapter(chapter);
    if (request !== navigationId) return;
    if (!content.contains(chapterContent)) content.replaceChildren(chapterContent);
    const topics = [...chapterContent.querySelectorAll(".guide-topic")];
    const current = topics.find((section) => section.id === `topic-${topic}`) || topics[0];
    topicsNav.replaceChildren();
    topicsNav.hidden = topics.length === 0;
    for (const section of topics) {
      section.hidden = section !== current;
      const link = document.createElement("a");
      link.href = topicHref(chapter, section);
      link.textContent = section.querySelector("h2").textContent;
      if (!section.hidden) link.setAttribute("aria-current", "location");
      topicsNav.append(link);
    }
    const reading = current || chapterContent;
    if (!reading.dataset.hasGlossary) {
      decorateTerms(reading);
      reading.dataset.hasGlossary = "true";
    }
    const title = current ? current.querySelector("h2") : chapterContent.querySelector("h1");
    document.title = `${current ? title.textContent : chapterLabel(chapter)} · CS401`;
    renderPager(chapter, topics, topics.indexOf(current));
    if (moveFocus) {
      title.tabIndex = -1;
      title.focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  } catch (_) {
    if (request !== navigationId) return;
    topicsNav.hidden = true;
    pager.hidden = true;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "mcq-btn";
    retry.textContent = "Try loading the chapter again";
    retry.addEventListener("click", () => showRoute(true));
    const notice = document.createElement("p");
    notice.setAttribute("role", "alert");
    notice.textContent = "This chapter could not be loaded.";
    content.replaceChildren(notice, retry);
    if (moveFocus) retry.focus();
  } finally {
    if (request === navigationId) content.setAttribute("aria-busy", "false");
  }
}

function showHint(term) {
  clearTimeout(hideTimer);
  activeTerm = term;
  tooltip.textContent = glossary[term.dataset.term];
  tooltip.hidden = false;
  const anchor = term.getBoundingClientRect();
  const width = tooltip.offsetWidth;
  const left = Math.min(Math.max(anchor.left, 8), window.innerWidth - width - 8);
  const above = anchor.top - tooltip.offsetHeight - 5;
  tooltip.style.left = `${left}px`;
  tooltip.style.top = `${above >= 6 ? above : anchor.bottom + 5}px`;
}

function closeHint() {
  clearTimeout(hideTimer);
  tooltip.hidden = true;
  activeTerm = null;
  pinned = false;
}

function deferCloseHint() {
  clearTimeout(hideTimer);
  if (!pinned && document.activeElement !== activeTerm) hideTimer = setTimeout(closeHint, 180);
}

function paintQuizItem(item, reveal, selected = null) {
  const answer = item.dataset.ans;
  for (const option of item.querySelectorAll(".mcq-opt")) {
    option.classList.toggle("correct", reveal && option.dataset.letter === answer);
    option.classList.toggle("wrong", option === selected && option.dataset.letter !== answer);
    option.setAttribute("aria-pressed", String(option === selected));
  }
  item.classList.toggle("revealed", reveal);
}

content.addEventListener("pointerover", (event) => {
  const term = event.target.closest(".guide-term");
  if (term && event.pointerType !== "touch" && !pinned) showHint(term);
});
content.addEventListener("pointerout", (event) => {
  if (event.target.closest(".guide-term") === activeTerm) deferCloseHint();
});
content.addEventListener("focusin", (event) => {
  const term = event.target.closest(".guide-term");
  if (term) {
    if (activeTerm !== term) pinned = false;
    showHint(term);
  }
});
content.addEventListener("focusout", (event) => {
  if (activeTerm && event.target === activeTerm && !pinned) closeHint();
});
tooltip.addEventListener("pointerenter", () => clearTimeout(hideTimer));
tooltip.addEventListener("pointerleave", deferCloseHint);
window.addEventListener("resize", closeHint);
window.addEventListener("scroll", closeHint, { passive: true, capture: true });
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && activeTerm) closeHint();
});

document.addEventListener("click", (event) => {
  const term = event.target.closest(".guide-term");
  if (term) {
    if (pinned && activeTerm === term) closeHint();
    else {
      pinned = true;
      showHint(term);
    }
    return;
  }
  if (!tooltip.contains(event.target)) closeHint();
});

content.addEventListener("click", (event) => {
  const option = event.target.closest(".mcq-opt");
  const action = event.target.closest("[data-quiz-action]");
  if (option) paintQuizItem(option.closest(".mcq-item"), true, option);
  if (action) {
    for (const item of action.closest(".mcq-box").querySelectorAll(".mcq-item")) {
      paintQuizItem(item, action.dataset.quizAction === "reveal");
    }
  }
});

menu.open = !narrow.matches;
narrow.addEventListener("change", () => { menu.open = !narrow.matches; });
menu.addEventListener("click", (event) => {
  if (narrow.matches && event.target.closest("a[href^='#']")) menu.open = false;
});
document.querySelector(".guide-skip").addEventListener("click", (event) => {
  event.preventDefault();
  document.getElementById("guide-main").focus();
});
window.addEventListener("hashchange", () => showRoute(true));
showRoute();
