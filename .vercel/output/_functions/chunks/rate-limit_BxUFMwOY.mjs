// src/lib/rate-limit.ts
var buckets = /* @__PURE__ */ new Map();
var lastCleanup = Date.now();
function cleanup(now) {
	if (now - lastCleanup < 6e4 && buckets.size < 1e4) return;
	lastCleanup = now;
	for (const [key, bucket] of buckets) if (bucket.resetAt <= now) buckets.delete(key);
}
/**
* Limitador en memoria por instancia. En Vercel es best-effort: sirve contra
* fuerza bruta de bajo esfuerzo y dobles envíos. Para límites estrictos hace
* falta un almacén compartido (Upstash/KV).
*/
function rateLimit(key, limit, windowMs) {
	const now = Date.now();
	cleanup(now);
	const existing = buckets.get(key);
	if (!existing || existing.resetAt <= now) {
		buckets.set(key, {
			count: 1,
			resetAt: now + windowMs
		});
		return {
			ok: true,
			retryAfter: 0
		};
	}
	if (existing.count >= limit) return {
		ok: false,
		retryAfter: Math.max(1, Math.ceil((existing.resetAt - now) / 1e3))
	};
	existing.count += 1;
	return {
		ok: true,
		retryAfter: 0
	};
}
export { rateLimit as t };
