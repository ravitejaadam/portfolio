import { useEffect, useRef, useState } from 'react';
import { Box, RotateCcw } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import { playMechanicalClick } from '../utils/clickAudio';

const RIG_NODES = [
  {
    id: 'futurevital',
    label: 'FutureVital',
    subtitle: '1 Hz ICU XAI',
    color: '#34D399',
    glow: 'rgba(52, 211, 153, 0.38)',
    pos: [-148, -68, 86],
    satellites: ['XGBoost', 'TreeSHAP', '4h Window', 'WebSockets'],
  },
  {
    id: 'vayu',
    label: 'Vayu',
    subtitle: 'Hybrid AI Agent',
    color: '#22D3EE',
    glow: 'rgba(34, 211, 238, 0.38)',
    pos: [154, -56, -74],
    satellites: ['openwakeword', 'Tool Guardrails', 'Gemini / OpenRouter', 'Win GUI'],
  },
  {
    id: 'vectrasql',
    label: 'VectraSQL',
    subtitle: '50.92x SQL Cache',
    color: '#FBBF24',
    glow: 'rgba(251, 191, 36, 0.38)',
    pos: [-104, 76, -88],
    satellites: ['sqlglot AST', 'ChromaDB', 'MiniLM', 'LRU / TTL'],
  },
  {
    id: 'turmeric-cnn',
    label: 'TurmiScan AI',
    subtitle: 'MobileNet CNN',
    color: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.35)',
    pos: [118, 68, 92],
    satellites: ['MobileNet', 'CNN', 'TensorFlow', 'Augmentation'],
  },
];

const EDGES = [
  [0, 1],
  [0, 2],
  [0, 3],
  [1, 2],
  [1, 3],
  [2, 3],
];

function rotatePoint([x, y, z], rx, ry) {
  // Rotate around Y then X
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = x * cosY - z * sinY;
  const z1 = x * sinY + z * cosY;

  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = y * cosX - z1 * sinX;
  const z2 = y * sinX + z1 * cosX;

  return [x1, y2, z2];
}

function projectPoint([x, y, z], width, height, camX, camY, zoom) {
  const fov = 420;
  const depth = fov / (fov + z + 210);
  const scale = depth * zoom;
  return {
    sx: width / 2 + (x - camX) * scale,
    sy: height / 2 + (y - camY) * scale,
    scale,
    z,
  };
}

