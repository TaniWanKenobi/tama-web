/** A more physical look for the extra tamagotchis (ExtraTama.svelte), made in
 *  the browser so the .glb stays small:
 *  - printed plastic: physical material with a soft sheen, fine 3D-print layer
 *    lines (a normal ripple along the model's up axis, faded out where it
 *    would alias) and a matte grain in the roughness;
 *  - ambient occlusion baked into the vertex colours (bake_ao.py);
 *  - the PCB: glossy solder mask; gold pads; brushed steel screws; rubber;
 *  - the screen: glossy glass over a glowing picture.
 *  Values match the Blender Cycles still (leebyte-real/render.py), lit like it
 *  by a real photo studio (`loadStudio`, Poly Haven, CC0) and a soft key
 *  light (`lightRig`). */
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import {
  Color,
  DirectionalLight,
  PMREMGenerator,
  type WebGLRenderer,
  Group,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Mesh,
  type Object3D,
  type Texture,
} from "three";

/** Print layer height, in the model's units (m). */
const LAYER = 0.00022;
/** How strong the layer lines tilt the surface. */
const LAYER_DEPTH = 0.14;

/** More saturated, a little deeper colour (as the first studio look). */
function vivid(c: Color, sat = 1.25, light = 0.92) {
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  return new Color().setHSL(hsl.h, Math.min(1, hsl.s * sat), Math.min(1, hsl.l * light));
}

/** Lighter baked ambient occlusion: on the busy PCB the full strength
 *  leaves the components sitting in dark pools. */
const PCB_AO = 0.4;
function softAo<M extends MeshStandardMaterial>(m: M) {
  m.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
        diffuseColor.rgb *= mix( vec3( 1.0 ), vColor.rgb, ${PCB_AO.toFixed(2)} );
      #endif`,
    );
  };
  return m;
}

function printedPlastic(source: MeshStandardMaterial, env: Texture | null) {
  const m = new MeshPhysicalMaterial({
    color: vivid(source.color),
    roughness: 0.42,
    metalness: 0,
    specularIntensity: 0.9,
    // A soft sheen stands in for the light PLA lets through (subsurface).
    sheen: 0.25,
    sheenRoughness: 0.6,
    sheenColor: source.color.clone().lerp(new Color(1, 1, 1), 0.5),
    envMap: env,
  });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying float vLayerY;\nvarying vec3 vLayerUp;\nvarying vec3 vGrainPos;",
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vLayerY = position.y;
        vGrainPos = position;
        vLayerUp = normalize(normalMatrix * vec3(0.0, 1.0, 0.0));`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying float vLayerY;
        varying vec3 vLayerUp;
        varying vec3 vGrainPos;
        float grainHash(vec3 p) {
          p = fract(p * 0.3183099 + 0.1);
          p *= 17.0;
          return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
        }`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (grainHash(floor(vGrainPos * 9000.0)) - 0.5) * 0.12, 0.0, 1.0);`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          float l = vLayerY / ${LAYER.toFixed(6)};
          float w = fwidth(l);
          float fade = 1.0 - smoothstep(0.25, 0.6, w);
          // Walls get the lines; flat tops (normal along up) don't.
          float side = 1.0 - abs(dot(normal, vLayerUp));
          float ripple = sin(l * 6.2831853) * ${LAYER_DEPTH.toFixed(3)} * fade * side;
          normal = normalize(normal + vLayerUp * ripple);
        }`,
      );
  };
  return m;
}

type Kind = "plastic" | "clear" | "polished" | "pcb" | "steel" | "gold" | "black";

/** What a part is made of, from its colour (as render.py's `classify`). */
function kindOf(m: MeshStandardMaterial): Kind {
  const { r, g, b } = m.color; // linear
  if (m.opacity < 0.99) return "clear"; // `alpha` in the build config
  // Metal styled glossy (roughness < 0.25): a polished, coloured finish
  // (e.g. a brass-look case), not the matte copper or satin screws.
  if (m.metalness > 0.5 && m.roughness < 0.25) return "polished";
  if (m.metalness > 0.5) return r > b * 1.6 ? "gold" : "steel";
  if (g > r * 1.5 && g > b) return "pcb";
  if (0.2126 * r + 0.7152 * g + 0.0722 * b < 0.03) return "black";
  return "plastic";
}

