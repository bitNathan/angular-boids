import { Component, DestroyRef, inject, input, output, signal } from '@angular/core';

@Component({
  selector: 'app-header',
  imports: [],
  templateUrl: './header.html',
  standalone: true,
  styleUrl: './header.css',
})
export class Header {
  // whether the sim is showing, so the button can show where it goes next
  showing_boids = input(false);
  toggle_boids = output<void>();
  // index.html sets the starting theme from the OS preference
  dark = signal(document.body.classList.contains('dark-mode'));
  // once the user picks a theme, stop following the OS
  private picked_theme = false;

  constructor() {
    // follow OS theme changes (jsdom has no matchMedia, hence the ?.)
    const query = window.matchMedia?.('(prefers-color-scheme: dark)');
    const follow = (e: MediaQueryListEvent) => {
      if (!this.picked_theme) this.set_dark(e.matches);
    };
    query?.addEventListener('change', follow);
    inject(DestroyRef).onDestroy(() => query?.removeEventListener('change', follow));
  }

  toggle_show_boids() {
    this.toggle_boids.emit();
  }

  toggle_dark() {
    this.picked_theme = true;
    this.set_dark(!this.dark());
  }

  // theme colours are CSS variables keyed off this one class (see styles.css)
  private set_dark(dark: boolean) {
    document.body.classList.toggle('dark-mode', dark);
    this.dark.set(dark);
  }
}
