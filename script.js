// Tells the stylesheet that JavaScript is running (sections are only hidden for the reveal animation when it is)
document.documentElement.classList.add("js");

// ---------- Typing effect ----------
const roles = ["Frontend Developer", "Backend Developer", "UI/UX Designer", "Photographer"];
const typedEl = document.getElementById("typed");
let roleIndex = 0, charIndex = 0, deleting = false;

function type() {
  const word = roles[roleIndex];
  typedEl.textContent = word.slice(0, charIndex);

  if (!deleting && charIndex < word.length) {
    charIndex++;
    return setTimeout(type, 110);
  }
  if (!deleting && charIndex === word.length) {   // finished typing: pause, then delete
    deleting = true;
    return setTimeout(type, 1600);
  }
  if (deleting && charIndex > 0) {
    charIndex--;
    return setTimeout(type, 55);
  }
  deleting = false;                               // finished deleting: next role
  roleIndex = (roleIndex + 1) % roles.length;
  setTimeout(type, 400);
}
type();

// ---------- Navbar: mobile menu + active link ----------
const nav = document.querySelector("nav");
const toggle = document.querySelector(".menu-toggle");
const links = document.querySelectorAll(".nav-links a");

toggle.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  toggle.setAttribute("aria-expanded", open);
});

links.forEach(link => link.addEventListener("click", () => {
  links.forEach(l => l.classList.remove("active"));
  link.classList.add("active");
  nav.classList.remove("open");
  toggle.setAttribute("aria-expanded", "false");
}));

// Highlight the link of the section currently on screen (works once you add those sections with matching ids)
const sections = [...links].map(l => document.querySelector(l.getAttribute("href"))).filter(Boolean);
const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
sections.forEach(s => observer.observe(s));

// ---------- Reveal on scroll + counters + skill bars ----------
function countUp(el) {
  const target = +el.dataset.count, suffix = el.dataset.suffix || "";
  const start = performance.now(), duration = 1400;
  (function tick(now) {
    const p = Math.min((now - start) / duration, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(start);
}

const revealEls = document.querySelectorAll(".reveal");
document.querySelectorAll("[data-count]").forEach(el => { el.textContent = "0" + (el.dataset.suffix || ""); });

function revealNow(el) {
  // small stagger between neighbouring items (cards, columns), so they appear one after another
  const siblings = [...el.parentElement.children].filter(n => n.classList.contains("reveal"));
  const delay = (siblings.indexOf(el) % 4) * 120;
  el.style.transitionDelay = delay + "ms";
  el.classList.add("visible");
  el.querySelectorAll("[data-count]").forEach(countUp);
  el.querySelectorAll(".track i").forEach(bar => bar.classList.add("filled"));
  // once the fade-in has finished, hand the element back to its normal styles so hover effects stay snappy
  setTimeout(() => {
    el.classList.remove("reveal", "visible");
    el.style.transitionDelay = "";
  }, 700 + delay + 100);
}

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      revealNow(entry.target);
      obs.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });
  revealEls.forEach(el => revealObserver.observe(el));
} else {
  revealEls.forEach(revealNow);   // very old browsers: just show everything
}

// ---------- Footer year ----------
document.getElementById("year").textContent = new Date().getFullYear();

// ---------- Contact form ----------
// Option A (works now): opens the visitor's email app with the message filled in.
// Option B (real sending): set FORM_ENDPOINT to a Formspree URL, e.g. "https://formspree.io/f/xxxxxxx".
const CONTACT_EMAIL = "you@example.com";   // <-- put your real email
const FORM_ENDPOINT = "";                  // <-- optional

const form = document.getElementById("contact-form");
const formMsg = form.querySelector(".form-msg");
const say = (text, type) => { formMsg.textContent = text; formMsg.className = "form-msg " + (type || ""); };

form.addEventListener("submit", async e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  const name = data.name.trim(), email = data.email.trim(), message = data.message.trim();
  if (!name || !message) return say("Please fill in your name and message.", "err");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return say("Please enter a valid email address.", "err");

  if (FORM_ENDPOINT) {
    say("Sending...");
    try {
      const res = await fetch(FORM_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error();
      form.reset();
      say("Thanks! Your message has been sent.", "ok");
    } catch { say("Could not send. Please try again or email me directly.", "err"); }
  } else {
    const subject = encodeURIComponent(data.subject.trim() || "Portfolio message from " + name);
    const body = encodeURIComponent(message + "\n\n" + name + "\n" + email);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    say("Opening your email app...", "ok");
  }
});