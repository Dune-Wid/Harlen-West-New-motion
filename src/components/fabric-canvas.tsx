'use client';

import { useEffect, useRef } from 'react';
import {
  AmbientLight, DataTexture, DirectionalLight, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, Mesh,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, RepeatWrapping,
  RGBAFormat, Scene, WebGLRenderer,
} from 'three';

function fold(x: number, y: number) {
  return 0.34 * Math.sin(2.2 * x + 0.65 * y) + 0.14 * Math.cos(4.6 * x - 0.75 * y);
}

export default function FabricCanvas({ angle, onReady, onError, revealed }: {
  angle: number;
  onReady: (ready: boolean) => void;
  onError: (error: boolean) => void;
  revealed: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const updateAngle = useRef<(value: number) => void>(null);
  const initialAngle = useRef(angle);

  useEffect(() => {
    if (!canvas.current) return;
    const element: HTMLCanvasElement = canvas.current;
    let renderer: WebGLRenderer;
    try {
      const context = element.getContext('webgl2', { antialias: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!context) {
        onError(true);
        return;
      }
      renderer = new WebGLRenderer({ canvas: element, context });
    } catch {
      onError(true);
      return;
    }

    function handleFailure(event: Event) {
      event.preventDefault();
      onError(true);
    }
    element.addEventListener('webglcontextlost', handleFailure);

    const scene = new Scene();
    scene.background = null;
    renderer.setClearColor('#263532');
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));

    const camera = new PerspectiveCamera(36, 1, 0.1, 20);
    camera.position.set(0, -2.7, 5.8);
    camera.lookAt(0, 0, 0);
    const textile = new Group();
    textile.rotation.z = initialAngle.current;
    scene.add(textile);

    const geometry = new PlaneGeometry(3.55, 2.5, 76, 52);
    const points = geometry.attributes.position;
    for (let index = 0; index < points.count; index += 1) {
      const x = points.getX(index);
      const y = points.getY(index);
      const curl = 0.15 * Math.pow(Math.abs(y) / 1.25, 5) * Math.sin(x * 2.4);
      points.setXYZ(index, x + 0.07 * Math.sin(y * 2), y, fold(x, y) + curl);
    }
    geometry.computeVertexNormals();

    const pixels = new Uint8Array(16 * 16 * 4);
    for (let y = 0; y < 16; y += 1) {
      for (let x = 0; x < 16; x += 1) {
        const offset = (y * 16 + x) * 4;
        const warp = Math.cos(x * Math.PI / 2);
        const weft = Math.cos(y * Math.PI / 2);
        const light = Math.round(220 + 13 * warp + 11 * weft);
        const stripe = x < 2 ? 22 : 0;
        pixels.set([light - stripe, light - stripe, light - stripe / 2, 255], offset);
      }
    }
    const weave = new DataTexture(pixels, 16, 16, RGBAFormat);
    weave.wrapS = weave.wrapT = RepeatWrapping;
    weave.repeat.set(32, 24);
    weave.magFilter = LinearFilter;
    weave.minFilter = LinearMipmapLinearFilter;
    weave.generateMipmaps = true;
    weave.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
    weave.needsUpdate = true;

    const fabric = new MeshStandardMaterial({
      color: '#dfc8a7', map: weave, bumpMap: weave, bumpScale: 0.018, roughness: 0.92, side: DoubleSide,
    });
    const backing = fabric.clone();
    backing.color.set('#c9b392');
    // Offset the lower folds so the turning edge exposes the layers of cloth.
    for (let layer = 2; layer >= 0; layer--) {
      const ply = new Mesh(geometry, layer ? backing : fabric);
      ply.position.set(layer * 0.025, -layer * 0.04, -layer * 0.032);
      ply.rotation.z = layer * 0.026;
      textile.add(ply);
    }

    const key = new DirectionalLight('#fff0d8', 2.4);
    key.position.set(-3, 2, 4);
    const fill = new DirectionalLight('#b4ceec', 0.9);
    fill.position.set(4, -2, 2);
    scene.add(key, fill, new AmbientLight('#e7dfd5', 0.68));

    let pointerX = 0;
    let pointerY = 0;
    function movePointer(event: PointerEvent) {
      if (!element || event.pointerType !== 'mouse') return;
      const rect = element.getBoundingClientRect();
      pointerX = (event.clientX - rect.left) / rect.width - 0.5;
      pointerY = (event.clientY - rect.top) / rect.height - 0.5;
      draw();
    }
    function resetPointer() {
      pointerX = pointerY = 0;
      draw();
    }
    let frame = 0;
    let firstFrame = true;
    let visible = true;
    let from = initialAngle.current;
    let target = from;
    let started = 0;
    function draw() {
      if (!visible || frame) return;
      frame = window.requestAnimationFrame(now => {
        frame = 0;
        if (!visible) return;
        const progress = Math.min(1, (now - started) / 220);
        textile.rotation.z = from + (target - from) * (1 - (1 - progress) ** 3);
        const bounds = element.getBoundingClientRect();
        const travel = Math.max(-1, Math.min(1, (window.innerHeight - 2 * bounds.top - bounds.height) / (window.innerHeight + bounds.height)));
        textile.rotation.x = -0.14 + travel * 0.34 - pointerY * 0.27;
        textile.rotation.y = 0.1 + pointerX * 0.45;
        renderer.render(scene, camera);
        if (progress < 1 && from !== target) draw();
        if (firstFrame) {
          firstFrame = false;
          onReady(true);
        }
      });
    }

    function resize() {
      if (!element) return;
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = camera.aspect < 1.25 ? 5.9 : 4.85;
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      draw();
    }

    const size = new ResizeObserver(resize);
    size.observe(element);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) window.addEventListener('scroll', draw, { passive: true });
      else window.removeEventListener('scroll', draw);
      draw();
    });
    viewport.observe(element);
    element.addEventListener('pointermove', movePointer);
    element.addEventListener('pointerleave', resetPointer);
    updateAngle.current = value => {
      if (value === target) return;
      from = textile.rotation.z;
      target = value;
      started = performance.now();
      draw();
    };
    resize();

    return () => {
      element.removeEventListener('webglcontextlost', handleFailure);
      window.removeEventListener('scroll', draw);
      element.removeEventListener('pointermove', movePointer);
      element.removeEventListener('pointerleave', resetPointer);
      viewport.disconnect();
      size.disconnect();
      window.cancelAnimationFrame(frame);
      geometry.dispose();
      weave.dispose();
      fabric.dispose();
      backing.dispose();
      renderer.dispose();
      updateAngle.current = null;
    };
  }, [onError, onReady]);

  useEffect(() => updateAngle.current?.(angle), [angle]);

  return <canvas ref={canvas} className="fabric-canvas" data-revealed={revealed} aria-label="Interactive illustration of folded fabric" role="img" />;
}
