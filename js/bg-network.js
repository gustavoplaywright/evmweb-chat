/**
 * ==========================================================================
 * FONDO ANIMADO DE RED DE NODOS IA & AUTOMATIZACIÓN (HTML5 CANVAS)
 * - Ocupa 100vw x 100vh fijo detrás del contenido.
 * - Dibuja nodos conectados y pulsos de datos viajando entre flujos.
 * - Optimizado para CPU/batería móvil: densidad adaptativa, pausa en pestaña
 *   oculta (visibilitychange) y soporte estricto de prefers-reduced-motion.
 * ==========================================================================
 */

(function initAINetworkBackground() {
  const canvas = document.getElementById('ai-network-bg');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = reducedMotionQuery.matches;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let pulses = [];
  let animationId = null;
  let resizeTimer = null;

  // Pointer opcional en escritorio para resaltar nodos cercanos suavemente
  const pointer = { x: -9999, y: -9999, active: false };

  const COLORS = {
    cyan: '34, 211, 238',
    indigo: '129, 140, 248',
    emerald: '52, 211, 153'
  };

  function getNetworkConfig(viewportWidth) {
    if (viewportWidth < 640) {
      return { nodeCount: 24, maxDist: 125, maxPulses: 6, speed: 0.24 };
    }
    if (viewportWidth < 1024) {
      return { nodeCount: 42, maxDist: 150, maxPulses: 10, speed: 0.28 };
    }
    return { nodeCount: 64, maxDist: 175, maxPulses: 16, speed: 0.32 };
  }

  function resizeCanvas() {
    width = window.innerWidth;
    height = window.innerHeight;
    const isMobile = width < 768;
    dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    buildNodes();
  }

  function buildNodes() {
    const { nodeCount, speed } = getNetworkConfig(width);
    nodes = [];
    pulses = [];

    for (let i = 0; i < nodeCount; i += 1) {
      const isHub = i % 5 === 0;
      const angle = Math.random() * Math.PI * 2;
      const velocity = (0.35 + Math.random() * 0.65) * speed;
      const colorKey = isHub ? (i % 10 === 0 ? COLORS.cyan : COLORS.indigo) : COLORS.cyan;

      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: Math.cos(angle) * velocity,
        vy: Math.sin(angle) * velocity,
        radius: isHub ? 3.2 : 1.9,
        isHub,
        color: colorKey,
        pulseRing: 0
      });
    }
  }

  function spawnPulse(fromIdx, toIdx) {
    const useIndigo = Math.random() > 0.55;
    pulses.push({
      from: fromIdx,
      to: toIdx,
      progress: 0,
      speed: 0.012 + Math.random() * 0.014,
      color: useIndigo ? COLORS.indigo : COLORS.cyan
    });
  }

  function updatePhysics(maxDist, maxPulses) {
    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;

      // Rebote suave en los bordes
      if (n.x < 0) {
        n.x = 0;
        n.vx *= -1;
      } else if (n.x > width) {
        n.x = width;
        n.vx *= -1;
      }

      if (n.y < 0) {
        n.y = 0;
        n.vy *= -1;
      } else if (n.y > height) {
        n.y = height;
        n.vy *= -1;
      }

      if (n.pulseRing > 0) {
        n.pulseRing = Math.max(0, n.pulseRing - 0.035);
      }
    }

    // Genera pulsos de datos ocasionales entre nodos conectados
    if (pulses.length < maxPulses && Math.random() < 0.08 && nodes.length > 2) {
      const fromIdx = Math.floor(Math.random() * nodes.length);
      const fromNode = nodes[fromIdx];

      for (let j = 0; j < nodes.length; j += 1) {
        if (j === fromIdx) continue;
        const dx = nodes[j].x - fromNode.x;
        const dy = nodes[j].y - fromNode.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < maxDist * maxDist && distSq > 900) {
          spawnPulse(fromIdx, j);
          break;
        }
      }
    }

    // Avanza pulsos activos
    for (let p = pulses.length - 1; p >= 0; p -= 1) {
      const pulse = pulses[p];
      pulse.progress += pulse.speed;
      if (pulse.progress >= 1) {
        const target = nodes[pulse.to];
        if (target) target.pulseRing = 1;
        pulses.splice(p, 1);
      }
    }
  }

  function drawFrame() {
    const { maxDist, maxPulses } = getNetworkConfig(width);
    const maxDistSq = maxDist * maxDist;

    ctx.clearRect(0, 0, width, height);

    if (!prefersReducedMotion) {
      updatePhysics(maxDist, maxPulses);
    }

    // 1. Conexiones entre nodos cercanos
    ctx.lineWidth = 1;
    for (let i = 0; i < nodes.length; i += 1) {
      const a = nodes[i];
      for (let j = i + 1; j < nodes.length; j += 1) {
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < maxDistSq) {
          const dist = Math.sqrt(distSq);
          const alpha = (1 - dist / maxDist) * 0.22;
          ctx.strokeStyle = `rgba(${COLORS.indigo}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // 2. Pulsos de datos viajando por las aristas
    for (let p = 0; p < pulses.length; p += 1) {
      const pulse = pulses[p];
      const a = nodes[pulse.from];
      const b = nodes[pulse.to];
      if (!a || !b) continue;

      const x = a.x + (b.x - a.x) * pulse.progress;
      const y = a.y + (b.y - a.y) * pulse.progress;

      // Estela corta
      const tailProgress = Math.max(0, pulse.progress - 0.14);
      const tx = a.x + (b.x - a.x) * tailProgress;
      const ty = a.y + (b.y - a.y) * tailProgress;

      ctx.strokeStyle = `rgba(${pulse.color}, 0.55)`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(x, y);
      ctx.stroke();

      ctx.fillStyle = `rgba(${pulse.color}, 0.95)`;
      ctx.beginPath();
      ctx.arc(x, y, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Nodos y hubs
    for (let i = 0; i < nodes.length; i += 1) {
      const n = nodes[i];

      // Onda al recibir un pulso
      if (n.pulseRing > 0) {
        const ringRadius = n.radius + (1 - n.pulseRing) * 14;
        ctx.strokeStyle = `rgba(${COLORS.emerald}, ${(n.pulseRing * 0.45).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, ringRadius, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Halo sutil si el puntero está cerca
      let extraAlpha = 0;
      if (pointer.active) {
        const pdx = pointer.x - n.x;
        const pdy = pointer.y - n.y;
        const pDist = Math.sqrt(pdx * pdx + pdy * pdy);
        if (pDist < 130) {
          extraAlpha = (1 - pDist / 130) * 0.35;
        }
      }

      if (n.isHub) {
        ctx.fillStyle = `rgba(${n.color}, ${(0.18 + extraAlpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.radius * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = `rgba(${n.color}, ${(n.isHub ? 0.72 : 0.45 + extraAlpha).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function loop() {
    drawFrame();
    if (!prefersReducedMotion && !document.hidden) {
      animationId = window.requestAnimationFrame(loop);
    } else {
      animationId = null;
    }
  }

  function startAnimation() {
    if (animationId !== null) return;
    if (prefersReducedMotion) {
      drawFrame();
      return;
    }
    if (!document.hidden) {
      animationId = window.requestAnimationFrame(loop);
    }
  }

  function stopAnimation() {
    if (animationId !== null) {
      window.cancelAnimationFrame(animationId);
      animationId = null;
    }
  }

  // Eventos de rendimiento y accesibilidad
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      stopAnimation();
    } else {
      startAnimation();
    }
  });

  reducedMotionQuery.addEventListener('change', (event) => {
    prefersReducedMotion = event.matches;
    stopAnimation();
    startAnimation();
  });

  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      resizeCanvas();
      if (prefersReducedMotion) drawFrame();
    }, 180);
  });

  if (window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('mousemove', (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    }, { passive: true });

    window.addEventListener('mouseleave', () => {
      pointer.active = false;
    });
  }

  resizeCanvas();
  startAnimation();
})();
