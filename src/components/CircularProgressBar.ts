export type LineCap = 'round' | 'butt' | 'square';

const OBSERVED_ATTRIBUTES = ['value', 'max', 'stroke-width', 'color', 'track-color', 'linecap'] as const;
type ObservedAttribute = (typeof OBSERVED_ATTRIBUTES)[number];

const SIZE = 100;

export class CircularProgressBar extends HTMLElement {
  static get observedAttributes(): readonly ObservedAttribute[] {
    return OBSERVED_ATTRIBUTES;
  }

  private readonly _track: SVGCircleElement;
  private readonly _progress: SVGCircleElement;

  constructor() {
    super();
    const shadow = this.attachShadow({ mode: 'open' });

    shadow.innerHTML = `
      <style>
        :host {
          display: inline-grid;
          place-items: center;
          width: 120px;
          aspect-ratio: 1 / 1;
          box-sizing: border-box;
        }

        svg {
          grid-area: 1 / 1;
          width: 100%;
          height: 100%;
          transform: rotate(-90deg);
          fill: none;
        }

        .content {
          grid-area: 1 / 1;
          display: grid;
          place-items: center;
          text-align: center;
        }
      </style>

      <svg viewBox="0 0 ${SIZE} ${SIZE}" aria-hidden="true">
        <circle class="track"></circle>
        <circle class="progress"></circle>
      </svg>

      <div class="content">
        <slot></slot>
      </div>
    `;

    this._track = shadow.querySelector('.track')!;
    this._progress = shadow.querySelector('.progress')!;
  }

  connectedCallback(): void {
    this._render();
  }

  attributeChangedCallback(_name: ObservedAttribute, oldValue: string | null, newValue: string | null): void {
    if (oldValue !== newValue) this._render();
  }

  get value(): number {
    const n = Number(this.getAttribute('value'));
    return Number.isFinite(n) ? n : 0;
  }
  set value(v: number) {
    this.setAttribute('value', String(v));
  }

  get max(): number {
    const n = Number(this.getAttribute('max'));
    return Number.isFinite(n) && n > 0 ? n : 100;
  }
  set max(v: number) {
    this.setAttribute('max', String(v));
  }

  private _render(): void {
    const stroke = Math.max(0, Number(this.getAttribute('stroke-width')) || 8);
    const color = this.getAttribute('color') ?? 'currentColor';
    const trackColor = this.getAttribute('track-color') ?? '#e5e7eb';
    const linecap = (this.getAttribute('linecap') as LineCap) || 'round';

    const center = SIZE / 2;
    const radius = Math.max(0, center - stroke / 2);
    const circumference = 2 * Math.PI * radius;
    const ratio = Math.min(Math.max(this.value / this.max, 0), 1);

    for (const circle of [this._track, this._progress]) {
      circle.setAttribute('cx', String(center));
      circle.setAttribute('cy', String(center));
      circle.setAttribute('r', String(radius));
      circle.setAttribute('stroke-width', String(stroke));
    }

    this._track.setAttribute('stroke', trackColor);
    this._progress.setAttribute('stroke', color);
    this._progress.setAttribute('stroke-linecap', linecap);
    this._progress.setAttribute('stroke-dasharray', String(circumference));
    this._progress.setAttribute('stroke-dashoffset', String(circumference * (1 - ratio)));
  }
}

if (!customElements.get('circular-progress-bar')) {
  customElements.define('circular-progress-bar', CircularProgressBar);
}

declare global {
  interface HTMLElementTagNameMap {
    'circular-progress-bar': CircularProgressBar;
  }
}
