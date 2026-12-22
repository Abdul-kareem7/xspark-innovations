import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_ANON_KEY, WHATSAPP_NUMBER, CONTACT_EMAIL } from "./config.js";

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];
const hasSupabaseConfig = SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("YOUR-PROJECT") &&
  SUPABASE_ANON_KEY.length > 20 &&
  !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
const supabase = hasSupabaseConfig ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

// Navigation and mobile menu
const menuToggle = $("#menuToggle");
const navLinks = $("#navLinks");
menuToggle?.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
$$('#navLinks a').forEach(link => link.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuToggle?.setAttribute("aria-expanded", "false");
}));

// Theme toggle with saved preference
const themeToggle = $("#themeToggle");
const savedTheme = localStorage.getItem("xspark-theme");
if (savedTheme) document.documentElement.dataset.theme = savedTheme;
function updateThemeIcon() {
  themeToggle.textContent = document.documentElement.dataset.theme === "light" ? "☾" : "☼";
}
updateThemeIcon();
themeToggle?.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
  document.documentElement.dataset.theme = next;
  localStorage.setItem("xspark-theme", next);
  updateThemeIcon();
});

// Scroll progress, reveal animations and animated counters
const progress = $("#scrollProgress");
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;
}, { passive: true });

const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
$$(".reveal").forEach(el => revealObserver.observe(el));

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || "+";
    const start = performance.now();
    const duration = 1100;
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    counterObserver.unobserve(el);
  });
}, { threshold: 0.5 });
$$("[data-count]").forEach(el => counterObserver.observe(el));

// FAQ: keep the accordion tidy (one open at a time)
$$(".faq-list details").forEach(detail => detail.addEventListener("toggle", () => {
  if (detail.open) $$(".faq-list details").forEach(other => { if (other !== detail) other.open = false; });
}));

// Portfolio carousel
const track = $("#workTrack");
const slides = $$(".work-slide");
let slideIndex = 0;
function showSlide(index) {
  if (!track || !slides.length) return;
  slideIndex = (index + slides.length) % slides.length;
  const slideWidth = slides[0].getBoundingClientRect().width + 18;
  track.style.transform = `translateX(-${slideIndex * slideWidth}px)`;
  $("#slideCount").textContent = `0${slideIndex + 1} / 0${slides.length}`;
}
$("#slideNext")?.addEventListener("click", () => showSlide(slideIndex + 1));
$("#slidePrev")?.addEventListener("click", () => showSlide(slideIndex - 1));
window.addEventListener("resize", () => showSlide(slideIndex));

// WhatsApp link
const whatsappLink = $("#whatsappLink");
const validWhatsApp = /^\d{10,15}$/.test(WHATSAPP_NUMBER) && !WHATSAPP_NUMBER.startsWith("234000");
if (whatsappLink) {
  whatsappLink.href = validWhatsApp
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello XSPARK Innovations, I'd like to make an enquiry.")}`
    : "https://wa.me/";
  whatsappLink.addEventListener("click", event => {
    if (!validWhatsApp) {
      event.preventDefault();
      showToast("Add your WhatsApp number in js/config.js to activate this link.");
    }
  });
}

// Contact form: store enquiries in Supabase when configured, otherwise use mail fallback.
const contactForm = $("#contactForm");
const formStatus = $("#formStatus");
contactForm?.addEventListener("submit", async event => {
  event.preventDefault();
  formStatus.classList.remove("error");
  if (!contactForm.reportValidity()) return;
  const data = Object.fromEntries(new FormData(contactForm).entries());
  const submit = contactForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  submit.textContent = "Sending...";
  try {
    if (supabase) {
      const { error } = await supabase.from("contact_messages").insert([{
        name: data.name.trim(),
        email: data.email.trim(),
        service: data.service,
        message: data.message.trim()
      }]);
      if (error) throw error;
      formStatus.textContent = "Thank you! Your message has been sent successfully.";
      contactForm.reset();
    } else {
      const subject = encodeURIComponent(`Website enquiry: ${data.service}`);
      const body = encodeURIComponent(`Name: ${data.name}\nEmail: ${data.email}\nService: ${data.service}\n\n${data.message}`);
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      formStatus.textContent = "Your email app should open with your enquiry. Set up Supabase to store messages directly.";
    }
  } catch (error) {
    console.error("Contact form error:", error);
    formStatus.textContent = "We couldn't send your message. Please try WhatsApp or email us directly.";
    formStatus.classList.add("error");
  } finally {
    submit.disabled = false;
    submit.innerHTML = 'Send message <span>↗</span>';
  }
});

// Authentication modal: Supabase email/password sign up and sign in
const authModal = $("#authModal");
const authForm = $("#authForm");
const authStatus = $("#authStatus");
let authMode = "login";
function setAuthMode(mode) {
  authMode = mode;
  const signup = mode === "signup";
  $("#authTitle").textContent = signup ? "Create your account." : "Welcome back.";
  $("#authDescription").textContent = signup ? "Join the XSPARK community." : "Sign in to your account.";
  $("#authSubmit").innerHTML = signup ? 'Create account <span>↗</span>' : 'Sign in <span>↗</span>';
  $("#authSwitch").innerHTML = signup
    ? 'Already registered? <button type="button" data-open-auth="login">Sign in</button>'
    : 'New here? <button type="button" data-open-auth="signup">Create an account</button>';
  authStatus.textContent = "";
  authStatus.classList.remove("error");
}
function openAuth(mode) {
  setAuthMode(mode);
  authModal.classList.add("open");
  authModal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
function closeAuth() {
  authModal.classList.remove("open");
  authModal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}
$$("[data-open-auth]").forEach(button => button.addEventListener("click", () => openAuth(button.dataset.openAuth)));
$("#authSwitch")?.addEventListener("click", event => {
  const button = event.target.closest("[data-open-auth]");
  if (button) openAuth(button.dataset.openAuth);
});
$("#closeAuth")?.addEventListener("click", closeAuth);
authModal?.addEventListener("click", event => { if (event.target === authModal) closeAuth(); });
document.addEventListener("keydown", event => { if (event.key === "Escape") closeAuth(); });

authForm?.addEventListener("submit", async event => {
  event.preventDefault();
  authStatus.classList.remove("error");
  if (!authForm.reportValidity()) return;
  if (!supabase) {
    authStatus.textContent = "Authentication isn't connected yet. Add your Supabase project URL and key in js/config.js.";
    authStatus.classList.add("error");
    return;
  }
  const form = new FormData(authForm);
  const email = String(form.get("email")).trim();
  const password = String(form.get("password"));
  const submit = $("#authSubmit");
  submit.disabled = true;
  submit.textContent = "Please wait...";
  try {
    const result = authMode === "signup"
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    if (result.error) throw result.error;
    authStatus.textContent = authMode === "signup"
      ? "Account created. Check your email if confirmation is enabled."
      : "You're signed in successfully.";
    if (authMode === "login") setTimeout(closeAuth, 1200);
  } catch (error) {
    authStatus.textContent = error.message || "Authentication failed. Please try again.";
    authStatus.classList.add("error");
  } finally {
    submit.disabled = false;
    submit.innerHTML = authMode === "signup" ? 'Create account <span>↗</span>' : 'Sign in <span>↗</span>';
  }
});

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 3200);
}

$("#year").textContent = new Date().getFullYear();
