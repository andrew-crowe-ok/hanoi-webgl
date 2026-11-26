export const SHADOW_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;

uniform mat4 uLightViewProj;
uniform mat4 uModel;

void main() {
  gl_Position = uLightViewProj * uModel * vec4(aPos, 1.0);
}
`;

export const SHADOW_FS = `#version 300 es
precision mediump float;

void main() {
  // Depth buffer only
}
`;

export const CRAFT_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 2) in vec2 aUv;

uniform mat4 uViewProj;
uniform mat4 uModel;
uniform mat3 uNormalMat;
uniform mat4 uLightViewProj;

out vec3 vWorldPos;
out vec3 vLocalPos;
out vec3 vNormal;
out vec2 vUv;
out vec4 vLightSpacePos;

void main() {
  vec4 worldPos = uModel * vec4(aPos, 1.0);
  vWorldPos = worldPos.xyz;
  vLocalPos = aPos;
  vNormal = normalize(uNormalMat * aNormal);
  vUv = aUv;
  vLightSpacePos = uLightViewProj * worldPos;
  gl_Position = uViewProj * worldPos;
}
`;

export const CRAFT_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;
in vec3 vLocalPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vLightSpacePos;

uniform vec3 uCameraPos;
uniform vec3 uBaseColor;
uniform float uRoughness;
uniform float uMetallic;
uniform int uMaterialType; // 0=tabletop, 1=walnut, 2=brass, 3=disk, 4=error404
uniform vec3 uHighlightColor;
uniform float uHighlightStrength;
uniform float uThemeMix; // 0.0=Sunlit Studio, 1.0=Evening Atelier
uniform float uTime;
uniform float uAlpha;
uniform sampler2D uShadowMap;
uniform vec4 uRipples[4]; // x, z, startTime, parityType (0=even/gold, 1=odd/terracotta, 2=manual/sage)

out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    v += amp * noise2D(p);
    p *= 2.03;
    amp *= 0.5;
  }
  return v;
}

float computeShadow(vec4 lightSpacePos, vec3 N, vec3 L) {
  vec3 proj = lightSpacePos.xyz / lightSpacePos.w;
  proj = proj * 0.5 + 0.5;
  if (proj.z > 1.0 || proj.x < 0.0 || proj.x > 1.0 || proj.y < 0.0 || proj.y > 1.0) {
    return 1.0;
  }
  float NdotL = max(dot(N, L), 0.0);
  float bias = max(0.0022 * (1.0 - NdotL), 0.00075);
  vec2 texelSize = 1.0 / vec2(textureSize(uShadowMap, 0));
  float shadow = 0.0;
  for (int x = -1; x <= 1; x++) {
    for (int y = -1; y <= 1; y++) {
      float depth = texture(uShadowMap, proj.xy + vec2(float(x), float(y)) * texelSize).r;
      shadow += (proj.z - bias > depth) ? 0.0 : 1.0;
    }
  }
  return shadow / 9.0;
}

float distributionGGX(vec3 N, vec3 H, float roughness) {
  float a = roughness * roughness;
  float a2 = a * a;
  float NdotH = max(dot(N, H), 0.0);
  float denom = NdotH * NdotH * (a2 - 1.0) + 1.0;
  return a2 / max(3.14159265 * denom * denom, 0.0001);
}

float geometrySchlickGGX(float NdotV, float roughness) {
  float r = roughness + 1.0;
  float k = (r * r) / 8.0;
  return NdotV / max(NdotV * (1.0 - k) + k, 0.0001);
}

float geometrySmith(vec3 N, vec3 V, vec3 L, float roughness) {
  return geometrySchlickGGX(max(dot(N, V), 0.0), roughness) *
         geometrySchlickGGX(max(dot(N, L), 0.0), roughness);
}

vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

