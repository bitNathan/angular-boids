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

  const button = (name: string) =>
    (fixture.nativeElement as HTMLElement).querySelector(
      `button[aria-label="${name}"]`,
    ) as HTMLButtonElement;

  it('shows a moon in light mode and a sun in dark mode', async () => {
    const dark = button('Dark Mode');
    expect(dark.querySelector('.moon-icon')).not.toBeNull();
    expect(dark.getAttribute('aria-pressed')).toBe('false');

    dark.click();
    await fixture.whenStable();
    expect(dark.querySelector('.sun-icon')).not.toBeNull();
    expect(dark.getAttribute('aria-pressed')).toBe('true');
    expect(dark.title).toBe('Switch to light mode');
  });

  it('shows play on the landing page and home while the sim is showing', async () => {
    const sim = button('Toggle Sim');
    expect(sim.querySelector('.play-icon')).not.toBeNull();
    expect(sim.getAttribute('aria-pressed')).toBe('false');

    fixture.componentRef.setInput('showing_boids', true);
    await fixture.whenStable();
    expect(sim.querySelector('.home-icon')).not.toBeNull();
    expect(sim.getAttribute('aria-pressed')).toBe('true');
    expect(sim.title).toBe('Back to the info page');
  });
});

describe('Header OS theme preference', () => {
  // stand-in for the (prefers-color-scheme: dark) media query
  let listeners: ((e: MediaQueryListEvent) => void)[];
  const osChanges = (dark: boolean) =>
    listeners.forEach((fn) => fn({ matches: dark } as MediaQueryListEvent));

  const create = async () => {
    const fixture = TestBed.createComponent(Header);
    await fixture.whenStable();
    return fixture;
  };

  beforeEach(() => {
    listeners = [];
    vi.stubGlobal('matchMedia', (query: string) => ({
      media: query,
      addEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) => listeners.push(fn),
      removeEventListener: (_: string, fn: (e: MediaQueryListEvent) => void) =>
        (listeners = listeners.filter((l) => l !== fn)),
    }));
    TestBed.configureTestingModule({ imports: [Header] });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    document.body.classList.remove('dark-mode');
  });

  it('starts in dark mode when the page already applied the OS preference', async () => {
    document.body.classList.add('dark-mode');
    const fixture = await create();
    expect(fixture.componentInstance.dark()).toBe(true);
  });

  it('follows OS theme changes', async () => {
    const fixture = await create();

    osChanges(true);
    expect(document.body.classList).toContain('dark-mode');
    expect(fixture.componentInstance.dark()).toBe(true);

    osChanges(false);
    expect(document.body.classList).not.toContain('dark-mode');
    expect(fixture.componentInstance.dark()).toBe(false);
  });

  it('stops following the OS once the user picks a theme', async () => {
    const fixture = await create();
    fixture.componentInstance.toggle_dark();

    osChanges(false);
    expect(document.body.classList).toContain('dark-mode');
    expect(fixture.componentInstance.dark()).toBe(true);
  });

  it('stops listening when destroyed', async () => {
    const fixture = await create();
    expect(listeners).toHaveLength(1);
    fixture.destroy();
    expect(listeners).toHaveLength(0);
  });
});
