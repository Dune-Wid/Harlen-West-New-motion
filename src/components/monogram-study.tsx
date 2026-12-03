'use client';

import Image from 'next/image';

export function MonogramStudy() {
  return (
    <div
      className="brand-monogram"
      onPointerMove={event => {
        if (event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;
        const frame = event.currentTarget;
        const { left, top, width, height } = frame.getBoundingClientRect();
        const x = (event.clientX - left) / width - 0.5;
        const y = (event.clientY - top) / height - 0.5;
        frame.style.setProperty('--monogram-x', `${x * 18}deg`);
        frame.style.setProperty('--monogram-y', `${-y * 16}deg`);
        frame.style.setProperty('--monogram-light', `${50 + x * 65}%`);
      }}
      onPointerLeave={event => {
        event.currentTarget.style.removeProperty('--monogram-x');
        event.currentTarget.style.removeProperty('--monogram-y');
        event.currentTarget.style.removeProperty('--monogram-light');
      }}
    >
      <div className="monogram-frame">
        <Image src="/brand/monogram-study.png" alt="Interlocking H and W monogram" width={900} height={856} sizes="(max-width: 760px) 77vw, 36vw" />
      </div>
      <span>HARLEN WEST</span>
    </div>
  );
}
