const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

document.documentElement.classList.add("motion-ready");

const intro = $("#pageIntro");
if (!reducedMotion) {
  intro.hidden = false;
  let introClosed = false;
  const closeIntro = () => {
    if (introClosed) return;
    introClosed = true;
    intro.classList.add("is-leaving");
    setTimeout(() => { intro.hidden = true; }, 720);
  };
  addEventListener("load", () => setTimeout(closeIntro, 420), { once: true });
  setTimeout(closeIntro, 1250);
}

const header = $("#siteHeader");
const progress = $("#scrollProgress");

function updateScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = `${max > 0 ? (scrollY / max) * 100 : 0}%`;
  header.classList.toggle("is-scrolled", scrollY > 24);
}

addEventListener("scroll", updateScroll, { passive: true });
updateScroll();

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("is-visible");
    revealObserver.unobserve(entry.target);
  });
}, { threshold: .12, rootMargin: "0px 0px -40px" });

$$('.reveal').forEach((element) => {
  if (element.dataset.delay) element.style.setProperty("--delay", `${element.dataset.delay}ms`);
  if (!element.classList.contains("is-visible")) revealObserver.observe(element);
});

const trackedSections = ["profession", "program", "formats", "stories", "faq"];
const sectionLinks = $$('[data-section-link], .desktop-nav a[href^="#"]');
const sectionObserver = new IntersectionObserver((entries) => {
  const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (!visible) return;
  sectionLinks.forEach((link) => link.classList.toggle("is-active", link.getAttribute("href") === `#${visible.target.id}`));
}, { threshold: 0, rootMargin: "-32% 0px -67%" });
trackedSections.forEach((id) => sectionObserver.observe(document.getElementById(id)));

const menu = $("#mobileMenu");
const menuButton = $(".menu-button");
const menuScrim = $(".menu-scrim");

function setMenu(open) {
  menu.classList.toggle("is-open", open);
  menu.setAttribute("aria-hidden", String(!open));
  menuButton.setAttribute("aria-expanded", String(open));
  menuScrim.hidden = !open;
  document.body.classList.toggle("is-locked", open);
  if (open) setTimeout(() => $("button", menu).focus(), 40);
  else menuButton.focus();
}

menuButton.addEventListener("click", () => setMenu(true));
$(".mobile-menu__top button").addEventListener("click", () => setMenu(false));
menuScrim.addEventListener("click", () => setMenu(false));
$$('.mobile-menu a').forEach((link) => link.addEventListener("click", () => setMenu(false)));
addEventListener("resize", () => { if (innerWidth > 1080 && menu.classList.contains("is-open")) setMenu(false); });

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.classList.contains("is-open")) setMenu(false);
});

const heroVisual = $("#heroVisual");
const sceneCard = $("#sceneCard");
const heroPerson = $(".hero-person");

if (!reducedMotion && matchMedia("(pointer: fine)").matches) {
  heroVisual.addEventListener("pointermove", (event) => {
    const rect = heroVisual.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    sceneCard.style.transform = `rotateY(${x * 6 - 7}deg) rotateX(${y * -5 + 2}deg) translate3d(${x * 8}px, ${y * 8}px, 0)`;
    heroPerson.style.transform = `translate3d(${x * -12}px, ${y * -8}px, 0)`;
  });
  heroVisual.addEventListener("pointerleave", () => {
    sceneCard.style.transform = "rotateY(-7deg) rotateX(2deg)";
    heroPerson.style.transform = "";
  });
}