vec3 acesToneMap(vec3 x) {
  const float a = 2.51;
  const float b = 0.03;
  const float c = 2.43;
  const float d = 0.59;
  const float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(uCameraPos - vWorldPos);

  vec3 albedo = uBaseColor;
  float rough = uRoughness;
  float metal = uMetallic;
  vec3 emissive = vec3(0.0);

  if (uMaterialType == 0) {
    // Tabletop travertine / linen infinity surface + concentric ripple glow
    float g1 = fbm(vWorldPos.xz * 0.9);
    float g2 = fbm(vWorldPos.xz * 4.5 + 3.1);
    vec3 warmTone = mix(vec3(0.91, 0.87, 0.80), vec3(0.84, 0.79, 0.71), g1 * 0.65 + g2 * 0.35);
    vec3 nightTone = mix(vec3(0.11, 0.10, 0.095), vec3(0.08, 0.072, 0.068), g1 * 0.65 + g2 * 0.35);
    albedo = mix(warmTone, nightTone, uThemeMix);

    // Subtle brass drafting circles centered at tabletop origin
    float rad = length(vWorldPos.xz - vec2(0.0, 0.2));
    float ring1 = smoothstep(0.018, 0.0, abs(rad - 5.2));
    float ring2 = smoothstep(0.014, 0.0, abs(rad - 7.8));
    vec3 draftColor = mix(vec3(0.72, 0.61, 0.43), vec3(0.45, 0.36, 0.22), uThemeMix);
    albedo = mix(albedo, draftColor, 0.18 * (ring1 + ring2));

    // Tabletop concentric ripples triggered by disk landings
    for (int i = 0; i < 4; i++) {
      vec4 rip = uRipples[i];
      float age = uTime - rip.z;
      if (rip.z > 0.0 && age >= 0.0 && age < 2.2) {
        float dist = length(vWorldPos.xz - rip.xy);
        float radius = age * 3.1 + 0.35;
        float wave = exp(-pow((dist - radius) * 2.8, 2.0));
        float wave2 = exp(-pow((dist - radius * 0.65) * 3.6, 2.0)) * 0.45;
        float fade = (1.0 - smoothstep(0.0, 2.2, age)) * exp(-dist * 0.28);
        vec3 ripCol = rip.w < 0.5
          ? vec3(0.92, 0.68, 0.24) // evenOp warm gold
          : (rip.w < 1.5
              ? vec3(0.85, 0.36, 0.21) // oddOp terracotta
              : vec3(0.32, 0.66, 0.50)); // manual sage
        emissive += ripCol * (wave + wave2) * fade * mix(0.38, 0.65, uThemeMix);
      }
    }
    rough = 0.88;
    metal = 0.0;
  } else if (uMaterialType == 1) {
    // Rich walnut hardwood board with procedural concentric grain
    vec2 p = vLocalPos.xz * vec2(0.45, 1.8) + vec2(vLocalPos.y * 0.7, 0.0);
    float warp = fbm(p * 1.4) * 2.2;
    float rings = 0.5 + 0.5 * sin((p.y * 6.5 + warp * 3.0) * 3.14159);
    float finePores = noise2D(vLocalPos.xz * 26.0);
    vec3 woodLight = vec3(0.36, 0.21, 0.11);
    vec3 woodDark = vec3(0.18, 0.095, 0.048);
    albedo = mix(woodDark, woodLight, rings * 0.75 + finePores * 0.15);
    rough = mix(0.42, 0.56, rings);
    metal = 0.0;
  } else if (uMaterialType == 2) {
    // Brushed brass peg and sentinel ring
    float brush = noise2D(vec2(vUv.x * 90.0, vLocalPos.y * 6.0));
    albedo = mix(uBaseColor * 0.90, uBaseColor * 1.08, brush);
    rough = clamp(uRoughness + (brush - 0.5) * 0.09, 0.14, 0.42);
    metal = 0.92;
  } else if (uMaterialType == 3) {
    // Turned matte ceramic / kiln-speckled wooden craft disk
    float rad = length(vLocalPos.xz);
    float lathe = 0.5 + 0.5 * sin(rad * 42.0 + vLocalPos.y * 28.0);
    float speckle = hash21(floor(vLocalPos.xz * 48.0 + vLocalPos.y * 30.0));
    float micro = mix(0.95, 1.04, lathe * 0.55 + speckle * 0.45);
    albedo = uBaseColor * micro;
    rough = clamp(uRoughness + (speckle - 0.5) * 0.06, 0.25, 0.75);
    metal = 0.03;
  } else if (uMaterialType == 4) {
    // 404 Terracotta Guard Monolith with crisp diagonal embossed craft stripe
    float stripe = smoothstep(0.45, 0.55, fract((vLocalPos.x + vLocalPos.y + vLocalPos.z) * 2.4));
    albedo = mix(uBaseColor, uBaseColor * 0.62, stripe * 0.45);
    rough = 0.52;
    metal = 0.05;
    emissive = vec3(0.75, 0.22, 0.12) * (0.06 + 0.05 * sin(uTime * 3.0));
  }

  // Lighting setup adapting smoothly between Sunlit Studio and Evening Atelier
  vec3 keyDir = normalize(vec3(0.55, 0.85, 0.48));
  vec3 keyCol = mix(vec3(2.9, 2.68, 2.35), vec3(2.2, 1.72, 1.22), uThemeMix);

  vec3 fillDir = normalize(vec3(-0.75, 0.42, -0.35));
  vec3 fillCol = mix(vec3(0.72, 0.78, 0.86), vec3(0.32, 0.38, 0.52), uThemeMix);

  vec3 rimDir = normalize(vec3(-0.25, 0.35, -0.90));
  vec3 rimCol = mix(vec3(0.55, 0.48, 0.38), vec3(0.85, 0.62, 0.34), uThemeMix);

  vec3 F0 = mix(vec3(0.04), albedo, metal);

  // Key light + PCF shadow
  float shadow = computeShadow(vLightSpacePos, N, keyDir);
  vec3 Lo = vec3(0.0);

  vec3 L = keyDir;
  vec3 H = normalize(V + L);
  float NDF = distributionGGX(N, H, rough);
  float G = geometrySmith(N, V, L, rough);
  vec3 F = fresnelSchlick(max(dot(H, V), 0.0), F0);
  vec3 spec = (NDF * G * F) / max(4.0 * max(dot(N, V), 0.0) * max(dot(N, L), 0.0), 0.001);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metal);
  float NdotL = max(dot(N, L), 0.0);
  Lo += (kD * albedo / 3.14159265 + spec) * keyCol * NdotL * shadow;

  // Fill light (unshadowed soft bounce)
  {
    vec3 Lf = fillDir;
    vec3 Hf = normalize(V + Lf);
    float NDFf = distributionGGX(N, Hf, rough);
    float Gf = geometrySmith(N, V, Lf, rough);
    vec3 Ff = fresnelSchlick(max(dot(Hf, V), 0.0), F0);
    vec3 specf = (NDFf * Gf * Ff) / max(4.0 * max(dot(N, V), 0.0) * max(dot(N, Lf), 0.0), 0.001);
    vec3 kDf = (vec3(1.0) - Ff) * (1.0 - metal);
    Lo += (kDf * albedo / 3.14159265 + specf) * fillCol * max(dot(N, Lf), 0.0);
  }

  // Rim light
  {
    vec3 Lr = rimDir;
    float NdotLr = max(dot(N, Lr), 0.0);
    float fres = pow(1.0 - max(dot(N, V), 0.0), 3.0);
    Lo += albedo * rimCol * NdotLr * (0.25 + 0.75 * fres);
  }

  // Warm studio hemisphere ambient
  float hemi = 0.5 + 0.5 * N.y;
  vec3 skyAmb = mix(vec3(0.46, 0.44, 0.41), vec3(0.14, 0.13, 0.16), uThemeMix);
  vec3 groundAmb = mix(vec3(0.32, 0.27, 0.21), vec3(0.09, 0.07, 0.05), uThemeMix);
  vec3 ambient = mix(groundAmb, skyAmb, hemi) * albedo * mix(0.85, 0.35, metal);
  if (metal > 0.5) {
    // Fake warm studio reflection lobe for brass
    vec3 R = reflect(-V, N);
    float envBand = smoothstep(-0.2, 0.85, R.y);
    ambient += albedo * mix(vec3(0.28, 0.22, 0.14), vec3(1.15, 0.96, 0.65), envBand) * (1.0 - rough * 0.6);
  }

  // Highlight Fresnel rim (hover / selected / hint)
  if (uHighlightStrength > 0.001) {
    float rim = pow(1.0 - max(dot(N, V), 0.0), 2.2);
    emissive += uHighlightColor * uHighlightStrength * (0.32 + 0.9 * rim);
  }

  vec3 color = ambient + Lo + emissive;

  // Seamless infinity cove fade on the tabletop
  if (uMaterialType == 0) {
    float distFromCenter = length(vWorldPos.xz);
    float fog = smoothstep(8.5, 20.5, distFromCenter);
    vec3 bgCol = mix(vec3(0.945, 0.914, 0.862), vec3(0.075, 0.068, 0.064), uThemeMix);
    color = acesToneMap(color);
    color = pow(color, vec3(1.0 / 2.2));
    color = mix(color, bgCol, fog);
    fragColor = vec4(color, uAlpha);
    return;
  }

  color = acesToneMap(color);
  color = pow(color, vec3(1.0 / 2.2));
  fragColor = vec4(color, uAlpha);
}
`;

export const LINE_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;

uniform mat4 uViewProj;
uniform mat4 uModel;

out vec3 vWorldPos;

void main() {
  vec4 wp = uModel * vec4(aPos, 1.0);
  vWorldPos = wp.xyz;
  gl_Position = uViewProj * wp;
}
`;

