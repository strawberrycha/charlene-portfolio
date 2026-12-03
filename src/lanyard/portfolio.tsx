import React from 'react';
import { createRoot } from 'react-dom/client';
import Lanyard from './Lanyard';

export function mountLanyard(badge: HTMLElement, onFlip: (back: boolean) => void) {
  const front = badge.querySelector<HTMLElement>('.about-id__front')!;
  const layer = document.createElement('div');
  layer.className = 'about-id__webgl';
  layer.setAttribute('aria-hidden', 'true');
  badge.prepend(layer);
  const root = createRoot(layer);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let key = '';
  const assets = new URL(/* @vite-ignore */ '../assets/brand/id-faces/', import.meta.url);
  function update() {
    const theme = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
    const sample = innerWidth < 1024 ? 390 : innerWidth < 1536 ? 1366 : 1920;
    const bounds = badge.getBoundingClientRect();
    const center = bounds.left + bounds.width / 2;
    const clearance = Math.max(0, Math.min(center, innerWidth - center) - bounds.width / 2 - 8);
    layer.style.insetInline = -Math.min(48, clearance) + 'px';
    const aspect = front.offsetWidth / front.offsetHeight;
    const next = [theme, sample, aspect, reduced.matches].join('|');
    if (next === key) return;
    key = next;
    if (reduced.matches || !Number.isFinite(aspect)) {
      root.render(null);
      badge.classList.remove('about-id--webgl');
      return;
    }
    const texture = (face: string) => new URL(face + '-' + theme + '-' + sample + '.png', assets).href;
    root.render(<Lanyard
      frontImage={texture('front')} backImage={texture('back')}
      imageFit="cover" backImageFit="cover" faceAspect={aspect}
      cardColor={getComputedStyle(badge).getPropertyValue('--surface').trim()}
      orientation="portrait" finish="glossy" cornerRadius={0.3} size={0.62}
      anchor="center" strapLength={0.5} strapWidth={0.65}
      strapColor={getComputedStyle(badge).getPropertyValue('--accent-fill').trim()}
      metal="silver" gravity={1} damping={0.5} elasticity={0.5} breeze={0.5}
      interactive intro onFlip={onFlip} onReady={() => badge.classList.add('about-id--webgl')}
    />);
  }
  new ResizeObserver(update).observe(front);
  new MutationObserver(update).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  reduced.addEventListener('change', update);
  addEventListener('resize', update, { passive: true });
  update();
  return () => {
    const canvasHost = layer.querySelector('.lanyard');
    if (!canvasHost || !badge.classList.contains('about-id--webgl')) return false;
    canvasHost.dispatchEvent(new Event('lanyard:flip'));
    return true;
  };
}