const canvas = $("#heroCanvas");
if (!reducedMotion && canvas.getContext) {
  const context = canvas.getContext("2d");
  const hero = $(".hero");
  let points = [];
  let canvasRunning = false;
  let canvasFrame;
  let canvasPointer = null;

  function resizeCanvas() {
    const rect = hero.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(rect.width * ratio));
    canvas.height = Math.max(1, Math.round(hero.offsetHeight * ratio));
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${hero.offsetHeight}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    points = Array.from({ length: Math.min(30, Math.max(18, Math.round(rect.width / 55))) }, () => ({
      x: Math.random() * rect.width,
      y: Math.random() * hero.offsetHeight,
      vx: (Math.random() - .5) * .12,
      vy: (Math.random() - .5) * .12,
    }));
  }

  function drawCanvas() {
    if (!canvasRunning) return;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    context.clearRect(0, 0, width, height);
    points.forEach((point) => {
      point.x = (point.x + point.vx + width) % width;
      point.y = (point.y + point.vy + height) % height;
      context.beginPath();
      context.arc(point.x, point.y, 1.2, 0, Math.PI * 2);
      context.fillStyle = "rgba(120,217,220,.38)";
      context.fill();
    });
    for (let i = 0; i < points.length; i += 1) {
      for (let j = i + 1; j < points.length; j += 1) {
        const distance = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
        if (distance > 145) continue;
        context.beginPath();
        context.moveTo(points[i].x, points[i].y);
        context.lineTo(points[j].x, points[j].y);
        context.strokeStyle = `rgba(120,217,220,${(1 - distance / 145) * .13})`;
        context.stroke();
      }
      if (canvasPointer) {
        const distance = Math.hypot(points[i].x - canvasPointer.x, points[i].y - canvasPointer.y);
        if (distance < 190) {
          context.beginPath();
          context.moveTo(points[i].x, points[i].y);
          context.lineTo(canvasPointer.x, canvasPointer.y);
          context.strokeStyle = `rgba(229,173,85,${(1 - distance / 190) * .25})`;
          context.stroke();
        }
      }
    }
    canvasFrame = requestAnimationFrame(drawCanvas);
  }

  new ResizeObserver(resizeCanvas).observe(hero);
  resizeCanvas();
  hero.addEventListener("pointermove", (event) => {
    const rect = hero.getBoundingClientRect();
    canvasPointer = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  });
  hero.addEventListener("pointerleave", () => { canvasPointer = null; });
  new IntersectionObserver(([entry]) => {
    canvasRunning = entry.isIntersecting;
    cancelAnimationFrame(canvasFrame);
    if (canvasRunning) drawCanvas();
  }, { threshold: .01 }).observe(hero);
}

if (!reducedMotion && matchMedia("(pointer: fine)").matches) {
  const cursorGlow = $("#cursorGlow");
  const cursorRing = $("#cursorRing");
  let cursorFrame;
  document.addEventListener("pointermove", (event) => {
    document.body.classList.add("cursor-active");
    document.body.classList.toggle("cursor-over", Boolean(event.target.closest("a, button, summary, input")));
    cancelAnimationFrame(cursorFrame);
    cursorFrame = requestAnimationFrame(() => {
      const transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
      cursorGlow.style.transform = transform;
      cursorRing.style.transform = transform;
    });
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", () => document.body.classList.remove("cursor-active", "cursor-over"));

  $$('.stat-card, .skill-card, .format-card, .module, .faq-item').forEach((surface) => {
    surface.classList.add("interactive-surface");
    surface.addEventListener("pointermove", (event) => {
      const rect = surface.getBoundingClientRect();
      surface.style.setProperty("--spot-x", `${event.clientX - rect.left}px`);
      surface.style.setProperty("--spot-y", `${event.clientY - rect.top}px`);
    });
  });

  $$('.work-card, .story, .stat-card, .skill-card').forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      card.style.transform = `perspective(900px) rotateX(${y * -2.5}deg) rotateY(${x * 3}deg) translateY(-3px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });

  $$('.button, .header-cta').forEach((button) => {
    button.classList.add("magnetic");
    button.addEventListener("pointermove", (event) => {
      const rect = button.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      button.style.transform = `translate3d(${x * .12}px, ${y * .18}px, 0)`;
    });
    button.addEventListener("pointerleave", () => { button.style.transform = ""; });
  });
}

const parallaxImages = $$('.scene-card__render, .work-card img, .story img');
let parallaxFrame;
function updateParallax() {
  parallaxFrame = null;
  if (reducedMotion) return;
  parallaxImages.forEach((image) => {
    const rect = image.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) return;
    const center = rect.top + rect.height / 2;
    const offset = Math.max(-8, Math.min(8, (center - innerHeight / 2) / innerHeight * -10));
    image.style.objectPosition = `50% ${50 + offset}%`;
  });
}
addEventListener("scroll", () => {
  if (!parallaxFrame) parallaxFrame = requestAnimationFrame(updateParallax);
}, { passive: true });
addEventListener("resize", updateParallax);
updateParallax();

const stats = $$('[data-count]');
let statsAnimated = false;
const statsObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting || statsAnimated) return;
  statsAnimated = true;
  stats.forEach((node) => animateNumber(node));
}, { threshold: .35 });
statsObserver.observe($("#statsGrid"));

function animateNumber(node) {
  const target = Number(node.dataset.count);
  const suffix = node.dataset.suffix || "";
  if (reducedMotion) {
    node.textContent = target.toLocaleString("uk-UA") + suffix;
    return;
  }
  const duration = 1200;
  const start = performance.now();
  function frame(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    node.textContent = Math.round(target * eased).toLocaleString("uk-UA") + suffix;
    if (progress < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

const compare = $("#renderCompare");
$("input", compare).addEventListener("input", (event) => compare.style.setProperty("--split", `${event.target.value}%`));

const videoModal = $("#videoModal");
const videoFrame = $("#videoFrame");

$$('[data-video]').forEach((button) => button.addEventListener("click", (event) => {
  if (location.protocol === "file:") return;
  event.preventDefault();
  $("#videoTitle").textContent = button.dataset.videoTitle || "Відео Visual360";
  $("#videoSourceLink").href = button.href;
  const iframe = document.createElement("iframe");
  iframe.src = `https://www.youtube.com/embed/${button.dataset.video}?autoplay=1&rel=0&feature=oembed`;
  iframe.title = button.dataset.videoTitle || "Відео Visual360";
  iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allowFullscreen = true;
  videoFrame.replaceChildren(iframe);
  videoModal.showModal();
}));