function made(source: MeshStandardMaterial, env: Texture | null) {
  const color = source.color.clone();
  switch (kindOf(source)) {
    case "plastic":
      return printedPlastic(source, env);
    case "clear": {
      // Tinted clear plastic (acrylic / clear resin). Real transmission only
      // refracts what three.js drew behind it, and here that's the dark page,
      // so it went black: instead the case is blended over the parts inside,
      // with a faint glow of its tint so it stays bright, and a glossy skin.
      const tint = vivid(color, 1.8, 1.0);
      const clear = new MeshPhysicalMaterial({
        color: tint, emissive: tint.clone().multiplyScalar(0.12),
        transparent: true, opacity: 0.55, depthWrite: false,
        roughness: 0.2, metalness: 0, ior: 1.49, specularIntensity: 0.5,
        clearcoat: 0.6, clearcoatRoughness: 0.08, envMap: env, envMapIntensity: 0.6,
      });
      // Like real acrylic: you see through it face-on, and where you look
      // along the wall (the rims, the curved edges) the tint gets deep.
      clear.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `{
            float facing = abs(dot(normalize(vViewPosition), normal));
            diffuseColor.a = mix(0.92, 0.34, smoothstep(0.05, 0.75, facing));
          }
          #include <opaque_fragment>`,
        );
      };
      return clear;
    }
    case "polished":
      return softAo(new MeshPhysicalMaterial({
        color: vivid(color, 1.1, 1.0), metalness: 0.85, roughness: 0.28,
        clearcoat: 0.5, clearcoatRoughness: 0.16, envMap: env,
      }));
    case "pcb": // solder mask: a satin coat over a lively green
      return softAo(new MeshPhysicalMaterial({
        color: vivid(source.color, 1.35, 1.25), roughness: 0.5,
        clearcoat: 0.3, clearcoatRoughness: 0.35, envMap: env,
      }));
    case "steel":
      // Satin steel: between matte and metallic. Enough metalness to catch
      // a soft sheen, rough enough that it never becomes a tiny mirror.
      return new MeshStandardMaterial({
        color: new Color(0.5, 0.47, 0.44), metalness: 0.65, roughness: 0.5, envMap: env,
      });
    case "gold": // the copper pattern: matte, not a mirror
      return softAo(new MeshStandardMaterial({ color, metalness: 0.45, roughness: 0.55, envMap: env }));
    case "black":
      return new MeshStandardMaterial({ color, roughness: 0.6, envMap: env });
  }
}

/** The photo studio the Cycles still is lit by, as an environment map. */
export async function loadStudio(renderer: WebGLRenderer, url: string) {
  const hdr = await new HDRLoader().loadAsync(url);
  const pmrem = new PMREMGenerator(renderer);
  const env = pmrem.fromEquirectangular(hdr).texture;
  hdr.dispose();
  pmrem.dispose();
  return env;
}

/** Glossy glass over a glowing picture (the screen's canvas texture). */
export function screenGlass(picture: Texture, env: Texture | null) {
  return new MeshPhysicalMaterial({
    color: 0x000000,
    emissive: 0xffffff,
    emissiveMap: picture,
    emissiveIntensity: 1.5,
    // An OLED is deep black behind thin glass: a faint, slightly soft
    // reflection, not a mirror (a full clearcoat greyed the whole screen
    // with the studio's softbox).
    roughness: 0.4,
    specularIntensity: 0.2,
    clearcoat: 0.15,
    clearcoatRoughness: 0.1,
    envMap: env,
    envMapIntensity: 0.1,
  });
}

/** Swaps the model's materials for the physical ones and turns shadows on.
 *  Returns the old materials' disposer. */
export function applyLook(model: Object3D, env: Texture | null) {
  const done = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  model.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = !((mesh.material as MeshStandardMaterial).opacity < 0.99); // clear parts let light through
    mesh.receiveShadow = true;
    const m = mesh.material as MeshStandardMaterial;
    if (!m?.isMeshStandardMaterial) return;
    let next = done.get(m);
    if (!next) {
      next = made(m, env);
      // Ambient occlusion baked by bake_ao.py is in the vertex colours.
      next.vertexColors = !next.transparent && !!mesh.geometry.getAttribute("color");
      done.set(m, next);
    }
    mesh.material = next;
  });
  return () => done.forEach((m) => m.dispose());
}

/** A soft key light from the upper left with soft shadows, as the Cycles
 *  still's window light, and a faint neutral rim so the model stands out
 *  against the dark page. Turns with the camera. `size` = model radius. */
export function lightRig(size: number) {
  const rig = new Group();
  rig.name = "tama-light-rig";

  const key = new DirectionalLight(0xfff2e1, 2.2);
  key.position.set(-1.2, 1.4, 1.5).multiplyScalar(size * 4);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.radius = 6;
  key.shadow.blurSamples = 16;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = size * 0.01;
  const cam = key.shadow.camera;
  cam.left = cam.bottom = -size * 1.3;
  cam.right = cam.top = size * 1.3;
  cam.near = size * 0.5;
  cam.far = size * 12;

  // Coloured rims from behind (as the first studio look): pink on one side,
  // a cool blue on the other.
  const rim = new DirectionalLight(0xffc2da, 4.5);
  rim.position.set(1.4, 0.9, -1.6).multiplyScalar(size * 4);
  const rim2 = new DirectionalLight(0xbfd8ff, 1.6);
  rim2.position.set(-1.5, -0.2, -1.2).multiplyScalar(size * 4);

  for (const light of [key, rim, rim2]) {
    light.target = rig;
    rig.add(light);
  }
  return rig;
}
