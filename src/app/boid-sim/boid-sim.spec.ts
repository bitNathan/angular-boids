import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Texture } from 'pixi.js';

import { BoidSim } from './boid-sim';
import { PixiBoid } from '../pixi-boid';

// jsdom has no canvas/WebGL, so stand in for the Pixi service.
class FakePixiBoid {
  stage = { addChild: vi.fn() };
  app = { screen: { width: 800, height: 600 }, stage: this.stage };
  boid_img = Promise.resolve(Texture.EMPTY);
  getApp = vi.fn(async () => this.app);
  addTicker = vi.fn();
  destroyApp = vi.fn();
}

describe('BoidSim', () => {
  let component: BoidSim;
  let fixture: ComponentFixture<BoidSim>;
  let pixi: FakePixiBoid;

  beforeEach(async () => {
    pixi = new FakePixiBoid();
    await TestBed.configureTestingModule({
      imports: [BoidSim],
      providers: [{ provide: PixiBoid, useValue: pixi }],
    }).compileComponents();

    fixture = TestBed.createComponent(BoidSim);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('creates boids and registers a ticker once the view is ready', async () => {
    // instanceof Application check would reject the fake, so call the logic with a real-ish app
    const { Application } = await import('pixi.js');
    Object.setPrototypeOf(pixi.app, Application.prototype);

    await component.ngAfterViewInit();

    expect(pixi.getApp).toHaveBeenCalledWith(expect.any(HTMLCanvasElement));
    expect(pixi.stage.addChild).toHaveBeenCalledTimes(100);
    expect(pixi.addTicker).toHaveBeenCalledTimes(1);
  });

  it('stops setting up if destroyed while pixi is still starting', async () => {
    const { Application } = await import('pixi.js');
    Object.setPrototypeOf(pixi.app, Application.prototype);

    const init = component.ngAfterViewInit();
    component.ngOnDestroy();
    await init;

    expect(pixi.destroyApp).toHaveBeenCalled();
    expect(pixi.stage.addChild).not.toHaveBeenCalled();
    expect(pixi.addTicker).not.toHaveBeenCalled();
  });
});
