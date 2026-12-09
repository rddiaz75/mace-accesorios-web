export function flyToBag(sourceEl: HTMLElement | null, imageUrl: string) {
  if (typeof window === "undefined" || !sourceEl) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const bagEl = document.getElementById("mace-bag-button");
  if (!bagEl) return;

  const start = sourceEl.getBoundingClientRect();
  const end = bagEl.getBoundingClientRect();
  if (start.width === 0 || end.width === 0) return;

  const flyer = document.createElement("img");
  flyer.src = imageUrl;
  flyer.alt = "";
  flyer.setAttribute("aria-hidden", "true");
  Object.assign(flyer.style, {
    position: "fixed",
    left: `${start.left + start.width / 2 - 22}px`,
    top: `${start.top + start.height / 2 - 22}px`,
    width: "44px",
    height: "44px",
    objectFit: "cover",
    borderRadius: "9999px",
    border: "2px solid #C9A24B",
    boxShadow: "0 10px 24px -4px rgba(90, 58, 46, 0.35)",
    pointerEvents: "none",
    zIndex: "60",
  });

  document.body.appendChild(flyer);

  const dx = end.left + end.width / 2 - (start.left + start.width / 2);
  const dy = end.top + end.height / 2 - (start.top + start.height / 2);

  const anim = flyer.animate(
    [
      { transform: "translate3d(0, 0, 0) scale(1)", opacity: 1 },
      {
        transform: `translate3d(${dx * 0.45}px, ${Math.min(dy * 0.4, -36)}px, 0) scale(1.12)`,
        opacity: 0.95,
        offset: 0.45,
      },
      {
        transform: `translate3d(${dx}px, ${dy}px, 0) scale(0.32)`,
        opacity: 0.25,
      },
    ],
    {
      duration: 500,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "forwards",
    }
  );

  anim.onfinish = () => flyer.remove();
  anim.oncancel = () => flyer.remove();
}
