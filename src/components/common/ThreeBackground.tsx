import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Full-page reactive Three.js 3D data constellation (particles + connecting lines)
 * that responds gently to mouse movement and page scroll.
 */
export function ThreeBackground() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      100,
    );
    camera.position.z = 15;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const count = 85;
    const positions = new Float32Array(count * 3);
    const basePositions = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 28;
      const y = (Math.random() - 0.5) * 18;
      const z = (Math.random() - 0.5) * 8;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;

      velocities[i * 3] = (Math.random() - 0.5) * 0.006;
      velocities[i * 3 + 1] = (Math.random() - 0.5) * 0.006;
      velocities[i * 3 + 2] = (Math.random() - 0.5) * 0.003;
    }

    const pointGeo = new THREE.BufferGeometry();
    pointGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

    const pointMat = new THREE.PointsMaterial({
      color: 0xf472b6,
      size: 0.1,
      transparent: true,
      opacity: 0.5,
    });

    const points = new THREE.Points(pointGeo, pointMat);
    scene.add(points);

    // Connecting constellation lines
    const maxConnections = count * 6;
    const linePositions = new Float32Array(maxConnections * 6);
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(linePositions, 3),
    );

    const lineMat = new THREE.LineBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.14,
    });

    const lines = new THREE.LineSegments(lineGeo, lineMat);
    scene.add(lines);

    let mouseX = 0;
    let mouseY = 0;
    let scrollRatio = 0;

    const handleMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 1.4;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 1.0;
    };

    const handleScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      scrollRatio = maxScroll > 0 ? window.scrollY / maxScroll : 0;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });

    let frameId = 0;
    let time = 0;

    const animate = () => {
      frameId = requestAnimationFrame(animate);
      time += 0.012;

      const posAttr = pointGeo.getAttribute("position") as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;

      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        arr[ix] += velocities[ix];
        arr[ix + 1] =
          basePositions[ix + 1] +
          Math.sin(time + basePositions[ix] * 0.35) * 0.45;
        arr[ix + 2] += velocities[ix + 2];

        if (arr[ix] > 14 || arr[ix] < -14) velocities[ix] *= -1;
        if (arr[ix + 2] > 4 || arr[ix + 2] < -4) velocities[ix + 2] *= -1;
      }
      posAttr.needsUpdate = true;

      // Update constellation connections
      let lineIdx = 0;
      const thresholdSq = 13; // distance^2 ~ 3.6 units
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          if (lineIdx >= maxConnections) break;
          const dx = arr[i * 3] - arr[j * 3];
          const dy = arr[i * 3 + 1] - arr[j * 3 + 1];
          const dz = arr[i * 3 + 2] - arr[j * 3 + 2];
          const distSq = dx * dx + dy * dy + dz * dz;

          if (distSq < thresholdSq) {
            const base = lineIdx * 6;
            linePositions[base] = arr[i * 3];
            linePositions[base + 1] = arr[i * 3 + 1];
            linePositions[base + 2] = arr[i * 3 + 2];
            linePositions[base + 3] = arr[j * 3];
            linePositions[base + 4] = arr[j * 3 + 1];
            linePositions[base + 5] = arr[j * 3 + 2];
            lineIdx++;
          }
        }
      }

      lineGeo.setDrawRange(0, lineIdx * 2);
      (lineGeo.getAttribute("position") as THREE.BufferAttribute).needsUpdate =
        true;

      // Gentle scroll + mouse parallax
      const targetRotY = scrollRatio * 0.8 + mouseX * 0.15;
      const targetRotX = -mouseY * 0.12;
      points.rotation.y += (targetRotY - points.rotation.y) * 0.04;
      points.rotation.x += (targetRotX - points.rotation.x) * 0.04;
      lines.rotation.copy(points.rotation);

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      pointGeo.dispose();
      pointMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none fixed inset-0 z-0"
      aria-hidden="true"
    />
  );
}
