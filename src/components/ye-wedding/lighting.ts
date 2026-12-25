export const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

// Stagger the LED rows behind the diffuser and soften them at small sizes.
export const lens = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vec2 p = (vUv - .5) * 6.;
    float r = length(p);
    vec2 cell = p / .39;
    cell.y /= .8660254;
    float blur = clamp(fwidth(cell.x) * .6, .16, .45);
    cell.x += .5 * mod(floor(cell.y + .5), 2.);
    vec2 delta = fract(cell + .5) - .5;
    delta.y *= .8660254;
    float led = 1. - smoothstep(.445 - blur, .445 + blur, length(delta));
    float edge = max(.27, fwidth(r));
    float face = 1. - smoothstep(.96 - edge, .96 + edge, r);
    float halo = .25 * exp(-.53*r*r) + .09 * exp(-.18*r*r);
    float opacity = mix(halo, .96, face) * (1. - smoothstep(1.6, 3., r));
    float detail = (led - .55) * face * .21;
    gl_FragColor = vec4(vec3(.83,.83,.87) + detail, opacity);
  }
`;

// Project the shafts into the fixed camera view. Distances are in CSS pixels
// from the top centre so the pool and the HTML links resize together.
export const atmosphere = /* glsl */ `
  varying vec2 vUv;
  uniform vec2 screenSize;
  uniform vec2 lights[20];
  uniform float poolWidth;
  uniform float rigRadius;

  float bell(float x) { return exp(-x*x); }
  float grain(vec2 p) {
    return fract(52.982 * fract(dot(p, vec2(.06711, .00584)))) - .5;
  }

  void main() {
    vec2 p = vec2(vUv.x - .5, 1. - vUv.y) * screenSize;
    float y = 1. - vUv.y;
    float x = p.x / poolWidth;
    // Scattered light forms a broad, continuous column. The narrower
    // shafts from each fixture remain visible through it near the rig.
    float fall = smoothstep(.12, .56, y);
    float columnX = p.x / rigRadius;
    float width = mix(1.06, .84, fall);
    float core = bell(columnX / width) * mix(.174, .096, fall);
    float fringe = bell(columnX / 2.05) * mix(.043, .031, fall);
    float column = (core + fringe) * smoothstep(.045, .235, y);
    float shafts = 0.;
    float bloom = 0.;
    for (int i=0; i<20; ++i) {
      vec2 d = p - lights[i];
      float t = clamp(d.y / (.65 * screenSize.y - lights[i].y), 0., 1.);
      float axis = lights[i].x * (1. - .34*t);
      float spread = .091 + .18*t;
      float beam = bell((p.x - axis) / (rigRadius * spread));
      float fade = smoothstep(0., .04, t) * (1. - smoothstep(.045, .33, t));
      shafts += beam * fade * .043;
      bloom += bell(length(d) / (rigRadius * .39)) * .033;
    }

    float tableY = (y - .65) * screenSize.y / poolWidth;
    float air = (column + shafts) * (1. - smoothstep(-.06, .045, tableY));
    float spill = .073 * bell(x/.55) * bell(tableY/.19);
    spill += .036 * bell(x/1.2) * bell(tableY/.05);
    float noise = grain(gl_FragCoord.xy);
    vec3 color = vec3(.011) + vec3(.95,.9,1.) * bloom;
    color += vec3(1.,.91,.82) * (air + spill * (1. + noise*.14));
    color += noise * (.009 + air*.045);
    gl_FragColor = vec4(color,1.);
  }
`;

// Light caught in the folds of the dark cloth fades below the table lip.
export const drape = /* glsl */ `
  varying vec2 vUv;
  uniform float aspect;
  void main() {
    float x = (vUv.x - .5) * aspect;
    float y = 1. - vUv.y;
    float u = x * 42. + .5 * sin(13. * x + y) + .22 * sin(31. * x - y);
    float folds = .78 + .15 * sin(u) + .07 * sin(2.3 * u);
    float bounce = .21 * exp(-5. * x*x) + .046 * exp(-1.8 * pow(abs(vUv.x - .5)*2., 2.));
    float fade = exp(-3.8*y) * smoothstep(0., .065, y) * (1. - smoothstep(.7, 1., y));
    gl_FragColor = vec4(vec3(.011) + vec3(1.,.9,.81) * folds * bounce * fade, 1.);
  }
`;
