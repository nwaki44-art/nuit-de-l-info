import * as THREE from 'three';

const textureCache = new Map<string, THREE.CanvasTexture>();

function getOrCreateTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  options?: { repeatX?: number; repeatY?: number; srgb?: boolean }
): THREE.CanvasTexture {
  const existing = textureCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    draw(ctx, width, height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = options?.srgb === false ? THREE.NoColorSpace : THREE.SRGBColorSpace;
  if (options?.repeatX || options?.repeatY) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(options.repeatX || 1, options.repeatY || 1);
  }
  tex.needsUpdate = true;
  textureCache.set(key, tex);
  return tex;
}

/**
 * Procedural architectural dark-titanium floor grid texture (zero external assets).
 */
export function getArchitecturalFloorTexture(): THREE.CanvasTexture {
  return getOrCreateTexture(
    'arch-floor-grid-v1',
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = '#070712';
      ctx.fillRect(0, 0, w, h);

      // Subtle brushed stone noise bands
      for (let i = 0; i < 420; i++) {
        const x = (i * 73) % w;
        const y = (i * 137) % h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(139, 92, 246, 0.03)' : 'rgba(56, 189, 248, 0.025)';
        ctx.fillRect(x, y, 28, 2);
      }

      // Main slab grid lines
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
      ctx.lineWidth = 2;
      const step = 128;
      for (let p = 0; p <= w; p += step) {
        ctx.beginPath();
        ctx.moveTo(p, 0);
        ctx.lineTo(p, h);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(0, p);
        ctx.lineTo(w, p);
        ctx.stroke();
      }

      // Corner hairline ticks
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 2;
      for (let x = 0; x < w; x += step) {
        for (let y = 0; y < h; y += step) {
          ctx.beginPath();
          ctx.moveTo(x + 8, y + 2);
          ctx.lineTo(x + 22, y + 2);
          ctx.moveTo(x + 2, y + 8);
          ctx.lineTo(x + 2, y + 22);
          ctx.stroke();
        }
      }
    },
    { repeatX: 28, repeatY: 28 }
  );
}

/**
 * Procedural holographic planet surface map with continental lattice & data bands.
 */
export function getHologramPlanetTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('holo-planet-surface-v1', 1024, 512, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#091936');
    grad.addColorStop(0.5, '#072448');
    grad.addColorStop(1, '#150d36');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Latitude & longitude coordinate wireframe
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.5;
    for (let y = 32; y < h; y += 32) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let x = 32; x < w; x += 42) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }

    // Procedural luminous continental / data clusters
    for (let i = 0; i < 110; i++) {
      const cx = ((Math.sin(i * 12.9898) * 43758.5453) % 1) * w;
      const cy = (((Math.cos(i * 78.233) * 19341.123) % 1) * 0.72 + 0.14) * h;
      const rx = 18 + (i % 7) * 11;
      const ry = 10 + (i % 5) * 7;

      const patchGrad = ctx.createRadialGradient(Math.abs(cx), Math.abs(cy), 2, Math.abs(cx), Math.abs(cy), rx);
      patchGrad.addColorStop(0, i % 3 === 0 ? 'rgba(192, 132, 252, 0.72)' : 'rgba(56, 189, 248, 0.65)');
      patchGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = patchGrad;
      ctx.beginPath();
      ctx.ellipse(Math.abs(cx), Math.abs(cy), rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bright equatorial telemetry band
    ctx.fillStyle = 'rgba(167, 139, 250, 0.25)';
    ctx.fillRect(0, h / 2 - 4, w, 8);
  });
}

/**
 * Procedural architectural NEXORA identity frieze for the Grand Entrance & Hall.
 */
export function getNexoraMonumentTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('nexora-monument-frieze-v1', 1024, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    // Subtle glass frame
    ctx.fillStyle = 'rgba(6, 5, 18, 0.72)';
    ctx.fillRect(16, 16, w - 32, h - 32);

    ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Corner brackets
    ctx.strokeStyle = '#C084FC';
    ctx.lineWidth = 5;
    const len = 34;
    // TL
    ctx.beginPath();
    ctx.moveTo(18, 18 + len);
    ctx.lineTo(18, 18);
    ctx.lineTo(18 + len, 18);
    // TR
    ctx.moveTo(w - 18 - len, 18);
    ctx.lineTo(w - 18, 18);
    ctx.lineTo(w - 18, 18 + len);
    // BL
    ctx.moveTo(18, h - 18 - len);
    ctx.lineTo(18, h - 18);
    ctx.lineTo(18 + len, h - 18);
    // BR
    ctx.moveTo(w - 18 - len, h - 18);
    ctx.lineTo(w - 18, h - 18);
    ctx.lineTo(w - 18, h - 18 - len);
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#38BDF8';
    ctx.font = '600 22px monospace';
    ctx.fillText('ARCHIVAL SANCTUARY · YEAR 2046', w / 2, 74);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 84px sans-serif';
    ctx.fillText('N E X O R A', w / 2, 164);

    ctx.fillStyle = '#C084FC';
    ctx.font = '500 20px monospace';
    ctx.fillText('THE INFINITE MUSEUM OF HUMAN BREAKTHROUGHS', w / 2, 212);
  });
}

/**
 * Procedural holographic portal lintel banner texture for each of the 5 Worlds.
 */
export function getPortalBannerTexture(
  index: string,
  title: string,
  domain: string,
  accentHex: string
): THREE.CanvasTexture {
  return getOrCreateTexture(`portal-banner-${index}-${title}`, 768, 192, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(7, 6, 18, 0.85)';
    ctx.fillRect(8, 8, w - 16, h - 16);

    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.fillStyle = accentHex;
    ctx.font = '700 22px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`WORLD ${index}  //  ${domain.toUpperCase()}`, w / 2, 60);

    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 44px sans-serif';
    ctx.fillText(title.toUpperCase(), w / 2, 124);

    ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
    ctx.font = '500 18px monospace';
    ctx.fillText('ENTER PORTAL ARCH TO TRAVERSE CORRIDOR', w / 2, 164);
  });
}

/**
 * Procedural cryptic luminous glyph texture for World 05 (Forgotten Dimension).
 */
export function getAncientGlyphTexture(): THREE.CanvasTexture {
  return getOrCreateTexture('ancient-glyph-slab-v1', 512, 512, (ctx, w, h) => {
    ctx.fillStyle = '#090910';
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(245, 158, 11, 0.65)';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, w - 36, h - 36);

    // Concentric astronomical astrolabe circles & radial runes
    const cx = w / 2;
    const cy = h / 2;
    [70, 120, 175, 215].forEach((r, idx) => {
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(245, 158, 11, 0.78)' : 'rgba(192, 132, 252, 0.55)';
      ctx.lineWidth = idx === 2 ? 4 : 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.7)';
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 70, cy + Math.sin(a) * 70);
      ctx.lineTo(cx + Math.cos(a) * 215, cy + Math.sin(a) * 215);
      ctx.stroke();

      // Small glyph nodes
      ctx.fillStyle = i % 2 === 0 ? '#F59E0B' : '#38BDF8';
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * 148, cy + Math.sin(a) * 148, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}
