import React, { useEffect, useRef, useState } from 'react';

type Certificate = {
  id: string;
  title: string;
  issuer?: string;
  issueDate?: string;
  description?: string;
  image: string;
  number?: number;
};

export function CertificateShowcase<T extends Certificate>({ items, onInspect }: {
  items: T[];
  onInspect: (item: T) => void;
}) {
  const [phone, setPhone] = useState(() => matchMedia('(max-width: 639px)').matches);
  const [active, setActive] = useState<string | null>(null);
  const [started, setStarted] = useState(false);
  const input = useRef('');
  const touchWasPreviewed = useRef(false);
  useEffect(() => {
    const media = matchMedia('(max-width: 639px)');
    const resize = () => setPhone(media.matches);
    media.addEventListener('change', resize);
    resize();
    return () => media.removeEventListener('change', resize);
  }, []);

  const columns = phone ? 2 : Math.ceil(items.length / 2);
  const rows = Array.from({ length: Math.ceil(items.length / columns) },
    (_, index) => items.slice(index * columns, (index + 1) * columns));

  function preview(id: string) {
    setStarted(true);
    setActive(id);
  }

  return (
    <div className="certificate-skyline" data-started={started || undefined}>
      <p className="certificate-skyline__tip">
        <span>Hover your mouse to check my certifications</span>
        <span>Tap a certificate to preview</span>
      </p>
      {rows.map((row, rowIndex) => {
        const caption = row.find(item => item.id === active);
        return (
          <div key={rowIndex}>
            <div className="certificate-skyline__stage" style={{ '--skyline-columns': columns } as React.CSSProperties}>
              {row.map((item, index) => {
                const rank = item.number ?? rowIndex * columns + index + 1;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="certificate-skyline__hit"
                    aria-haspopup="dialog"
                    aria-label={'Preview certificate ' + rank + ': ' + item.title}
                    data-active={item.id === active || undefined}
                    data-dimmed={Boolean(caption && item.id !== active) || undefined}
                    style={{
                      '--skyline-peek': Math.max(38, 115 - rank * 7) + 'px',
                      '--skyline-tilt': [-3, 2, -1, 3, -2][index % 5] + 'deg',
                    } as React.CSSProperties}
                    onPointerDown={event => {
                      input.current = event.pointerType;
                      touchWasPreviewed.current = active === item.id;
                    }}
                    onPointerEnter={event => { if (event.pointerType === 'mouse') preview(item.id); }}
                    onPointerLeave={event => {
                      if (event.pointerType === 'mouse' && !event.currentTarget.matches(':focus-visible')) {
                        setActive(previous => previous === item.id ? null : previous);
                      }
                    }}
                    onFocus={event => { if (event.currentTarget.matches(':focus-visible')) preview(item.id); }}
                    onBlur={event => {
                      if (input.current !== 'touch' && !event.currentTarget.matches(':hover')) {
                        setActive(previous => previous === item.id ? null : previous);
                      }
                    }}
                    onClick={event => {
                      if (event.detail && (input.current === 'touch' || input.current === 'pen') && !touchWasPreviewed.current) {
                        preview(item.id);
                      } else onInspect(item);
                    }}
                  >
                    <span className="certificate-skyline__paper"><img src={item.image} alt="" loading="lazy" decoding="async" draggable={false} /></span>
                  </button>
                );
              })}
            </div>
            <div className="certificate-skyline__caption">
              {caption && (
                <div key={caption.id} className="certificate-skyline__caption-text">
                  <p>{String(caption.number ?? '').padStart(2, '0')} · {caption.issuer}</p>
                  <h3>{caption.title}</h3>
                  <p>{caption.issueDate || caption.description}</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
