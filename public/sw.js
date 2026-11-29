/* Sakhi service worker — offline shell + privacy-preserving push.
 * See docs/specs/04-architecture.md §5–6. Pushes carry no health data; this worker
 * decides what to say from the locally written notification plan. */

const VERSION = "v1";
const SHELL = `sakhi-shell-${VERSION}`;
const RUNTIME = `sakhi-runtime-${VERSION}`;
const PLAN_CACHE = "sakhi-plan";
const PLAN_URL = "/__sakhi/plan.json";
const ROUTES = ["/", "/check-in", "/comfort", "/calendar", "/settings", "/onboarding"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((c) => Promise.allSettled(ROUTES.concat(["/manifest.webmanifest", "/icons/icon-192.png"]).map((u) => c.add(u))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== SHELL && k !== RUNTIME && k !== PLAN_CACHE).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/api/") || url.pathname.startsWith("/__sakhi/")) return;

  // Immutable build assets & fonts: cache first.
  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) caches.open(RUNTIME).then((c) => c.put(req, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  // Pages and RSC payloads: network first, fall back to cache, then the home shell.
  if (req.mode === "navigate" || req.headers.get("RSC") === "1") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && req.mode === "navigate") {
            const copy = res.clone();
            caches.open(SHELL).then((c) => c.put(url.pathname, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(url.pathname)) || (await caches.match(req)) || (await caches.match("/")) || Response.error()),
    );
  }
});

// ——— Push ———

const CHECK_IN = [
  "Hey love, how's your heart today? 💗",
  "How are you feeling today? I'm listening 🌸",
  "Ten seconds for you: how's today been?",
  "Mochi's wondering how you are 🐰",
  "A soft little check-in: how are you, really?",
];
const PERIOD_SOON_DETAILED = "Your period may arrive soon. Pack a pad and be kind to yourself 🌸";
const PERIOD_SOON_DISCREET = "A little heads-up for you 🌸 Open Sakhi when you have a moment.";
const DURING_DETAILED = "How's your tummy today? I'm here 💗";
const DURING_DISCREET = "Thinking of you today. How are you feeling? 💗";
const GOODNIGHT = ["Sleep softly, love 🌙", "You did enough today. Rest well 🌙", "Goodnight from Mochi 🐰🌙"];

function localDay(d = new Date()) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

async function readPlan() {
  try {
    const cache = await caches.open(PLAN_CACHE);
    const res = await cache.match(PLAN_URL);
    return res ? await res.json() : null;
  } catch {
    return null;
  }
}

function pick(list, seed) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return list[Math.abs(h) % list.length];
}

async function decide(kind) {
  const today = localDay();
  if (kind === "test") {
    return { body: "This is how my little notes will look 💌", url: "/" };
  }
  const plan = await readPlan();
  const detailed = !!plan?.detailed;
  if (plan?.periodSoon !== false && plan?.soonDays?.includes(today)) {
    return { body: detailed ? PERIOD_SOON_DETAILED : PERIOD_SOON_DISCREET, url: "/" };
  }
  if (plan?.periodDays?.includes(today)) {
    if (plan.checkedInDays?.includes(today)) return { body: pick(GOODNIGHT, today), url: "/comfort" };
    return { body: detailed ? DURING_DETAILED : DURING_DISCREET, url: "/check-in" };
  }
  if (plan?.checkedInDays?.includes(today)) return { body: pick(GOODNIGHT, today), url: "/comfort" };
  return { body: pick(CHECK_IN, today), url: "/check-in" };
}

self.addEventListener("push", (event) => {
  let kind = "nudge";
  try {
    kind = event.data?.json()?.t ?? "nudge";
  } catch {}
  event.waitUntil(
    decide(kind).then(({ body, url }) =>
      self.registration.showNotification("Sakhi", {
        body,
        icon: "/icons/icon-192.png",
        badge: "/icons/badge-96.png",
        tag: "sakhi-daily",
        renotify: false,
        data: { url },
      }),
    ),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if ("focus" in w) {
          w.navigate(url).catch(() => {});
          return w.focus();
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});
