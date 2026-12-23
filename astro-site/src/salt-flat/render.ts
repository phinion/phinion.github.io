import cloudsSource from './clouds.glsl?raw';
import noiseSource from './noise.glsl?raw';
import sceneSource from './scene.glsl?raw';
import skySource from './sky.glsl?raw';
import { lightAt } from './day';

const VERTEX = `#version 300 es
out vec2 vUv;
void main() {
  vUv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(vUv * 2.0 - 1.0, 0.0, 1.0);
}`;

const NOISE = 128;
const SKY_SHARE = 0.64; // 1 - GROUND in sky.glsl

/** Cloud buffer height in pixels, march steps, and the device pixel ratio cap. */
const QUALITY = [
  { clouds: 480, steps: 48, ratio: 2 },
  { clouds: 380, steps: 40, ratio: 1.25 },
  { clouds: 280, steps: 34, ratio: 1 },
  { clouds: 190, steps: 26, ratio: 0.75 },
];

type Program = { id: WebGLProgram; at: Map<string, WebGLUniformLocation> };

export function createRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false });
  if (!context || !context.getExtension('EXT_color_buffer_float')) return null;
  const gl = context;

  function build(fragment: string): Program {
    const id = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) ?? 'Shader failed');
      gl.attachShader(id, shader);
    }
    gl.linkProgram(id);
    if (!gl.getProgramParameter(id, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(id) ?? 'Link failed');
    const at = new Map<string, WebGLUniformLocation>();
    for (let i = 0; i < gl.getProgramParameter(id, gl.ACTIVE_UNIFORMS); i++) {
      const { name } = gl.getActiveUniform(id, i)!;
      at.set(name, gl.getUniformLocation(id, name)!);
    }
    return { id, at };
  }

  // The version line has to come first, ahead of the shared file's comment.
  const shared = skySource.slice(skySource.indexOf('#version'));
  const cloudPass = build(shared + cloudsSource);
  const scenePass = build(shared + sceneSource);

  function set(program: Program, values: Record<string, number | number[]>) {
    for (const [name, value] of Object.entries(values)) {
      const at = program.at.get(name);
      if (!at) continue;
      if (typeof value === 'number') gl.uniform1f(at, value);
      else if (value.length === 2) gl.uniform2fv(at, value);
      else gl.uniform3fv(at, value);
    }
  }

  const frame = gl.createFramebuffer();
  gl.bindVertexArray(gl.createVertexArray());

  // Unit 0 always holds the noise volume.
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_3D, gl.createTexture());
  {
    const target = gl.getParameter(gl.TEXTURE_BINDING_3D) as WebGLTexture;
    gl.texStorage3D(gl.TEXTURE_3D, 8, gl.RGBA8, NOISE, NOISE, NOISE);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const pass = build(noiseSource);
    gl.useProgram(pass.id);
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.viewport(0, 0, NOISE, NOISE);
    for (let z = 0; z < NOISE; z++) {
      gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, target, 0, z);
      set(pass, { uSlice: (z + 0.5) / NOISE });
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    gl.generateMipmap(gl.TEXTURE_3D);
    gl.deleteProgram(pass.id);
  }

  // Two cloud buffers, taking turns as this frame's average and the last one's.
  gl.activeTexture(gl.TEXTURE1);
  let buffers: WebGLTexture[] = [];
  let cloudSize = [0, 0];
  let tier = matchMedia('(pointer: coarse)').matches ? 1 : 0;
  let averaged = 0;
  let frames = 0;
  let lastDay = -1;

  function resize() {
    const { clouds, ratio } = QUALITY[tier];
    const scale = Math.min(devicePixelRatio, ratio);
    const width = Math.max(1, Math.round(canvas.clientWidth * scale));
    const height = Math.max(1, Math.round(canvas.clientHeight * scale));
    const rows = Math.max(1, Math.round(Math.min(clouds, height * SKY_SHARE)));
    const size = [Math.max(1, Math.round((rows * width) / (height * SKY_SHARE))), rows];
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (size[0] === cloudSize[0] && size[1] === cloudSize[1]) return;
    cloudSize = size;
    averaged = 0;
    for (const old of buffers) gl.deleteTexture(old);
    buffers = [0, 1].map(() => {
      const texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, size[0], size[1]);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return texture;
    });
  }

  function draw(day: number, seconds: number) {
    resize();
    const aspect = canvas.width / canvas.height;
    const light = lightAt(day * 24, aspect);
    const common = {
      uZenith: light.zenith, uMid: light.mid, uHorizon: light.horizon, uGlow: light.glow,
      uAmbient: light.ambient, uLight: light.light, uSunDir: light.sun,
      uAspect: aspect,
    };

    // Start the average again after a jump; let it run long while held still.
    const moved = Math.min(Math.abs(day - lastDay), 1 - Math.abs(day - lastDay));
    lastDay = day;
    if (moved > 0.0008) averaged = 0;
    averaged = Math.min(averaged + 1, moved === 0 ? 48 : 14);

    const [previous, next] = buffers;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, next, 0);
    gl.viewport(0, 0, cloudSize[0], cloudSize[1]);
    gl.bindTexture(gl.TEXTURE_2D, previous);
    gl.useProgram(cloudPass.id);
    gl.uniform1i(cloudPass.at.get('uHistory')!, 1);
    set(cloudPass, {
      ...common, uLightDir: light.lightDir, uDay: day, uCover: light.cover,
      uFrame: frames++, uBlend: 1 / averaged, uSteps: QUALITY[tier].steps,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    buffers = [next, previous];

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.bindTexture(gl.TEXTURE_2D, next);
    gl.useProgram(scenePass.id);
    gl.uniform1i(scenePass.at.get('uClouds')!, 1);
    set(scenePass, {
      ...common, uMoonDir: light.moon, uSunDisc: light.disc, uSize: [canvas.width, canvas.height],
      uStars: light.stars, uMoon: light.moonlight, uTurn: light.turn, uSeconds: seconds,
    });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  return {
    draw,
    /** Steps the quality down. Returns false once there is nothing left to drop. */
    ease() {
      if (tier === QUALITY.length - 1) return false;
      tier++;
      return true;
    },
  };
}
