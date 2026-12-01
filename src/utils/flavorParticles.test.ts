import test from 'node:test';
import assert from 'node:assert/strict';
import { FLAVORS } from '../data/flavors';
import {
  DEFAULT_PARTICLE_COUNT,
  FLAVOR_PARTICLE_PROFILES,
  generateFlavorParticles,
  getFlavorParticleProfile,
} from './flavorParticles';

test('every catalog flavor has a dedicated particle profile with two distinct ingredient kinds', () => {
  for (const flavor of FLAVORS) {
    const profile = FLAVOR_PARTICLE_PROFILES[flavor.id];
    assert.ok(profile, `Missing particle profile for flavor ${flavor.id}`);
    assert.equal(profile.flavorId, flavor.id);
    assert.equal(profile.kinds.length, 2);
    assert.notEqual(profile.kinds[0], profile.kinds[1]);
  }
});

test('generateFlavorParticles produces flavor-matched particles spread across the hero width', () => {
  const mintParticles = generateFlavorParticles('mint-chip', 0, DEFAULT_PARTICLE_COUNT);
  assert.equal(mintParticles.length, DEFAULT_PARTICLE_COUNT);

  const mintKinds = new Set(mintParticles.map((p) => p.kind));
  assert.ok(mintKinds.has('mint-leaf'));
  assert.ok(mintKinds.has('choc-shard'));
  assert.equal(mintKinds.size, 2);

  // Check horizontal coverage across left, center, and right thirds
  assert.ok(mintParticles.some((p) => p.leftPercent < 30));
  assert.ok(mintParticles.some((p) => p.leftPercent >= 35 && p.leftPercent <= 65));
  assert.ok(mintParticles.some((p) => p.leftPercent > 70));

  for (const p of mintParticles) {
    assert.ok(p.leftPercent >= 3 && p.leftPercent <= 97);
    assert.ok(p.sizePx >= 20 && p.sizePx <= 52);
    assert.ok(p.durationSec >= 5 && p.durationSec <= 14);
    assert.ok(p.opacity > 0.3 && p.opacity <= 1);
  }
});

test('initial load pre-seeds mid-screen particles while flavor changes combine instant upper-sky wave and top-edge shower', () => {
  const initialBerry = generateFlavorParticles('berry-swirl', 0, 18);
  const midAirOnLoad = initialBerry.filter((p) => p.delaySec < 0);
  assert.ok(midAirOnLoad.length >= 10, 'Initial load should have particles already drifting mid-screen');

  const transitionedBerry = generateFlavorParticles('berry-swirl', 1, 18);
  const immediateWave = transitionedBerry.filter((p) => p.delaySec < 0);
  const topEdgeShower = transitionedBerry.filter((p) => p.delaySec >= 0);
  assert.ok(immediateWave.length >= 6, 'Flavor switch should immediately reveal upper-sky particles');
  assert.ok(topEdgeShower.length >= 8, 'Flavor switch should continuously spawn fresh particles from top edge');

  const secondTransition = generateFlavorParticles('berry-swirl', 2, 18);
  assert.notEqual(transitionedBerry[0].leftPercent, secondTransition[0].leftPercent);
});

test('unknown flavor IDs fall back cleanly to the default mint-chip profile', () => {
  const fallback = getFlavorParticleProfile('non-existent-flavor');
  assert.equal(fallback.flavorId, 'mint-chip');
  const particles = generateFlavorParticles('non-existent-flavor', 1, 8);
  assert.equal(particles.length, 8);
  assert.ok(particles.every((p) => p.kind === 'mint-leaf' || p.kind === 'choc-shard'));
});
