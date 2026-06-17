import { useEffect, useRef } from 'react'

const vs = `attribute vec2 a_position;
varying vec2 v_texCoord;
void main() {
  v_texCoord = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`

const fs = `precision highp float;
uniform float u_time;
uniform vec2 u_resolution;

void main() {
    vec2 uv = gl_FragCoord.xy / u_resolution.xy;
    float flicker = 0.95 + 0.05 * sin(u_time * 100.0);
    float scanline = sin(uv.y * u_resolution.y * 1.5) * 0.04;
    float vignette = 16.0 * uv.x * uv.y * (1.0 - uv.x) * (1.0 - uv.y);
    vignette = pow(vignette, 0.15);
    vec3 color = vec3(0.02, 0.05, 0.02);
    color += vec3(0.0, 0.1, 0.0) * scanline;
    gl_FragColor = vec4(color * flicker * vignette, 0.4);
}`

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)
  if (!s) throw new Error('Failed to create shader')
  gl.shaderSource(s, src)
  gl.compileShader(s)
  return s
}

export default function CRTOverlay({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    function syncSize(c: HTMLCanvasElement) {
      const w = c.clientWidth || 1280
      const h = c.clientHeight || 720
      if (c.width !== w || c.height !== h) {
        c.width = w
        c.height = h
      }
    }

    if (typeof ResizeObserver !== 'undefined') {
      new ResizeObserver(() => syncSize(canvas)).observe(canvas)
    }
    syncSize(canvas)

    const ctx = canvas.getContext('webgl2')
    const gl = (ctx || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')) as WebGLRenderingContext | null
    if (!gl) return

    const prog = gl.createProgram()
    if (!prog) throw new Error('Failed to create program')
    gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER, vs))
    gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, fs))
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    if (!buf) throw new Error('Failed to create buffer')
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)

    const pos = gl.getAttribLocation(prog, 'a_position')
    gl.enableVertexAttribArray(pos)
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uRes = gl.getUniformLocation(prog, 'u_resolution')
    const uMouse = gl.getUniformLocation(prog, 'u_mouse')

    let mouse = { x: canvas.width / 2, y: canvas.height / 2 }
    const onMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width && rect.height) {
        const nx = (event.clientX - rect.left) / rect.width
        const ny = 1.0 - (event.clientY - rect.top) / rect.height
        mouse.x = nx * canvas.width
        mouse.y = ny * canvas.height
      }
    }
    window.addEventListener('mousemove', onMouseMove)

    const glNn = gl
    const cvsNn = canvas
    let animId: number
    function render(t: number) {
      if (typeof ResizeObserver === 'undefined') syncSize(cvsNn)
      glNn.viewport(0, 0, cvsNn.width, cvsNn.height)
      if (uTime) glNn.uniform1f(uTime, t * 0.001)
      if (uRes) glNn.uniform2f(uRes, cvsNn.width, cvsNn.height)
      if (uMouse) glNn.uniform2f(uMouse, mouse.x, mouse.y)
      glNn.drawArrays(glNn.TRIANGLE_STRIP, 0, 4)
      animId = requestAnimationFrame(render)
    }
    animId = requestAnimationFrame(render)

    return () => {
      cancelAnimationFrame(animId)
      window.removeEventListener('mousemove', onMouseMove)
    }
  }, [])

  return (
    <div className={`fixed inset-0 w-full h-full pointer-events-none ${className}`}>
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  )
}
