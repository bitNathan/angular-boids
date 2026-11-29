import { Component, ElementRef, AfterViewInit, ViewChild, OnDestroy, inject } from '@angular/core';
import { PixiBoid } from '../pixi-boid';
import { Boid } from '../boid';
import { Application, Ticker } from 'pixi.js';

const two_pi = Math.PI * 2;

@Component({
  selector: 'app-boid-sim',
  standalone: true,
  imports: [],
  templateUrl: './boid-sim.html',
  styleUrl: './boid-sim.css',
})
export class BoidSim implements AfterViewInit, OnDestroy {
  // only contains canvas element and manages boid service
  private app: Application | null = null;
  private destroyed = false;
  @ViewChild('pixiCanvas', { static: true }) canvasRef!: ElementRef<HTMLCanvasElement>;
  private pixi = inject(PixiBoid);

  // get pixi-boid service on load
  async ngAfterViewInit() {
    const canvas = this.canvasRef.nativeElement;
    this.app = await this.pixi.getApp(canvas);
    if (this.destroyed) return; // toggled off while pixi was starting
    if (!(this.app instanceof Application)) throw new Error('app is null');
    const app = this.app; // create a local copy so typescript knows is not null...

    const texture = await this.pixi.boid_img;
    if (this.destroyed) return;
    const buffer = Math.max(this.app?.screen.width, this.app?.screen.height) / 10;

    // create boids
    // TODO adjust length / num_boids
    // TODO streamline Boid constructor
    const boids = Array.from({ length: 100 }, () => {
      // TODO generate random vals efficiently
      const b = new Boid(
        texture,
        Math.random() + 1,
        Math.random() * two_pi,
        app.screen.height,
        app.screen.width,
      );
      app.stage.addChild(b.sprite);
      return b;
    });

    // add boid updates to ticker
    const update_all = (ticker: Ticker) => {
      boids.forEach((b) =>
        b.update(
          ticker.deltaTime,
          -buffer,
          app.screen.height + buffer,
          -buffer,
          app.screen.width + buffer,
          boids,
        ),
      );
    };

    this.pixi.addTicker(update_all);
  }

  ngOnDestroy() {
    this.destroyed = true;
    void this.pixi.destroyApp();
  }
}
