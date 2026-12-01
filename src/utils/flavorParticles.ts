export type FlavorParticleKind =
  | 'mint-leaf'
  | 'choc-shard'
  | 'berry-slice'
  | 'berry-bit'
  | 'caramel-drop'
  | 'salt-crystal'
  | 'vanilla-blossom'
  | 'vanilla-pod'
  | 'cookie-chunk'
  | 'cookie-crumb';

export type ParticleDepth = 'far' | 'mid' | 'near';

export interface FlavorParticleProfile {
  flavorId: string;
  label: string;
  kinds: [FlavorParticleKind, FlavorParticleKind];
  primaryRatio: number;
}

export interface FlavorParticle {
  id: string;
  flavorId: string;
  kind: FlavorParticleKind;
  depth: ParticleDepth;
  leftPercent: number;
  sizePx: number;
  durationSec: number;
  delaySec: number;
  swayPx: number;
  driftPx: number;
  rotStartDeg: number;
  rotEndDeg: number;
  opacity: number;
  blurPx: number;
}

export const FLAVOR_PARTICLE_PROFILES: Record<string, FlavorParticleProfile> = {
  'mint-chip': {
    flavorId: 'mint-chip',
    label: 'Mint leaves & dark chocolate shards',
    kinds: ['mint-leaf', 'choc-shard'],
    primaryRatio: 0.56,
  },
  'berry-swirl': {
    flavorId: 'berry-swirl',
    label: 'Strawberry slices & ruby berry bits',
    kinds: ['berry-slice', 'berry-bit'],
    primaryRatio: 0.5,
  },
  'salted-caramel': {
    flavorId: 'salted-caramel',
    label: 'Amber caramel drops & flaky sea salt crystals',
    kinds: ['caramel-drop', 'salt-crystal'],
    primaryRatio: 0.5,
  },
  'swedish-vanilla': {
    flavorId: 'swedish-vanilla',
    label: 'Vanilla orchid blossoms & Madagascar vanilla pods',
    kinds: ['vanilla-blossom', 'vanilla-pod'],
    primaryRatio: 0.55,
  },
  'cookies-cream': {
    flavorId: 'cookies-cream',
    label: 'Dark cocoa wafer chunks & sweet cream crumbs',
    kinds: ['cookie-chunk', 'cookie-crumb'],
    primaryRatio: 0.55,
  },
};

export const DEFAULT_PARTICLE_COUNT = 20;

export function getFlavorParticleProfile(flavorId: string): FlavorParticleProfile {
  return FLAVOR_PARTICLE_PROFILES[flavorId] ?? FLAVOR_PARTICLE_PROFILES['mint-chip'];
}

