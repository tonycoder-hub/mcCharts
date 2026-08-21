/**
 * HarmonyOS ArkTS OffscreenCanvas (API 9 / DevEco 3.1) does not declare
 * getContext. That method is a web-canvas API added on OffscreenCanvas in
 * API 10+. The supported construction since API 8 is:
 *   new OffscreenCanvasRenderingContext2D(width, height, settings)
 *
 * Chart.ets must pass the platform OffscreenCanvasRenderingContext2D
 * constructor. Do not call getContext on OffscreenCanvas.
 */
export function createOffscreen2dContext(width, height, settings, ContextCtor) {
  return new ContextCtor(width, height, settings)
}
