export function getStickyOffsetPx() {
  const header = document.querySelector<HTMLElement>("[data-docs-header]");
  const mobileBar = document.querySelector<HTMLElement>(
    "[data-docs-mobilebar]"
  );
  const h = header?.getBoundingClientRect().height ?? 0;
  const m = mobileBar?.getBoundingClientRect().height ?? 0;
  return Math.round(h + m);
}

/**
 * Retourne l'id de section pour lequel:
 *  y est dans [top(id)+offset, top(id_suivante)+offset)
 * Gère les sections très courtes et le bas de page.
 */
export function computeActiveId(ids: string[], offsetPx: number) {
  const y = window.scrollY + offsetPx + 8;

  // positions propres et croissantes
  const tops = ids.map((id) => {
    const el = document.getElementById(id);
    return el ? el.offsetTop : Number.POSITIVE_INFINITY;
  });

  // bas de page → dernière section
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 2) {
    return ids[ids.length - 1];
  }

  // trouve la plage [top(i), top(i+1))
  for (let i = 0; i < ids.length; i++) {
    const curTop = tops[i];
    const nextTop = i < ids.length - 1 ? tops[i + 1] : Number.POSITIVE_INFINITY;
    if (y >= curTop && y < nextTop) return ids[i];
  }

  // fallback logique: dernière dont top <= y
  for (let i = ids.length - 1; i >= 0; i--) {
    if (tops[i] <= y) return ids[i];
  }
  return ids[0];
}

/** Scroll vers une section avec compensation des barres sticky. */
export function scrollToIdWithOffset(id: string, lockMs = 600) {
  const el = document.getElementById(id);
  if (!el) return { lockedUntil: 0 };
  const offset = getStickyOffsetPx() + 8;
  const top = window.scrollY + el.getBoundingClientRect().top - offset;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
  return { lockedUntil: Date.now() + lockMs };
}