function createSeededRandom(seed: number): () => number {
  let state = (seed >>> 0) || 1;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/**
 * Deterministically generates flavor-specific drifting particles distributed
 * across stratified horizontal lanes with optical depth-of-field layering.
 *
 * - On initial paint (`batchSeed === 0`), ~half of particles start mid-flight
 *   (negative delay) so the hero feels alive immediately on arrival.
 * - On flavor transitions (`batchSeed > 0`), particles spawn cleanly from the
 *   top edge in a staggered cascade (`delaySec >= 0`) so switching flavors triggers
 *   a fresh shower of matching ingredients drifting downward.
 */
export function generateFlavorParticles(
  flavorId: string,
  batchSeed = 0,
  count = DEFAULT_PARTICLE_COUNT
): FlavorParticle[] {
  const safeCount = Math.max(1, Math.min(40, Math.floor(count)));
  const profile = getFlavorParticleProfile(flavorId);
  const rand = createSeededRandom(hashString(`${profile.flavorId}:${batchSeed}`));

  const minLeft = 3;
  const maxLeft = 96;
  const span = maxLeft - minLeft;
  const laneWidth = span / safeCount;

  // Deterministic lane shuffle so spawn order isn't left-to-right mechanical
  const laneOrder = Array.from({ length: safeCount }, (_, i) => i);
  for (let i = laneOrder.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [laneOrder[i], laneOrder[j]] = [laneOrder[j], laneOrder[i]];
  }

  const particles: FlavorParticle[] = [];

  for (let i = 0; i < safeCount; i += 1) {
    const laneIndex = laneOrder[i];
    const jitter = (0.15 + rand() * 0.7) * laneWidth;
    const leftPercent = Math.round((minLeft + laneIndex * laneWidth + jitter) * 10) / 10;

    // Assign depth tier; bias near-plane particles slightly away from the left headline zone
    const rDepth = rand();
    const inHeadlineZone = leftPercent >= 6 && leftPercent <= 40;
    let depth: ParticleDepth;
    if (rDepth < 0.34) {
      depth = 'far';
    } else if (rDepth < 0.74 || inHeadlineZone) {
      depth = 'mid';
    } else {
      depth = 'near';
    }

    const isPrimary = rand() < profile.primaryRatio;
    const kind = isPrimary ? profile.kinds[0] : profile.kinds[1];

    const sizePx =
      depth === 'far'
        ? Math.round(22 + rand() * 7)
        : depth === 'mid'
          ? Math.round(30 + rand() * 10)
          : Math.round(38 + rand() * 11);

    const durationSec =
      depth === 'far'
        ? Math.round((9.6 + rand() * 2.8) * 10) / 10
        : depth === 'mid'
          ? Math.round((7.2 + rand() * 2.4) * 10) / 10
          : Math.round((5.6 + rand() * 2.0) * 10) / 10;

    let delaySec: number;
    if (batchSeed === 0) {
      // Initial page load: pre-seed most particles mid-drift so the hero is alive immediately
      if (i % 5 !== 0) {
        delaySec = -Math.round((0.8 + rand() * (durationSec * 0.82)) * 100) / 100;
      } else {
        delaySec = Math.round((rand() * 1.8) * 100) / 100;
      }
    } else {
      // Flavor switch: immediate cascade from upper sky + continuous fresh shower from top edge
      const earlyWaveCutoff = Math.ceil(safeCount * 0.45);
      const midWaveCutoff = Math.ceil(safeCount * 0.8);
      if (i < earlyWaveCutoff) {
        // Spawn already entering the upper-to-mid viewport so the switch feels instant
        delaySec = -Math.round((0.45 + rand() * (durationSec * 0.34)) * 100) / 100;
      } else if (i < midWaveCutoff) {
        // Immediately drop from top edge in the first 1.2s
        delaySec = Math.round((rand() * 1.2) * 100) / 100;
      } else {
        // Follow-up trailing wave so the shower stays continuous
        delaySec = Math.round((1.2 + rand() * 2.4) * 100) / 100;
      }
    }

    const swaySign = rand() > 0.5 ? 1 : -1;
    const swayPx = Math.round((16 + rand() * 24) * swaySign);
    const driftPx = Math.round(rand() * 48 - 24);
    const rotStartDeg = Math.round(rand() * 360 - 180);
    const rotDelta = Math.round((105 + rand() * 175) * (rand() > 0.5 ? 1 : -1));
    const rotEndDeg = rotStartDeg + rotDelta;

    const opacity =
      depth === 'far'
        ? Math.round((inHeadlineZone ? 0.38 : 0.56 + rand() * 0.1) * 100) / 100
        : depth === 'mid'
          ? Math.round((inHeadlineZone ? 0.52 : 0.78 + rand() * 0.12) * 100) / 100
          : Math.round((0.88 + rand() * 0.1) * 100) / 100;

    const blurPx = depth === 'far' ? 1.2 : depth === 'mid' ? 0.2 : 0;

    particles.push({
      id: `${profile.flavorId}-${batchSeed}-${i}`,
      flavorId: profile.flavorId,
      kind,
      depth,
      leftPercent,
      sizePx,
      durationSec,
      delaySec,
      swayPx,
      driftPx,
      rotStartDeg,
      rotEndDeg,
      opacity,
      blurPx,
    });
  }

  return particles;
}