export default function SubsystemRig3D({ onSelectProject, zoomedProjectId }) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [hoveredId, setHoveredId] = useState(null);
  const hoveredIdRef = useRef(null);
  const zoomedIdRef = useRef(zoomedProjectId);

  const stateRef = useRef({
    rx: 0.22,
    ry: -0.35,
    vx: 0,
    vy: 0,
    dragging: false,
    dragMoved: false,
    lastX: 0,
    lastY: 0,
    camX: 0,
    camY: 0,
    zoom: 1,
    userZoom: 1,
    explode: [0, 0, 0, 0],
    satAngles: [0, 1.57, 3.14, 4.71],
    t: 0,
  });

  useEffect(() => {
    zoomedIdRef.current = zoomedProjectId;
  }, [zoomedProjectId]);

  const handleResetView = () => {
    const s = stateRef.current;
    s.rx = 0.22;
    s.ry = -0.35;
    s.vx = 0;
    s.vy = 0;
    s.userZoom = 1;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return undefined;

    const ctx = canvas.getContext('2d');
    let rafId = null;
    let width = 0;
    let height = 0;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(container);

    const handleWheel = (e) => {
      e.preventDefault();
      const s = stateRef.current;
      s.userZoom = Math.min(1.75, Math.max(0.62, s.userZoom - e.deltaY * 0.0011));
    };

    container.addEventListener('wheel', handleWheel, { passive: false });

    const draw = () => {
      const s = stateRef.current;
      s.t += 0.016;

      // Inertial rotation + gentle auto-orbit
      if (!s.dragging) {
        s.rx += s.vx;
        s.ry += s.vy;
        s.vx *= 0.92;
        s.vy *= 0.92;
        if (!hoveredIdRef.current && !zoomedIdRef.current) {
          s.ry += 0.0038;
        }
      }

      // Clamp X tilt slightly so rig stays readable
      s.rx = Math.max(-1.05, Math.min(1.05, s.rx));

      // Rotate all 4 nodes
      const rotated = RIG_NODES.map((node) => rotatePoint(node.pos, s.rx, s.ry));

      // Camera target (zoom into selected node if drawer open)
      const baseZoom = Math.min(1.02, Math.max(0.68, width / 510));
      let targetCamX = 0;
      let targetCamY = 0;
      let targetZoom = baseZoom * s.userZoom;
      const activeZoomIdx = RIG_NODES.findIndex((n) => n.id === zoomedIdRef.current);
      if (activeZoomIdx !== -1) {
        const [rxp, ryp] = rotated[activeZoomIdx];
        targetCamX = rxp * 0.55;
        targetCamY = ryp * 0.55;
        targetZoom = baseZoom * 1.38;
      }

      const lerp = 0.1;
      s.camX += (targetCamX - s.camX) * lerp;
      s.camY += (targetCamY - s.camY) * lerp;
      s.zoom += (targetZoom - s.zoom) * lerp;

      // Project nodes to 2D
      const projected = rotated.map((pt, idx) => ({
        ...projectPoint(pt, width, height, s.camX, s.camY, s.zoom),
        node: RIG_NODES[idx],
        idx,
      }));

      // Update explode animation state per node
      for (let i = 0; i < RIG_NODES.length; i += 1) {
        const isTarget =
          hoveredIdRef.current === RIG_NODES[i].id || zoomedIdRef.current === RIG_NODES[i].id;
        const goal = isTarget ? 1 : 0;
        s.explode[i] += (goal - s.explode[i]) * 0.14;
      }

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Subtle 3D projected gyroscope rings
      const draw3DRing = (radius, tiltX, tiltY, strokeStyle, dash) => {
        ctx.save();
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = 1;
        ctx.setLineDash(dash);
        ctx.beginPath();
        const steps = 48;
        for (let i = 0; i <= steps; i += 1) {
          const theta = (i / steps) * Math.PI * 2;
          const x = Math.cos(theta) * radius;
          const y = Math.sin(theta) * radius * Math.sin(tiltX);
          const z = Math.sin(theta) * radius * Math.cos(tiltX);
          const rotPt = rotatePoint([x, y, z], s.rx + tiltY, s.ry * 0.7);
          const { sx: px, sy: py } = projectPoint(rotPt, width, height, s.camX, s.camY, s.zoom);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      };

      draw3DRing(188, 0.42, 0.15, 'rgba(34, 211, 238, 0.22)', [5, 6]);
      draw3DRing(212, -0.55, -0.2, 'rgba(52, 211, 153, 0.16)', [3, 8]);

      // Draw curved edges & animated data packets
      EDGES.forEach(([aIdx, bIdx], edgeIdx) => {
        const a = projected[aIdx];
        const b = projected[bIdx];
        const isDimmed =
          activeZoomIdx !== -1 && activeZoomIdx !== aIdx && activeZoomIdx !== bIdx;

        const mx = (a.sx + b.sx) / 2;
        const my = (a.sy + b.sy) / 2;
        const dx = mx - width / 2;
        const dy = my - height / 2;
        const cx = mx + dx * 0.28;
        const cy = my + dy * 0.28;

        ctx.save();
        ctx.strokeStyle = isDimmed
          ? 'rgba(148, 163, 184, 0.08)'
          : 'rgba(34, 211, 238, 0.36)';
        ctx.lineWidth = isDimmed ? 1 : 1.5;
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.quadraticCurveTo(cx, cy, b.sx, b.sy);
        ctx.stroke();

        // Animated data packet with fading trail
        if (!isDimmed) {
          const baseProgress = (s.t * 0.45 + edgeIdx * 0.19) % 1;
          for (let trail = 4; trail >= 0; trail -= 1) {
            const progress = (baseProgress - trail * 0.024 + 1) % 1;
            const inv = 1 - progress;
            const px = inv * inv * a.sx + 2 * inv * progress * cx + progress * progress * b.sx;
            const py = inv * inv * a.sy + 2 * inv * progress * cy + progress * progress * b.sy;

            ctx.save();
            ctx.globalAlpha = trail === 0 ? 1 : (5 - trail) * 0.22;
            ctx.fillStyle = a.node.color;
            if (trail === 0) {
              ctx.shadowColor = a.node.color;
              ctx.shadowBlur = 16;
            }
            ctx.beginPath();
            ctx.arc(px, py, trail === 0 ? 3.5 : 2.5 - trail * 0.35, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
        ctx.restore();
      });

      // Depth-sort nodes back-to-front
      const sorted = [...projected].sort((p1, p2) => p2.z - p1.z);

      sorted.forEach(({ sx, sy, scale, node, idx }) => {
        const isHovered = hoveredIdRef.current === node.id;
        const isZoomed = zoomedIdRef.current === node.id;
        const isDimmed = activeZoomIdx !== -1 && !isZoomed;
        const exp = s.explode[idx];

        ctx.save();
        ctx.globalAlpha = isDimmed ? 0.24 : 1;

        // Exploded satellite chips
        if (exp > 0.03) {
          const satRadius = (68 + exp * 20) * scale;
          node.satellites.forEach((sat, sIdx) => {
            const angle =
              (sIdx / node.satellites.length) * Math.PI * 2 +
              s.t * 0.45 +
              idx * 0.6;
            const satX = sx + Math.cos(angle) * satRadius;
            const satY = sy + Math.sin(angle) * satRadius * 0.72;

            ctx.save();
            ctx.globalAlpha = (isDimmed ? 0.2 : 1) * exp;

            // Leader line
            ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(satX, satY);
            ctx.stroke();

            // Chip pill
            ctx.font = '500 10px "JetBrains Mono", monospace';
            const textW = ctx.measureText(sat).width;
            const pillW = textW + 14;
            const pillH = 20;
            const rx = Math.max(8, Math.min(width - pillW - 8, satX - pillW / 2));
            const ry = Math.max(36, Math.min(height - pillH - 32, satY - pillH / 2));

            ctx.fillStyle = 'rgba(17, 22, 31, 0.94)';
            ctx.strokeStyle = node.color;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(rx, ry, pillW, pillH, 5);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#F3F4F6';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(sat, rx + pillW / 2, ry + pillH / 2 + 0.5);
            ctx.restore();
          });
        }

        // Node outer aura
        const baseR = (isHovered || isZoomed ? 21 : 17) * scale;
        if (isHovered || isZoomed) {
          const pulse = (s.t * 1.4) % 1;
          ctx.save();
          ctx.strokeStyle = node.color;
          ctx.globalAlpha = (isDimmed ? 0.2 : 0.65) * (1 - pulse);
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sx, sy, baseR + pulse * 20 * scale, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        const grad = ctx.createRadialGradient(sx, sy, 2, sx, sy, baseR * 2.2);
        grad.addColorStop(0, node.glow);
        grad.addColorStop(1, 'rgba(10, 13, 18, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(sx, sy, baseR * 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Node core
        ctx.fillStyle = '#11161F';
        ctx.strokeStyle = node.color;
        ctx.lineWidth = isHovered || isZoomed ? 2.4 : 1.75;
        ctx.beginPath();
        ctx.arc(sx, sy, baseR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner dot
        ctx.fillStyle = node.color;
        ctx.beginPath();
        ctx.arc(sx, sy, baseR * 0.36, 0, Math.PI * 2);
        ctx.fill();

        // Node label
        ctx.font = `600 ${Math.round(12 * Math.max(0.88, scale))}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = '#F3F4F6';
        ctx.textAlign = 'center';
        ctx.fillText(node.label, sx, sy + baseR + 15);

        ctx.font = `500 ${Math.round(10 * Math.max(0.85, scale))}px "JetBrains Mono", monospace`;
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(node.subtitle, sx, sy + baseR + 28);

        ctx.restore();
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      container.removeEventListener('wheel', handleWheel);
      observer.disconnect();
    };
  }, []);

  const getHitNode = (clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const mx = clientX - rect.left;
    const my = clientY - rect.top;
    const s = stateRef.current;

    let closest = null;
    let minDist = 34;

    RIG_NODES.forEach((node) => {
      const rot = rotatePoint(node.pos, s.rx, s.ry);
      const { sx, sy } = projectPoint(rot, rect.width, rect.height, s.camX, s.camY, s.zoom);
      const dist = Math.hypot(mx - sx, my - sy);
      if (dist < minDist) {
        minDist = dist;
        closest = node;
      }
    });

    return closest;
  };

  const handlePointerDown = (e) => {
    const s = stateRef.current;
    s.dragging = true;
    s.dragMoved = false;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const s = stateRef.current;
    if (s.dragging) {
      const dx = e.clientX - s.lastX;
      const dy = e.clientY - s.lastY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        s.dragMoved = true;
      }
      s.ry += dx * 0.0075;
      s.rx += dy * 0.0075;
      s.vy = dx * 0.0035;
      s.vx = dy * 0.0035;
      s.lastX = e.clientX;
      s.lastY = e.clientY;
      return;
    }

    const hit = getHitNode(e.clientX, e.clientY);
    const nextId = hit ? hit.id : null;
    if (hoveredIdRef.current !== nextId) {
      hoveredIdRef.current = nextId;
      setHoveredId(nextId);
    }
  };

  const handlePointerUp = (e) => {
    const s = stateRef.current;
    const wasClick = !s.dragMoved;
    s.dragging = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (wasClick) {
      const hit = getHitNode(e.clientX, e.clientY);
      if (hit) {
        const project = PROJECTS.find((p) => p.id === hit.id);
        if (project) {
          playMechanicalClick();
          onSelectProject(project);
        }
      }
    }
  };

  return (
    <div className="precision-card relative overflow-hidden rounded-xl shadow-2xl">
      <div className="absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#EF4444]/60 to-transparent" />

      {/* Top HUD */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-[#EF4444]" />
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F3F4F6]">
            3D Subsystem Rig
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded border border-[#EF4444]/35 bg-[#EF4444]/10 px-2 py-0.5 font-mono text-[10px] font-medium text-[#F87171]">
            4 NODES · 60 FPS
          </span>
          <button
            type="button"
            onClick={handleResetView}
            className="rounded border border-white/15 bg-[#070709]/70 p-1 text-[#94A3B8] transition-colors hover:border-[#EF4444]/50 hover:text-[#F87171]"
            title="Reset 3D camera"
            aria-label="Reset 3D camera"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>

      {/* Interactive 3D Canvas */}
      <div
        ref={containerRef}
        className={`relative h-[340px] w-full select-none bg-[#0A0D12]/60 sm:h-[360px] ${hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
          }`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          stateRef.current.dragging = false;
          hoveredIdRef.current = null;
          setHoveredId(null);
        }}
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      {/* Bottom HUD */}
      <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 font-mono text-[11px] text-[#94A3B8]">
        <span>Drag to orbit · Scroll to zoom · Click to inspect</span>
        <span className="text-[#F87171]">
          {hoveredId ? RIG_NODES.find((n) => n.id === hoveredId)?.label : 'Interactive'}
        </span>
      </div>
    </div>
  );
}
