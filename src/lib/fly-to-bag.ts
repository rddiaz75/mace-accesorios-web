function getCounterAnchor() {
  const countEl = document.getElementById("mace-bag-count");
  const bagEl = document.getElementById("mace-bag-button");
  const targetEl = countEl ?? bagEl;
  if (!targetEl) return null;

  const rect = targetEl.getBoundingClientRect();
  if (rect.width === 0) return null;

  return {
    x: countEl ? rect.left + rect.width / 2 : rect.right - 2,
    y: countEl ? rect.top + rect.height / 2 : rect.top + 2,
  };
}

function getThemeColor(varName: string, fallback: string) {
  const val = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  return val || fallback;
}

function createFlyer(imageUrl: string, centerX: number, centerY: number, borderColor: string) {
  const flyer = document.createElement("img");
  flyer.src = imageUrl;
  flyer.alt = "";
  flyer.setAttribute("aria-hidden", "true");
  Object.assign(flyer.style, {
    position: "fixed",
    left: `${centerX - 29}px`,
    top: `${centerY - 29}px`,
    width: "58px",
    height: "58px",
    objectFit: "cover",
    borderRadius: "9999px",
    border: `2.5px solid ${borderColor}`,
    boxShadow: "0 14px 30px -4px rgba(90, 58, 46, 0.45)",
    pointerEvents: "none",
    zIndex: "60",
  });
  document.body.appendChild(flyer);
  return flyer;
}

export function flyToBag(sourceEl: HTMLElement | null, imageUrl: string) {
  if (typeof window === "undefined" || !sourceEl) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const start = sourceEl.getBoundingClientRect();
  const anchor = getCounterAnchor();
  if (start.width === 0 || !anchor) return;

  const startCenterX = start.left + start.width / 2;
  const startCenterY = start.top + start.height / 2;
  const flyer = createFlyer(
    imageUrl,
    startCenterX,
    startCenterY,
    getThemeColor("--color-accent", "#C9A24B")
  );

  const dx = anchor.x - startCenterX;
  const dy = anchor.y - startCenterY;

  const anim = flyer.animate(
    [
      { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
      {
        transform: `translate3d(${dx * 0.35}px, ${Math.min(dy * 0.25, -72)}px, 0) scale(1.22)`,
        opacity: 1,
        offset: 0.35,
      },
      {
        transform: `translate3d(${dx * 0.8}px, ${dy * 0.78}px, 0) scale(0.72)`,
        opacity: 0.96,
        offset: 0.78,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.32)`,
        opacity: 0.25,
      },
    ],
    {
      duration: 1500,
      easing: "cubic-bezier(0.32, 0.08, 0.24, 1)",
      fill: "forwards",
    }
  );

  anim.onfinish = () => {
    flyer.remove();
    window.dispatchEvent(new CustomEvent("mace:bag-landed"));
  };
  anim.oncancel = () => flyer.remove();
}

export function flyFromBag(targetEl: HTMLElement | null, imageUrl: string) {
  if (typeof window === "undefined" || !targetEl) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const end = targetEl.getBoundingClientRect();
  const anchor = getCounterAnchor();
  if (end.width === 0 || !anchor) return;

  const endCenterX = end.left + end.width / 2;
  const endCenterY = end.top + end.height / 2;
  const flyer = createFlyer(
    imageUrl,
    anchor.x,
    anchor.y,
    getThemeColor("--color-error", "#BA1A1A")
  );

  const dx = endCenterX - anchor.x;
  const dy = endCenterY - anchor.y;

  const anim = flyer.animate(
    [
      { transform: "translate3d(0, 0, 0) scale(0.34)", opacity: 0.9 },
      {
        transform: `translate3d(${dx * 0.28}px, ${Math.min(dy * 0.22, -48)}px, 0) scale(0.95)`,
        opacity: 1,
        offset: 0.28,
      },
      {
        transform: `translate3d(${dx * 0.72}px, ${dy * 0.72}px, 0) scale(1.15)`,
        opacity: 0.95,
        offset: 0.72,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.8)`,
        opacity: 0.15,
      },
    ],
    {
      duration: 1500,
      easing: "cubic-bezier(0.32, 0.08, 0.24, 1)",
      fill: "forwards",
    }
  );

  anim.onfinish = () => flyer.remove();
  anim.oncancel = () => flyer.remove();
}