function closeDialog(dialog) {
  dialog.close();
  if (dialog === videoModal) videoFrame.replaceChildren();
}

$$('[data-close-dialog]').forEach((button) => button.addEventListener("click", () => closeDialog(button.closest("dialog"))));
$$('dialog').forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) closeDialog(dialog);
  });
  dialog.addEventListener("close", () => { if (dialog === videoModal) videoFrame.replaceChildren(); });
});

const leadModal = $("#leadModal");
$$('[data-open-lead]').forEach((button) => button.addEventListener("click", () => {
  if (menu.classList.contains("is-open")) setMenu(false);
  const interest = button.dataset.interest || "Консультація";
  $('[name="interest"]', leadModal).value = interest;
  leadModal.showModal();
  setTimeout(() => $('[name="name"]', leadModal).focus(), 30);
}));

function validateForm(form) {
  let valid = true;
  $$('input[required]', form).forEach((input) => {
    const error = input.parentElement.querySelector(".field-error");
    let message = "";
    if (!input.value.trim()) message = "Заповніть це поле";
    else if (input.name === "phone" && input.value.replace(/\D/g, "").length < 10) message = "Перевірте номер телефону";
    input.setAttribute("aria-invalid", String(Boolean(message)));
    error.textContent = message;
    if (message) valid = false;
  });
  return valid;
}

function submitLead(form) {
  if (!validateForm(form)) {
    $('input[aria-invalid="true"]', form)?.focus();
    return;
  }
  const button = $('button[type="submit"]', form);
  const original = button.innerHTML;
  button.disabled = true;
  button.textContent = "Надсилаємо…";
  setTimeout(() => {
    button.disabled = false;
    button.innerHTML = original;
    $(".form-status", form).textContent = "Заявку прийнято. Це демонстраційна форма концепту.";
    form.reset();
    showToast("Дякуємо! Демонстраційну заявку прийнято");
    if (form.closest("dialog")) setTimeout(() => closeDialog(form.closest("dialog")), 900);
  }, 650);
}

$$('.lead-form').forEach((form) => form.addEventListener("submit", (event) => {
  event.preventDefault();
  submitLead(form);
}));

$$('.lead-form input').forEach((input) => input.addEventListener("input", () => {
  input.removeAttribute("aria-invalid");
  input.parentElement.querySelector(".field-error").textContent = "";
}));

let toastTimer;
function showToast(message) {
  const toast = $("#toast");
  $("span", toast).textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 2800);
}

$$('.module').forEach((details) => details.addEventListener("toggle", () => {
  if (!details.open) return;
  $$('.module').forEach((other) => { if (other !== details) other.open = false; });
}));
