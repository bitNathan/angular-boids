import { Texture } from 'pixi.js';

import { Boid } from './boid';

const WIDTH = 800;
const HEIGHT = 600;

function makeBoid(x: number, y: number, speed = 3, rotation = 0): Boid {
  const b = new Boid(Texture.EMPTY, speed, rotation, HEIGHT, WIDTH);
  b.sprite.x = x;
  b.sprite.y = y;
  return b;
}

function speedOf(b: Boid): number {
  return Math.hypot(b.speed_x, b.speed_y);
}

describe('Boid', () => {
  it('spawns inside the given bounds with the requested velocity', () => {
    const b = new Boid(Texture.EMPTY, 3, Math.PI / 2, HEIGHT, WIDTH);
    expect(b.sprite.x).toBeGreaterThanOrEqual(0);
    expect(b.sprite.x).toBeLessThanOrEqual(WIDTH);
    expect(b.sprite.y).toBeGreaterThanOrEqual(0);
    expect(b.sprite.y).toBeLessThanOrEqual(HEIGHT);
    expect(b.speed_x).toBeCloseTo(0);
    expect(b.speed_y).toBeCloseTo(3);
  });

  it('keeps speed within the min/max bounds', () => {
    const slow = makeBoid(100, 100, 0.1);
    slow.update(1, 0, HEIGHT, 0, WIDTH, [slow]);
    expect(speedOf(slow)).toBeCloseTo(2);

    const fast = makeBoid(100, 100, 50);
    fast.update(1, 0, HEIGHT, 0, WIDTH, [fast]);
    expect(speedOf(fast)).toBeCloseTo(8);
  });

  it('sets sprite rotation to match its heading', () => {
    const b = makeBoid(100, 100, 3, 1);
    b.update(1, 0, HEIGHT, 0, WIDTH, [b]);
    expect(b.sprite.rotation).toBeCloseTo(Math.atan2(b.speed_y, b.speed_x));
  });

  it('wraps around when leaving the bounds', () => {
    const b = makeBoid(WIDTH - 1, 100, 5, 0); // heading right
    b.update(1, 0, HEIGHT, 0, WIDTH, [b]);
    expect(b.sprite.x).toBe(0);

    const c = makeBoid(100, 1, 5, -Math.PI / 2); // heading up
    c.update(1, 0, HEIGHT, 0, WIDTH, [c]);
    expect(c.sprite.y).toBe(HEIGHT);
  });

  it('steers away from a very close neighbour (separation)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5); // remove noise
    const a = makeBoid(100, 100, 3, Math.PI / 2); // moving down
    const b = makeBoid(110, 100, 3, Math.PI / 2); // 10px to the right
    a.update(1, 0, HEIGHT, 0, WIDTH, [a, b]);
    expect(a.acceleration_x).toBeLessThan(0);
    vi.restoreAllMocks();
  });

  it('steers toward and aligns with a mid-range neighbour (cohesion/alignment)', () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5);
    const a = makeBoid(100, 100, 3, 0); // moving right
    const b = makeBoid(100, 160, 3, Math.PI / 2); // 60px below, moving down
    a.update(1, 0, HEIGHT, 0, WIDTH, [a, b]);
    expect(a.acceleration_y).toBeGreaterThan(0); // toward and aligned with b
    vi.restoreAllMocks();
  });
});