export const LINE_FS = `#version 300 es
precision highp float;

in vec3 vWorldPos;

uniform vec3 uColor;
uniform float uOpacity;
uniform vec3 uCameraPos;

out vec4 fragColor;

void main() {
  float dist = length(uCameraPos - vWorldPos);
  float distFade = clamp(1.15 - dist * 0.025, 0.35, 1.0);
  fragColor = vec4(uColor, uOpacity * distFade);
}
`;

export const RIBBON_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec4 aColor;
layout(location = 2) in float aEdge; // -1.0 .. +1.0 across ribbon width

uniform mat4 uViewProj;

out vec4 vColor;
out float vEdge;

void main() {
  vColor = aColor;
  vEdge = aEdge;
  gl_Position = uViewProj * vec4(aPos, 1.0);
}
`;

export const RIBBON_FS = `#version 300 es
precision highp float;

in vec4 vColor;
in float vEdge;

out vec4 fragColor;

void main() {
  float core = 1.0 - abs(vEdge);
  float glow = pow(clamp(core, 0.0, 1.0), 1.45);
  vec3 col = mix(vColor.rgb, vec3(1.0, 0.96, 0.85), glow * 0.35);
  fragColor = vec4(col, vColor.a * glow);
}
`;

export const INSTANCED_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNormal;
layout(location = 3) in vec4 aInstPosScale;
layout(location = 4) in vec4 aInstColor;

uniform mat4 uViewProj;
uniform mat4 uModel;

out vec3 vNormal;
out vec4 vColor;

void main() {
  vec3 local = aPos * aInstPosScale.w + aInstPosScale.xyz;
  vec4 wp = uModel * vec4(local, 1.0);
  vNormal = mat3(uModel) * aNormal;
  vColor = aInstColor;
  gl_Position = uViewProj * wp;
}
`;

export const INSTANCED_FS = `#version 300 es
precision highp float;

in vec3 vNormal;
in vec4 vColor;

out vec4 fragColor;

void main() {
  vec3 N = normalize(vNormal);
  float light = 0.55 + 0.45 * max(dot(N, normalize(vec3(0.4, 0.8, 0.5))), 0.0);
  fragColor = vec4(vColor.rgb * light, vColor.a);
}
`;

export const RING_VS = `#version 300 es
precision highp float;

layout(location = 0) in vec3 aPos;
layout(location = 2) in vec2 aUv;

uniform mat4 uViewProj;
uniform mat4 uModel;

out vec2 vUv;

void main() {
  vUv = aUv;
  gl_Position = uViewProj * uModel * vec4(aPos, 1.0);
}
`;

export const RING_FS = `#version 300 es
precision highp float;

in vec2 vUv;

uniform vec3 uColor;
uniform float uAlpha;
uniform float uTime;

out vec4 fragColor;

void main() {
  float radial = sin(vUv.y * 3.14159265);
  float pulse = 0.8 + 0.2 * sin(uTime * 4.0);
  fragColor = vec4(uColor, uAlpha * radial * pulse);
}
`;
