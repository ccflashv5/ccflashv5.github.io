const liveMessage = document.querySelector("#live-message");
const liveTime = document.querySelector("#live-time");
const holdButton = document.querySelector("#hold-live");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const addressButton = document.querySelector("[data-copy-address]");
const copyToast = document.querySelector("#copy-toast");
const navLinks = [...document.querySelectorAll(".tele-nav a[href^='#page']")];
let hold = false;
let liveIndex = 0;

const liveMessages = [
  "需求评审纪要.pdf · 2.4 MB · 已完成 · 来源 MAC-7804",
  "团队合影.jpg · 8.0 MB · 已送达 Pixel 8 · 同网段设备",
  "释放构建包.zip · 128 MB · 传输中 · 76% · 本地局域网",
  "地址 192.168.31.86:1688 · 接收端无需安装",
  "访问令牌已启用 · 一次性分享票据 10 分钟有效",
];

function updateClock() {
  if (!liveTime) return;
  liveTime.textContent = new Intl.DateTimeFormat("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).format(new Date());
}

function updateLiveLine() {
  if (!liveMessage || hold) return;
  liveMessage.textContent = liveMessages[liveIndex % liveMessages.length];
  liveIndex += 1;
  updateClock();
}

updateLiveLine();

if (!reduceMotion.matches) {
  window.setInterval(updateLiveLine, 4600);
  window.setInterval(updateClock, 1000);
}

holdButton?.addEventListener("click", () => {
  hold = !hold;
  holdButton.setAttribute("aria-pressed", String(hold));
  holdButton.textContent = hold ? "RESUME" : "HOLD";
  if (!hold) updateLiveLine();
});

function showToast(message) {
  if (!copyToast) return;
  copyToast.textContent = message;
  copyToast.classList.add("is-visible");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    copyToast.classList.remove("is-visible");
  }, 2200);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    showToast("地址已复制到剪贴板");
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const copied = document.execCommand("copy");
    area.remove();
    showToast(copied ? "地址已复制到剪贴板" : "复制失败，请手动选择地址");
  }
}

addressButton?.addEventListener("click", () => {
  copyText(addressButton.dataset.copyAddress || "192.168.31.86:1688");
});

if ("IntersectionObserver" in window) {
  const observedPages = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const pageObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (!visible) return;
      navLinks.forEach((link) => {
        const selected = link.getAttribute("href") === `#${visible.target.id}`;
        if (selected) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
      });
    },
    { rootMargin: "-18% 0px -65% 0px", threshold: [0.05, 0.25, 0.5] }
  );

  observedPages.forEach((page) => pageObserver.observe(page));
}

const shortcuts = {
  "1": "#page010",
  "2": "#page020",
  "3": "#page030",
  "4": "#page040",
  "5": "#page050",
  "6": "#page060",
  "7": "#page168",
};

document.addEventListener("keydown", (event) => {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target;
  if (target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT|SUMMARY/.test(target.tagName)) return;
  const destination = shortcuts[event.key];
  if (!destination) return;
  const page = document.querySelector(destination);
  if (!page) return;
  event.preventDefault();
  page.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
});

document.querySelectorAll(".faq-list details").forEach((detail) => {
  detail.addEventListener("toggle", () => {
    if (!detail.open) return;
    document.querySelectorAll(".faq-list details[open]").forEach((other) => {
      if (other !== detail) other.open = false;
    });
  });
});
