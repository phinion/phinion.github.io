// Shared by the cloud and scene passes: the view, and the clear sky behind
// everything. Prepended to both, so it carries the version line.
#version 300 es
precision highp float;
precision highp sampler3D;

uniform vec3 uZenith, uMid, uHorizon, uGlow, uAmbient;
uniform vec3 uSunDir;
uniform float uAspect;
uniform float uGround;   // share of the screen below the horizon

const float PI = 3.14159265;
// Most sky the cloud buffer can hold above the horizon, as a share of the
// screen, and image-plane height of the screen.
const float SKY = 0.7;
const float LENS = 1.2;

// Horizontal gaze with the horizon shifted down, so the reflection is an exact
// mirror about one straight line.
vec3 viewDir(float x, float y) {
  return normalize(vec3((x - 0.5) * uAspect * LENS, y * LENS, 1.0));
}

vec3 clearSky(vec3 d) {
  float e = max(d.y, 0.0);
  vec3 c = mix(uHorizon, uMid, 1.0 - exp(-e * 8.5));
  c = mix(c, uZenith, 1.0 - exp(-e * e * 6.5));
  // Light pooled around the sun, spread wide along the horizon.
  float toSun = max(dot(d, uSunDir), 0.0);
  float across = max(dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz + 1e-5)), 0.0);
  float low = smoothstep(0.75, 0.0, max(uSunDir.y, 0.0));
  c += uGlow * (pow(toSun, 90.0) * 0.45 + pow(toSun, 9.0) * 0.26);
  c += uGlow * pow(across, 5.0) * exp(-e * 7.0) * 0.32 * low;
  return c;
}
