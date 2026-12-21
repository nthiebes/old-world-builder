const ALLOWED_TAGS = new Set([
  "h2",
  "h3",
  "h4",
  "p",
  "ul",
  "ol",
  "li",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "br",
  "hr",
  "blockquote",
  "sup",
  "sub",
  "dl",
  "dt",
  "dd",
  "div",
  "span",
  "a",
]);

const DROP_SELECTORS = [
  "script",
  "style",
  "noscript",
  "iframe",
  "object",
  "embed",
  "form",
  "input",
  "button",
  "svg",
  "img",
  "video",
  "audio",
  "canvas",
  ".minimal-source",
  ".page-actions",
  ".copy-note",
  ".breadcrumb__wrapper",
  ".cross-reference",
  ".entry-nav",
  ".additional-links",
  ".page-title",
];

const SAFE_CLASSES = new Set([
  "magic-item__header",
  "magic-item__name",
  "magic-item__cost",
  "spell__header",
  "spell__name",
  "unit-profile__details",
  "unit-profile__details--points",
  "unit-profile__details--unit-category",
  "unit-profile__details--troop-type",
  "unit-profile__details__link",
  "table-wrapper",
  "unit-profile-table",
  "detailed-link",
  "section-intro",
  "nowrap",
]);

const SAFE_CLASS_RE = /^[a-zA-Z0-9_-]+$/;

export const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const resolveRuleHref = (href) => {
  if (!href) return null;
  try {
    const url = new URL(href, "https://tow.whfb.app/");
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.href;
  } catch {
    return null;
  }
};

export const sanitizeClass = (value = "") =>
  String(value)
    .split(/\s+/)
    .filter((name) => SAFE_CLASSES.has(name) && SAFE_CLASS_RE.test(name))
    .join(" ");

const serializeNode = (node) => {
  if (node.nodeType === 3) {
    return escapeHtml(node.textContent);
  }
  if (node.nodeType !== 1) {
    return "";
  }

  const tag = node.tagName.toLowerCase();
  const children = () =>
    Array.from(node.childNodes).map(serializeNode).join("");

  if (!ALLOWED_TAGS.has(tag)) {
    return children();
  }

  let attrs = "";
  if (tag === "a") {
    const href = resolveRuleHref(node.getAttribute("href"));
    if (!href) {
      return children();
    }
    attrs = ` href="${escapeHtml(
      href,
    )}" target="_blank" rel="noopener noreferrer"`;
  }

  if (tag === "td" || tag === "th") {
    for (const attr of ["colspan", "rowspan"]) {
      const value = node.getAttribute(attr);
      if (value && /^\d+$/.test(value)) {
        attrs += ` ${attr}="${value}"`;
      }
    }
  }

  if (["div", "span", "table", "th", "td"].includes(tag)) {
    const className = sanitizeClass(node.getAttribute("class") || "");
    if (className) {
      attrs += ` class="${escapeHtml(className)}"`;
    }
  }

  if (tag === "br" || tag === "hr") {
    return `<${tag}>`;
  }

  return `<${tag}${attrs}>${children()}</${tag}>`;
};

const contentCache = new Map();

export const fetchRuleContent = async (url) => {
  if (!url) return null;
  if (contentCache.has(url)) return contentCache.get(url);

  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const html = await response.text();
    const doc = new DOMParser().parseFromString(html, "text/html");
    const main = doc.querySelector("main");
    if (!main) return null;

    const title =
      main.querySelector("#page-title")?.textContent?.trim() ||
      main.querySelector(".page-title")?.textContent?.trim() ||
      null;
    const pageRef =
      main
        .querySelector(".page-reference")
        ?.textContent?.replace(/\s+/g, " ")
        .trim() || null;

    const clone = main.cloneNode(true);
    clone
      .querySelectorAll(DROP_SELECTORS.join(","))
      .forEach((element) => element.remove());
    clone.querySelectorAll("p").forEach((paragraph) => {
      if (!paragraph.textContent.trim()) {
        paragraph.remove();
      }
    });

    const content = Array.from(clone.childNodes).map(serializeNode).join("");
    if (!content.trim()) return null;
    const result = { html: content, title, pageRef };
    contentCache.set(url, result);
    return result;
  } catch {
    return null;
  }
};
