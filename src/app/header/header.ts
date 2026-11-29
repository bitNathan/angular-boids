import { Component, input, output, signal } from '@angular/core';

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
  dark = signal(document.body.classList.contains('dark-mode'));

  toggle_show_boids() {
    this.toggle_boids.emit();
  }

  // theme colours are CSS variables keyed off this one class (see styles.css)
  toggle_dark() {
    this.dark.set(document.body.classList.toggle('dark-mode'));
  }
}
