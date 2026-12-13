'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

const cards = '[data-solar-card], .service-glass, .chakra-paths, .chakra-arches > a, .account-next, .admin-card, .review-entry';

export default function SolarGlow() {
  const pathname = usePathname();
  const sun = useRef<HTMLDivElement>(null);
  const rim = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const light = sun.current;
    const edge = rim.current;
    if (!light || !edge) return;
    const preference = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    let frame = 0;
    let active: HTMLElement | null = null;
    let activeDialog: HTMLDialogElement | null = null;
    let visible = false;
    let x = 0, y = 0, targetX = 0, targetY = 0, lastMove = 0;

    const hide = () => {
      visible = false;
      active = null;
      if (activeDialog) { activeDialog.style.removeProperty('--dialog-sun-x'); activeDialog.style.removeProperty('--dialog-sun-y'); activeDialog.style.removeProperty('--dialog-sun-visible'); }
      activeDialog = null;
      light.style.opacity = '0';
      edge.style.opacity = '0';
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const draw = (time: number) => {
      frame = 0;
      x += (targetX - x) * .28;
      y += (targetY - y) * .28;
      light.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      light.style.opacity = '1';
      if (active?.isConnected) {
        const bounds = active.getBoundingClientRect();
        const style = getComputedStyle(active);
        edge.style.width = `${bounds.width}px`;
        edge.style.height = `${bounds.height}px`;
        edge.style.transform = `translate3d(${bounds.left}px, ${bounds.top}px, 0)`;
        edge.style.borderRadius = style.borderRadius;
        edge.style.setProperty('--sun-x', `${x - bounds.left}px`);
        edge.style.setProperty('--sun-y', `${y - bounds.top}px`);
        edge.style.opacity = '1';
      } else edge.style.opacity = '0';
      // Settle alongside existing card hover transitions, then stop completely.
      if (visible && time - lastMove < 700) frame = requestAnimationFrame(draw);
    };
    const move = (event: PointerEvent) => {
      const element = event.target instanceof Element ? event.target : null;
      const region = element?.closest('#main-content, [data-solar-header], dialog.payment-dialog');
      if (!preference.matches || event.pointerType === 'touch' || !region) { hide(); return; }
      targetX = event.clientX;
      targetY = event.clientY;
      const dialog = element?.closest<HTMLDialogElement>('dialog.payment-dialog');
      if (activeDialog && activeDialog !== dialog) { activeDialog.style.removeProperty('--dialog-sun-x'); activeDialog.style.removeProperty('--dialog-sun-y'); activeDialog.style.removeProperty('--dialog-sun-visible'); }
      activeDialog = dialog ?? null;
      if (dialog) {
        const bounds = dialog.getBoundingClientRect();
        dialog.style.setProperty('--dialog-sun-x', `${event.clientX - bounds.left}px`);
        dialog.style.setProperty('--dialog-sun-y', `${event.clientY - bounds.top}px`);
        dialog.style.setProperty('--dialog-sun-visible', '1');
      }
      if (!visible) { x = targetX; y = targetY; }
      visible = true;
      lastMove = performance.now();
      active = element?.closest<HTMLElement>(cards) ?? null;
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const keyboard = (event: KeyboardEvent) => { if (event.key === 'Tab' || event.key === 'Escape') hide(); };
    document.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    document.addEventListener('keydown', keyboard);
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('scroll', hide, { passive: true, capture: true });
    window.addEventListener('resize', hide, { passive: true });
    window.addEventListener('blur', hide);
    preference.addEventListener('change', hide);
    return () => {
      hide();
      document.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      document.removeEventListener('keydown', keyboard);
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('scroll', hide, true);
      window.removeEventListener('resize', hide);
      window.removeEventListener('blur', hide);
      preference.removeEventListener('change', hide);
    };
  }, [pathname]);

  return <div className="solar-light-layer" aria-hidden="true">
    <div ref={rim} className="solar-following-rim" />
    <div ref={sun} className="solar-pointer"><span /></div>
  </div>;
}
