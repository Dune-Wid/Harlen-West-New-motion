'use client';

import { useEffect, useRef } from 'react';
import {
  AmbientLight, DataTexture, DirectionalLight, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter, Mesh,
  MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, RepeatWrapping,
  RGBAFormat, Scene, WebGLRenderer,
} from 'three';

function fold(x: number, y: number) {
  return 0.27 * Math.sin(1.9 * x + 0.4 * y) + 0.16 * Math.cos(4.6 * x - 0.65 * y);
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
    const element = canvas.current;
    if (!element) return;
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
    renderer.setClearColor('#112942');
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
        const thread = x % 4 === 0 || y % 4 === 0 ? 196 : 246;
        pixels.set([thread, thread, thread, 255], offset);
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

    const fabric = new MeshStandardMaterial({ color: '#e4d1af', map: weave, roughness: 0.9, side: DoubleSide });
    textile.add(new Mesh(geometry, fabric));

    const key = new DirectionalLight('#fff0d8', 2.4);
    key.position.set(-3, 2, 4);
    const fill = new DirectionalLight('#b4ceec', 0.9);
    fill.position.set(4, -2, 2);
    scene.add(key, fill, new AmbientLight('#e7dfd5', 0.68));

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
      camera.position.z = camera.aspect < 1.25 ? 7.1 : 5.8;
      camera.updateProjectionMatrix();
      draw();
    }

    const size = new ResizeObserver(resize);
    size.observe(element);
    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      draw();
    });
    viewport.observe(element);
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
      viewport.disconnect();
      size.disconnect();
      window.cancelAnimationFrame(frame);
      geometry.dispose();
      weave.dispose();
      fabric.dispose();
      renderer.dispose();
      updateAngle.current = null;
    };
  }, [onError, onReady]);

  useEffect(() => updateAngle.current?.(angle), [angle]);

  return <canvas ref={canvas} className="fabric-canvas" data-revealed={revealed} aria-label="Interactive illustration of folded fabric" role="img" />;
}
