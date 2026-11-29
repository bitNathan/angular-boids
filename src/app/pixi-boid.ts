import { Injectable, NgZone, inject } from '@angular/core';
import { Application, Assets, Ticker } from 'pixi.js';

@Injectable({
  providedIn: 'root',
})
export class PixiBoid {
  // singleton
  private app: Application | null = null;
  // pending or finished init; shared so a destroy can wait for init to finish
  private ready: Promise<Application> | null = null;
  readonly boid_img = Assets.load('boid-1.png');

  private ngZone = inject(NgZone);

  getApp(canvas: HTMLCanvasElement): Promise<Application> {
    // create and init app outside angular, once
    this.ready ??= this.ngZone.runOutsideAngular(async () => {
      const app = new Application();

      // TODO reset bg color when header button is pressed
      let bg_color = '#fff9ee';
      if (document.body.classList.contains('dark-mode')) bg_color = '#92a7c5';

      await app.init({
        canvas,
        resizeTo: canvas.parentElement ?? window,
        backgroundColor: bg_color,
      });
      this.app = app;
      return app;
    });
    return this.ready;
  }

  // wrappers to add and remove tickers from app
  addTicker(fn: (ticker: Ticker) => void, priority = 0) {
    this.app?.ticker.add(fn, undefined, priority);
  }

  removeTicker(fn: (ticker: Ticker) => void) {
    this.app?.ticker.remove(fn);
  }

  // waits for any in-progress init, so a half-initialised app is never destroyed
  async destroyApp() {
    const ready = this.ready;
    this.ready = null;
    if (!ready) return;
    const app = await ready;
    if (this.app === app) this.app = null;
    app.destroy(true);
  }
}
