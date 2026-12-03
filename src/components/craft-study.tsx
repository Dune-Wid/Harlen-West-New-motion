'use client';

import { useState, useSyncExternalStore } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';
import { ChevronLeft, ChevronRight, Rotate3D } from 'lucide-react';

const Canvas = dynamic(() => import('./fabric-canvas'), { ssr: false });
const motionQuery = '(prefers-reduced-motion: reduce)';

function subscribeMotion(change: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
}

export function CraftStudy() {
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [angle, setAngle] = useState(-0.22);
  const reducedMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => false);
  const interactive = enabled && !failed && !reducedMotion;

  return (
    <figure className="fabric-study">
      <div className="fabric-stage">
        <Image src="/images/colombo/button-study.webp" alt="Concept close-up of a shirt button and woven fabric" fill sizes="(max-width: 760px) 100vw, 58vw" />
        {interactive && <Canvas angle={angle} onReady={setReady} onError={setFailed} revealed={ready} />}
      </div>
      <figcaption>
        <span>Cloth in light <small>Illustrative study</small></span>
        {reducedMotion || failed ? <small role="status">Still view</small> : interactive && ready ? (
          <div className="fabric-controls" role="group" aria-label="Rotate fabric study">
            <button type="button" aria-label="Rotate fabric left" onClick={() => setAngle(value => value - Math.PI / 8)}><ChevronLeft size={18} /></button>
            <button type="button" aria-label="Rotate fabric right" onClick={() => setAngle(value => value + Math.PI / 8)}><ChevronRight size={18} /></button>
          </div>
        ) : (
          <button type="button" className="fabric-enable" disabled={enabled} onClick={() => setEnabled(true)}><Rotate3D size={17} aria-hidden="true" />{enabled ? 'Loading study…' : 'View in 3D'}</button>
        )}
      </figcaption>
    </figure>
  );
}
