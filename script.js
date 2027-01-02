// ===== EDIT YOUR DETAILS HERE =====
const CONFIG = {
  accessKey: "6f720926-78c7-4afb-a901-a97d7a011434", // from web3forms.com - needed to receive form messages
  email: "",     // e.g. "yourname@gmail.com"
  github: "https://github.com/propramod07", // e.g. "https://github.com/your-username"
  linkedin: ""   // e.g. "https://www.linkedin.com/in/your-id"
};
// ==================================

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Mobile menu
const menuBtn = $("#menuBtn");
const navLinks = $("#navLinks");
function setMenu(open) {
  navLinks.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("open")));
navLinks.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
document.addEventListener("click", (e) => { if (!e.target.closest(".nav")) setMenu(false); });

// Scroll progress bar and active nav link
const sections = [...$$("main section")];
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  $("#progress").style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  let current = sections[0].id;
  sections.forEach((s) => { if (s.getBoundingClientRect().top <= window.innerHeight * 0.4) current = s.id; });
  if (window.scrollY >= max - 2) current = sections[sections.length - 1].id;
  $$(".nav-links a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + current));
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Reveal on scroll
if ("IntersectionObserver" in window) {
  document.documentElement.classList.add("js");
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("show");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  $$(".reveal").forEach((el) => observer.observe(el));
}

// Typing effect
const roles = ["Computer Science Student", "Aspiring Data Analyst", "Python & C Programmer"];
let role = 0, chars = roles[0].length, deleting = true;
function type() {
  chars += deleting ? -1 : 1;
  $("#typed").textContent = roles[role].slice(0, chars);
  let delay = deleting ? 40 : 80;
  if (!deleting && chars === roles[role].length) { deleting = true; delay = 1800; }
  else if (deleting && chars === 0) { deleting = false; role = (role + 1) % roles.length; delay = 300; }
  setTimeout(type, delay);
}
if (!reduceMotion) setTimeout(type, 1800);

// Project filters
$$(".chip").forEach((chip) => chip.addEventListener("click", () => {
  $$(".chip").forEach((c) => {
    c.classList.toggle("active", c === chip);
    c.setAttribute("aria-pressed", c === chip);
  });
  const filter = chip.dataset.filter;
  $$(".project").forEach((p) => {
    p.hidden = filter !== "all" && p.dataset.category !== filter;
    p.classList.add("show");
  });
}));

// Project details popup
const modal = $("#modal");
$$("[data-details]").forEach((btn) => btn.addEventListener("click", () => {
  $("#modalTitle").textContent = btn.closest(".project").querySelector("h3").textContent;
  $("#modalText").textContent = btn.dataset.details;
  modal.showModal();
}));
$("#modalClose").addEventListener("click", () => modal.close());
modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

// Social buttons appear only once you fill in CONFIG
$$("[data-social]").forEach((link) => {
  const value = CONFIG[link.dataset.social];
  if (!value) return;
  link.href = link.dataset.social === "email" ? "mailto:" + value : value;
  link.hidden = false;
});

// Contact form: Web3Forms emails each message to the owner of the access key
$("#form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const status = $("#status");
  const button = form.querySelector("button");
  if (!CONFIG.accessKey) {
    status.textContent = "The contact form is not set up yet. Please check back soon.";
    return;
  }
  const data = new FormData(form);
  data.append("access_key", CONFIG.accessKey);
  data.append("subject", "New message from your portfolio");
  button.disabled = true;
  status.textContent = "Sending...";
  try {
    const response = await fetch("https://api.web3forms.com/submit", { method: "POST", body: data });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    status.textContent = "Thank you! Your message has been sent.";
    form.reset();
  } catch (error) {
    status.textContent = "Sorry, the message could not be sent. Please try again later.";
  }
  button.disabled = false;
});

$("#year").textContent = new Date().getFullYear();
