/** Shape returned by the installed normalize-wheel 1.0.1 implementation. */
declare module 'normalize-wheel' {
  interface NormalizedWheel {
    spinX: number;
    spinY: number;
    pixelX: number;
    pixelY: number;
  }
  export default function normalizeWheel(event: WheelEvent): NormalizedWheel;
}
