import { setTimeout } from "node:timers/promises";

const urls = [
  `${process.env.API_ORIGIN || "http://127.0.0.1:8000"}/api/v1/health/`,
  process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000",
];
const deadline = Date.now() + 60_000;
for (const url of urls) {
  let ready = false;
  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(2_000) });
      await response.body?.cancel();
      if (response.ok) { ready = true; break; }
    } catch { /* Startup is still in progress; retry within the deadline. */ }
    await setTimeout(500);
  }
  if (!ready) throw new Error(`Application did not become ready: ${url}`);
}
console.log("Storefront and API are ready.");
