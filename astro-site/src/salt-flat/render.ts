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
const SKY_SHARE = 0.7; // SKY in sky.glsl
const WIND_SECONDS = 90; // for the clouds to blow through one tile of noise

/** Where a drop landed on the ground in metres, its age in seconds, and its size. */
export type Ripple = [x: number, z: number, age: number, size: number];
export const RIPPLES = 12;

export type View = {
  /** Share of the screen below the horizon, from 0.3 to 0.65. */
  ground?: number;
  /** Metres moved forward over the flat. */
  travel?: number;
  ripples?: Ripple[];
};

/** Cloud buffer height in pixels, march steps, and the device pixel ratio cap. */
const QUALITY = [
  { clouds: 480, steps: 48, ratio: 2 },
  { clouds: 380, steps: 40, ratio: 1.25 },
  { clouds: 280, steps: 34, ratio: 1 },
  { clouds: 190, steps: 26, ratio: 0.75 },
];

type Program = { id: WebGLProgram; at: Map<string, WebGLUniformLocation> };

/** `startTier` picks where in QUALITY to begin; it only ever steps down. */
export function createRenderer(canvas: HTMLCanvasElement, startTier = 0) {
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
  let tier = Math.min(startTier + Number(matchMedia('(pointer: coarse)').matches), QUALITY.length - 1);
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

  const drops = new Float32Array(RIPPLES * 4);

  function draw(day: number, seconds: number, { ground = 0.36, travel = 0, ripples = [] }: View = {}) {
    resize();
    const aspect = canvas.width / canvas.height;
    const light = lightAt(day * 24, aspect);
    const common = {
      uZenith: light.zenith, uMid: light.mid, uHorizon: light.horizon, uGlow: light.glow,
      uAmbient: light.ambient, uLight: light.light, uSunDir: light.sun,
      uAspect: aspect, uGround: ground,
    };

    // Start the average again after a jump. Kept short, as the clouds are moving.
    const moved = Math.min(Math.abs(day - lastDay), 1 - Math.abs(day - lastDay));
    lastDay = day;
    if (moved > 0.02) averaged = 0;
    averaged = Math.min(averaged + 1, 10);

    const [previous, next] = buffers;
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, next, 0);
    gl.viewport(0, 0, cloudSize[0], cloudSize[1]);
    gl.bindTexture(gl.TEXTURE_2D, previous);
    gl.useProgram(cloudPass.id);
    gl.uniform1i(cloudPass.at.get('uHistory')!, 1);
    set(cloudPass, {
      ...common, uLightDir: light.lightDir, uWind: (seconds / WIND_SECONDS) % 1, uCover: light.cover,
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
      uStars: light.stars, uMoon: light.moonlight, uTurn: light.turn, uSeconds: seconds, uTravel: travel,
    });
    drops.fill(0);
    ripples.slice(-RIPPLES).forEach((ripple, i) => drops.set(ripple, i * 4));
    gl.uniform4fv(scenePass.at.get('uRipples[0]')!, drops);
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
