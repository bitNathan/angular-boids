import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Header } from './header';

describe('Header', () => {
  let component: Header;
  let fixture: ComponentFixture<Header>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Header],
    }).compileComponents();

    fixture = TestBed.createComponent(Header);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach(() => {
    document.body.classList.remove('dark-mode');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('toggles dark-mode on the body only', () => {
    component.toggle_dark();
    expect(document.body.classList).toContain('dark-mode');
    expect(document.querySelectorAll('.dark-mode')).toHaveLength(1);

    component.toggle_dark();
    expect(document.body.classList).not.toContain('dark-mode');
  });

  it('emits toggle_boids when the sim is toggled', () => {
    const emitted = vi.fn();
    component.toggle_boids.subscribe(emitted);
    component.toggle_show_boids();
    expect(emitted).toHaveBeenCalledTimes(1);
  });
});
