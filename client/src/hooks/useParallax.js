import { useEffect } from "react";

// Các phần tử có data-speed (và tùy chọn data-rot) bên trong ref sẽ trôi theo cuộn trang.
export const useParallax = (ref) => {
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
      return undefined;
    const els = [...root.querySelectorAll("[data-speed]")];
    let ticking = false;

    const update = () => {
      ticking = false;
      els.forEach((el) => {
        const r = (el.parentElement || el).getBoundingClientRect();
        const offset = r.top + r.height / 2 - window.innerHeight / 2;
        const y = (offset * Number(el.dataset.speed)).toFixed(1);
        const rot = (offset * Number(el.dataset.rot || 0) * 0.04).toFixed(1);
        el.style.transform = `translate3d(0, ${y}px, 0) rotate(${rot}deg)`;
      });
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      window.removeEventListener("scroll", onScroll); // cleanup
      window.removeEventListener("resize", onScroll);
    };
  }, [ref]);
};
