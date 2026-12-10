"use client"

import { useEffect, useRef } from "react"

export function MetalForgeSweep() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvasElement = canvasRef.current
    if (!canvasElement) return
    let disposed = false
    let observer: ResizeObserver | undefined
    let program: WebGLProgram | undefined
    const nullableContext = canvasElement.getContext("webgl2", { alpha: false, antialias: false })
    if (!nullableContext) {
      canvasElement.dataset.shaderFallback = "true"
      return
    }
    const context = nullableContext as WebGL2RenderingContext
    const targetCanvas = canvasElement as HTMLCanvasElement

    const vertexSource = `#version 300 es
      in vec2 position;
      void main() { gl_Position = vec4(position, 0.0, 1.0); }
    `

    function compile(type: number, source: string) {
      const shader = context.createShader(type)
      if (!shader) throw new Error("Unable to create WebGL shader")
      context.shaderSource(shader, source)
      context.compileShader(shader)
      if (!context.getShaderParameter(shader, context.COMPILE_STATUS)) {
        const message = context.getShaderInfoLog(shader) || "Shader compilation failed"
        context.deleteShader(shader)
        throw new Error(message)
      }
      return shader
    }

    async function initialize() {
      try {
        const response = await fetch("/metalforge-sweep-shader.glsl")
        if (!response.ok) throw new Error("Sweep shader unavailable")
        const source = await response.text()
        if (disposed) return
        const fragment = `#version 300 es
          precision highp float;
          out vec4 fragmentColor;
          ${source}
          void main() { fragmentColor = shaderMain(gl_FragCoord.xy); }
        `
        const vertexShader = compile(context.VERTEX_SHADER, vertexSource)
        const fragmentShader = compile(context.FRAGMENT_SHADER, fragment)
        program = context.createProgram() || undefined
        if (!program) throw new Error("Unable to create WebGL program")
        context.attachShader(program, vertexShader)
        context.attachShader(program, fragmentShader)
        context.linkProgram(program)
        context.deleteShader(vertexShader)
        context.deleteShader(fragmentShader)
        if (!context.getProgramParameter(program, context.LINK_STATUS)) throw new Error(context.getProgramInfoLog(program) || "Shader linking failed")
        context.useProgram(program)
        const buffer = context.createBuffer()
        context.bindBuffer(context.ARRAY_BUFFER, buffer)
        context.bufferData(context.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), context.STATIC_DRAW)
        const position = context.getAttribLocation(program, "position")
        context.enableVertexAttribArray(position)
        context.vertexAttribPointer(position, 2, context.FLOAT, false, 0, 0)
        const resolution = context.getUniformLocation(program, "uResolution")
        const time = context.getUniformLocation(program, "uTime")
        const draw = () => {
          const bounds = targetCanvas.getBoundingClientRect()
          const ratio = Math.min(window.devicePixelRatio || 1, 2)
          const width = Math.max(1, Math.round(bounds.width * ratio))
          const height = Math.max(1, Math.round(bounds.height * ratio))
          if (targetCanvas.width !== width || targetCanvas.height !== height) {
            targetCanvas.width = width
            targetCanvas.height = height
          }
          context.viewport(0, 0, width, height)
          context.uniform2f(resolution, width, height)
          context.uniform1f(time, 0)
          context.drawArrays(context.TRIANGLES, 0, 6)
        }
        observer = new ResizeObserver(draw)
        observer.observe(targetCanvas)
        draw()
      } catch {
        targetCanvas.dataset.shaderFallback = "true"
      }
    }

    void initialize()
    return () => {
      disposed = true
      observer?.disconnect()
      if (program) context.deleteProgram(program)
      context.getExtension("WEBGL_lose_context")?.loseContext()
    }
  }, [])

  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-0 h-full w-full" />
}
