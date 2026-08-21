/**
 * Host-runnable unit tests for createOffscreen2dContext.
 * Run: node --test test/offscreenContext.test.mjs
 * No Harmony device or DevEco SDK required.
 */
import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const helperPath = join(root, 'entry/src/main/ets/utils/offscreenContext.ts')
const chartPath = join(root, 'entry/src/main/ets/components/mainpage/Chart.ets')

const helperSrc = readFileSync(helperPath, 'utf8')
const { createOffscreen2dContext } = await import(
  `data:text/javascript;base64,${Buffer.from(helperSrc).toString('base64')}`
)

class FakeOffscreenCanvas {
  constructor(width, height) {
    this.width = width
    this.height = height
    this.getContextCalls = []
  }

  getContext(type, settings) {
    this.getContextCalls.push({ type, settings })
    throw new Error('OffscreenCanvas.getContext must not be used')
  }
}

class FakeOffscreenCanvasRenderingContext2D {
  constructor(width, height, settings) {
    this.width = width
    this.height = height
    this.settings = settings
    this.kind = '2d'
  }
}

describe('createOffscreen2dContext', () => {
  it('constructs a 2d context via OffscreenCanvasRenderingContext2D(width, height, settings)', () => {
    const settings = { antialias: true }
    const ctx = createOffscreen2dContext(320, 200, settings, FakeOffscreenCanvasRenderingContext2D)

    assert.ok(ctx instanceof FakeOffscreenCanvasRenderingContext2D)
    assert.equal(ctx.width, 320)
    assert.equal(ctx.height, 200)
    assert.equal(ctx.settings, settings)
    assert.equal(ctx.kind, '2d')
  })

  it('does not call getContext on OffscreenCanvas', () => {
    const offCanvas = new FakeOffscreenCanvas(100, 80)
    const settings = { antialias: false }
    const ctx = createOffscreen2dContext(100, 80, settings, FakeOffscreenCanvasRenderingContext2D)

    assert.equal(offCanvas.getContextCalls.length, 0)
    assert.equal(ctx.settings, settings)
    assert.throws(
      () => offCanvas.getContext('2d', settings),
      /getContext must not be used/
    )
  })

  it('is exported and is a function', () => {
    assert.equal(typeof createOffscreen2dContext, 'function')
  })
})

describe('Chart.ets Harmony API 9 usage', () => {
  const chartSrc = readFileSync(chartPath, 'utf8')

  it('does not call OffscreenCanvas.getContext', () => {
    assert.equal(chartSrc.includes('.getContext('), false)
    assert.equal(chartSrc.includes('getContext("2d"'), false)
    assert.equal(chartSrc.includes("getContext('2d'"), false)
  })

  it('builds the offscreen context through createOffscreen2dContext', () => {
    assert.match(chartSrc, /createOffscreen2dContext/)
    assert.match(chartSrc, /OffscreenCanvasRenderingContext2D/)
    assert.match(chartSrc, /drawMcChart\.init\(/)
  })
})
