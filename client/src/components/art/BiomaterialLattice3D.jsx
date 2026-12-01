import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import anime from 'animejs';
import { motion, useReducedMotion } from 'framer-motion';

const CRITERIA = [
  { label: 'Strength', hint: 'Higher is better', pos: [-1.2, 1.2, 1.2] },
  { label: 'Elastic modulus', hint: 'Lower is better in our model', pos: [1.2, 1.2, -1.2] },
  { label: 'Corrosion resistance', hint: 'Higher is better', pos: [1.2, -1.2, 1.2] },
  { label: 'Biocompatibility', hint: 'Higher is better', pos: [-1.2, -1.2, -1.2] },
  { label: 'Cost tier', hint: 'Lower is better', pos: [0, 0, 1.2] },
];

const TEAL = 0x14b8a6;
const CYAN = 0x22d3ee;
const STEP = 1.2;

export default function BiomaterialLattice3D({ className = '' }) {
  const mountRef = useRef(null);
  const labelRefs = useRef([]);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      mount.dataset.nowebgl = 'true';
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    mount.prepend(renderer.domElement);
    renderer.domElement.style.display = 'block';
    renderer.domElement.setAttribute('aria-hidden', 'true');

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    const cameraDistance = 7.5;
    camera.position.set(0, 0, cameraDistance);

    scene.add(new THREE.AmbientLight(0xffffff, 0.7));
    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(3, 4, 5);
    scene.add(key);
    const rim = new THREE.PointLight(CYAN, 18, 20);
    rim.position.set(-4, -2, -3);
    scene.add(rim);

    const group = new THREE.Group();
    scene.add(group);

    const atomGeo = new THREE.SphereGeometry(0.09, 20, 20);
    const nodeGeo = new THREE.SphereGeometry(0.17, 28, 28);
    const haloGeo = new THREE.SphereGeometry(0.17, 20, 20);
    const atomMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.35,
      metalness: 0.5,
    });
    const nodeMat = new THREE.MeshStandardMaterial({
      color: TEAL,
      emissive: TEAL,
      emissiveIntensity: 0.9,
      roughness: 0.25,
    });
    const haloMat = new THREE.MeshBasicMaterial({
      color: CYAN,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    });
    const bondMat = new THREE.LineBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.45,
    });

    const points = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          points.push(new THREE.Vector3(x, y, z).multiplyScalar(STEP));
        }
      }
    }
    const centres = [];
    for (const x of [-0.5, 0.5]) {
      for (const y of [-0.5, 0.5]) {
        for (const z of [-0.5, 0.5]) {
          centres.push(new THREE.Vector3(x, y, z).multiplyScalar(STEP * 2));
        }
      }
    }
    const isNode = (point) => CRITERIA.some(
      (criterion) => Math.abs(criterion.pos[0] - point.x)
        + Math.abs(criterion.pos[1] - point.y)
        + Math.abs(criterion.pos[2] - point.z) < 1e-6,
    );
    [...points, ...centres].forEach((point) => {
      if (isNode(point)) return;
      const mesh = new THREE.Mesh(atomGeo, atomMat);
      mesh.position.copy(point);
      group.add(mesh);
    });

    const bondPoints = [];
    centres.forEach((centre) => points.forEach((point) => {
      if (centre.distanceTo(point) < STEP * 1.05) bondPoints.push(centre, point);
    }));
    const bondGeo = new THREE.BufferGeometry().setFromPoints(bondPoints);
    group.add(new THREE.LineSegments(bondGeo, bondMat));

    const nodes = CRITERIA.map((criterion) => {
      const mesh = new THREE.Mesh(nodeGeo, nodeMat);
      const halo = new THREE.Mesh(haloGeo, haloMat);
      mesh.position.set(...criterion.pos);
      halo.position.set(...criterion.pos);
      group.add(mesh, halo);
      return { mesh, halo, pulse: { v: 0 } };
    });

    const intro = { s: reduceMotion ? 1 : 0.01, spin: reduceMotion ? 0 : -1.6 };
    const animations = [];
    if (!reduceMotion) {
      animations.push(anime({
        targets: intro,
        s: 1,
        spin: 0,
        duration: 1800,
        easing: 'easeOutExpo',
      }));
      nodes.forEach((node, index) => {
        animations.push(anime({
          targets: node.pulse,
          v: 1,
          duration: 1400,
          delay: 1200 + index * 280,
          easing: 'easeInOutSine',
          direction: 'alternate',
          loop: true,
        }));
      });
    }

    const pointer = { x: 0, y: 0 };
    const onMove = (event) => {
      const rect = mount.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
      pointer.y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let width = 1;
    let height = 1;
    const resize = () => {
      width = Math.max(mount.clientWidth, 1);
      height = Math.max(mount.clientHeight, 1);
      renderer.setSize(width, height, false);
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };
    resize();

    const temp = new THREE.Vector3();
    let autoRotation = 0.5;
    let tiltX = 0;
    let tiltY = 0;
    function draw(deltaTime) {
      if (!reduceMotion) autoRotation += deltaTime * 0.28;
      tiltX += (pointer.y * 0.35 - tiltX) * 0.05;
      tiltY += (pointer.x * 0.45 - tiltY) * 0.05;
      group.scale.setScalar(intro.s);
      group.rotation.set(0.35 + tiltX, autoRotation + intro.spin + tiltY, 0);
      nodes.forEach((node) => {
        node.mesh.scale.setScalar(1 + node.pulse.v * 0.12);
        node.halo.scale.setScalar(1.5 + node.pulse.v * 1.1);
      });
      group.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      nodes.forEach((node, index) => {
        const element = labelRefs.current[index];
        if (!element) return;
        node.mesh.getWorldPosition(temp);
        const depth = -temp.clone().applyMatrix4(camera.matrixWorldInverse).z;
        temp.project(camera);
        const x = (temp.x * 0.5 + 0.5) * width;
        const y = (-temp.y * 0.5 + 0.5) * height;
        element.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -130%)`;
        element.style.opacity = String(THREE.MathUtils.clamp(
          THREE.MathUtils.mapLinear(depth, cameraDistance - 2.2, cameraDistance + 2.2, 1, 0.35),
          0.35,
          1,
        ));
        element.style.zIndex = String(Math.round(1000 - depth * 100));
      });
      renderer.render(scene, camera);
    }

    let animationFrame = 0;
    let visible = true;
    let lastFrameTime = performance.now();
    const loop = (now) => {
      const deltaTime = Math.min((now - lastFrameTime) / 1000, 0.05);
      lastFrameTime = now;
      draw(deltaTime);
      animationFrame = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!animationFrame && visible && !document.hidden && !reduceMotion) {
        lastFrameTime = performance.now();
        animationFrame = requestAnimationFrame(loop);
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      resize();
      draw(0);
    });
    resizeObserver.observe(mount);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
    }, { threshold: 0.05 });
    intersectionObserver.observe(mount);
    const onVisibilityChange = () => {
      if (!document.hidden) start();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    if (reduceMotion) draw(0);
    else start();

    return () => {
      cancelAnimationFrame(animationFrame);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pointermove', onMove);
      animations.forEach((animation) => animation.pause());
      anime.remove(intro);
      nodes.forEach((node) => anime.remove(node.pulse));
      [atomGeo, nodeGeo, haloGeo, bondGeo, atomMat, nodeMat, haloMat, bondMat]
        .forEach((resource) => resource.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduceMotion]);

  return (
    <figure className={`relative mx-auto w-full max-w-[540px] ${className}`}>
      <div
        ref={mountRef}
        className="relative aspect-square w-full overflow-hidden rounded-3xl border border-white/20 bg-white/10 shadow-2xl backdrop-blur-xl"
        role="img"
        aria-label="Rotating 3D lattice with five highlighted nodes representing strength, elastic modulus, corrosion resistance, biocompatibility, and cost tier"
      >
        {CRITERIA.map((criterion, index) => (
          <div
            key={criterion.label}
            ref={(element) => { labelRefs.current[index] = element; }}
            className="absolute left-0 top-0 will-change-transform"
          >
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                delay: reduceMotion ? 0 : 1.4 + index * 0.15,
                type: 'spring',
                stiffness: 220,
                damping: 20,
              }}
              whileHover={{ scale: 1.08 }}
              className="group cursor-default whitespace-nowrap rounded-full border border-white/30 bg-slate-900/60 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md sm:text-xs"
            >
              {criterion.label}
              <span className="ml-1.5 hidden text-cyan-200/90 group-hover:inline">
                · {criterion.hint}
              </span>
            </motion.div>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 text-center text-xs text-slate-300">
        Illustrative lattice, not a real crystal model. Each glowing node is one of the five ranking criteria.
      </figcaption>
    </figure>
  );
}
