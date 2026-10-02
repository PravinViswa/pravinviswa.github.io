import { useEffect, useRef } from "react";

/** Turns scroll / swipe / keyboard / gamepad into "next" (+1) or "previous" (-1).
 * Vertical input (wheel, swipe, W/S, ↑/↓, PageUp/Down, stick up/down) respects `el`'s
 * top/bottom edge so reading-scroll inside it is untouched. Horizontal input
 * (A/D, ←/→, D-pad left/right) and Enter / gamepad A step straight away. */
export const useScrollIntent = (
  onIntent: (dir: 1 | -1, vertical: boolean) => void,
  opts: { enabled?: boolean; el?: React.RefObject<HTMLElement>; flipArrows?: boolean } = {},
) => {
  const cb = useRef(onIntent); cb.current = onIntent;
  const { enabled = true, el, flipArrows = false } = opts;

  useEffect(() => {
    if (!enabled) return;
    let acc = 0, accT = 0, lock = performance.now() + 900, startY = 0, startAt: 0 | 1 | -1 = 0, raf = 0;
    const box = el?.current ?? null;
    let edge: 0 | 1 | -1 = 0, edgeSince = performance.now(), burstStart = 0;
    const scrollable = () => !!box && box.scrollHeight > box.clientHeight + 2;

    const edgeOf = (): 0 | 1 | -1 => {
      if (!box) return 0;
      const top = box.scrollTop <= 2, bottom = box.scrollTop + box.clientHeight >= box.scrollHeight - 2;
      return top && bottom ? 0 : bottom ? 1 : top ? -1 : 0;
    };
    const onScroll = () => { const e = edgeOf(); if (e !== edge) { edge = e; edgeSince = performance.now(); } };
    onScroll(); edgeSince = performance.now() - 1000;

    const allowed = (dir: 1 | -1) => !scrollable() || (edge === dir && performance.now() - edgeSince > 1100 && burstStart > edgeSince);
    const fire = (dir: 1 | -1, force = false, vertical = !force) => {
      const now = performance.now();
      if (now < lock || (!force && !allowed(dir))) return;
      lock = now + 1400; acc = 0;
      cb.current(dir, vertical);
    };
    // vertical step: scroll the page first, only move on once at the edge
    const vstep = (dir: 1 | -1) => {
      if (scrollable() && edge !== dir) { box!.scrollBy({ top: dir * box!.clientHeight * 0.6, behavior: "smooth" }); return; }
      burstStart = performance.now(); fire(dir, false, true);
    };

    const wheel = (e: WheelEvent) => {
      const now = performance.now();
      if (now - accT > 700) burstStart = now;
      if (now - accT > 250) acc = 0;
      accT = now; acc += e.deltaY;
      if (Math.abs(acc) > 60) fire(acc > 0 ? 1 : -1);
    };
    let startX = 0;
    const ts = (e: TouchEvent) => { startY = e.touches[0]?.clientY ?? 0; startX = e.touches[0]?.clientX ?? 0; startAt = edge; };
    const te = (e: TouchEvent) => {
      const dy = startY - (e.changedTouches[0]?.clientY ?? startY);
      const dx = startX - (e.changedTouches[0]?.clientX ?? startX);
      // sideways swipe: left = next, right = previous (like D / A)
      if (box && Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { fire(dx > 0 ? 1 : -1, true); return; }
      if (Math.abs(dy) < 50 || Math.abs(dy) < Math.abs(dx)) return;
      const dir = dy > 0 ? 1 : -1;
      // swipe that starts at the page's top/bottom edge moves on, just like scrolling past it
      if (scrollable() && startAt !== dir) return;
      fire(dir, true, true);
    };
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (document.body.dataset.settingsOpen) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const onButton = t?.tagName === "BUTTON" || t?.tagName === "A";
      let handled = true;
      // flipArrows: only the physical ↑/↓ keys swap (touch pad sends untrusted events and stays as-is)
      if (flipArrows && e.isTrusted && (k === "ArrowUp" || k === "ArrowDown")) vstep(k === "ArrowUp" ? 1 : -1);
      else if (k === "ArrowDown" || k === "s" || k === "PageDown") vstep(1);
      else if (k === "ArrowUp" || k === "w" || k === "PageUp") vstep(-1);
      else if (k === "ArrowRight" || k === "d") fire(1, true);
      else if (k === "ArrowLeft" || k === "a") fire(-1, true);
      else if (k === "Enter" && !onButton) fire(1, true);
      else handled = false;
      if (handled) e.preventDefault();
    };

    // joystick / gamepad: D-pad or left stick to move, A (or Start) to go
    const prev: Record<string, boolean> = {};
    const edgeBtn = (id: string, on: boolean) => { const was = prev[id]; prev[id] = on; return on && !was; };
    const pad = () => {
      const g = navigator.getGamepads?.().find((x) => x);
      const modal = document.querySelector<HTMLElement>('[role="dialog"][aria-label="Settings"]');
      if (g && modal) {
        // Settings open: the pad drives only the panel (D-pad/stick move focus, A presses, B closes)
        const b = (i: number) => !!g.buttons[i]?.pressed;
        const ax = g.axes[0] ?? 0, ay = g.axes[1] ?? 0;
        const focused = document.activeElement as HTMLElement | null;
        const list = [...modal.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled])')];
        const move = (dir: number) => { if (!list.length) return; const i = list.indexOf(focused as HTMLElement); list[(i + dir + list.length) % list.length].focus(); };
        const slide = (dir: number) => {
          const inp = focused as HTMLInputElement | null;
          if (inp?.tagName === "INPUT" && inp.type === "range") { dir > 0 ? inp.stepUp() : inp.stepDown(); inp.dispatchEvent(new Event("input", { bubbles: true })); inp.dispatchEvent(new Event("change", { bubbles: true })); return true; }
          return false;
        };
        if (edgeBtn("down", b(13) || ay > 0.6) || edgeBtn("rb", b(5))) move(1);
        if (edgeBtn("up", b(12) || ay < -0.6) || edgeBtn("lb", b(4))) move(-1);
        if (edgeBtn("right", b(15) || ax > 0.6)) { if (!slide(1)) move(1); }
        if (edgeBtn("left", b(14) || ax < -0.6)) { if (!slide(-1)) move(-1); }
        if (edgeBtn("go", b(0) || b(9)) && focused && modal.contains(focused)) focused.click();
        if (edgeBtn("b", b(1) || b(8)) || edgeBtn("x", b(2))) document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        edgeBtn("y", b(3));
      } else if (g) {
        const b = (i: number) => !!g.buttons[i]?.pressed;
        const ax = g.axes[0] ?? 0, ay = g.axes[1] ?? 0;
        if (edgeBtn("down", b(13) || ay > 0.6)) vstep(1);
        if (edgeBtn("up", b(12) || ay < -0.6)) vstep(-1);
        if (edgeBtn("right", b(15) || ax > 0.6)) fire(1, true);
        if (edgeBtn("left", b(14) || ax < -0.6)) fire(-1, true);
        const focused = document.activeElement as HTMLElement | null;
        const onCtl = !!focused && focused !== document.body && /^(BUTTON|A|INPUT)$/.test(focused.tagName);
        if (edgeBtn("go", b(0) || b(9))) { if (onCtl) focused!.click(); else fire(1, true); }
        const send = (key: string) => window.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
        if (edgeBtn("y", b(3))) { (focused as HTMLElement | null)?.blur?.(); send(" "); }   // Y = Space (theme / Resume)
        if (edgeBtn("b", b(1) || b(8))) send("Backspace");                                   // B / Back = go back
        if (edgeBtn("x", b(2))) (document.querySelector('[aria-label="Settings"]') as HTMLElement | null)?.click(); // X = settings
        // bumpers move between on-screen buttons like Tab / Shift+Tab
        const cycle = (dir: number) => {
          const list = [...document.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([disabled])')].filter((n) => n.offsetParent !== null);
          if (!list.length) return;
          const i = list.indexOf(focused as HTMLElement);
          list[(i + dir + list.length) % list.length].focus();
        };
        if (edgeBtn("lb", b(4))) cycle(-1);
        if (edgeBtn("rb", b(5))) cycle(1);
      }
      raf = requestAnimationFrame(pad);
    };
    if (typeof navigator.getGamepads === "function") raf = requestAnimationFrame(pad);

    box?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("wheel", wheel, { passive: true });
    window.addEventListener("touchstart", ts, { passive: true });
    window.addEventListener("touchend", te, { passive: true });
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(raf);
      box?.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", ts);
      window.removeEventListener("touchend", te);
      window.removeEventListener("keydown", key);
    };
  }, [enabled, flipArrows, el]);
};
