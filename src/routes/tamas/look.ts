/** A more physical look for the extra tamagotchis (ExtraTama.svelte), made in
 *  the browser so the .glb stays small:
 *  - printed plastic: physical material with a soft sheen, 3D-print layer
 *    lines (a normal ripple along the model's up axis with darker grooves,
 *    faded out where it would alias) and a matte speckle;
 *  - metal (the screws): sharper reflections of the environment;
 *  - the screen: glossy glass over a glowing picture.
 *  The studio light rig (key with soft shadows, fill, rim) is `lightRig`. */
import {
  Color,
  DirectionalLight,
  Group,
  HemisphereLight,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Mesh,
  type Object3D,
  type Texture,
} from "three";

/** Print layer height, in the model's units (m). A real 0.2 mm layer is
 *  under a pixel at the page's zoom and fades to nothing, so the lines are
 *  drawn chunkier than real, like a big-nozzle print, to stay visible. */
const LAYER = 0.0006;
/** How strong the layer lines tilt the surface. */
const LAYER_DEPTH = 0.4;
/** How much darker the bottom of each groove is (0..1). */
const GROOVE_SHADE = 0.1;
/** Size of the matte speckle in the plastic (m) and how strong it is. */
const SPECKLE = 0.0005;
const SPECKLE_SHADE = 0.07;

function printedPlastic(source: MeshStandardMaterial, env: Texture | null) {
  const hsl = { h: 0, s: 0, l: 0 };
  source.color.getHSL(hsl);
  const m = new MeshPhysicalMaterial({
    color: new Color().setHSL(hsl.h, Math.min(1, hsl.s * 1.15), hsl.l * 0.92),
    roughness: 0.52,
    metalness: 0,
    sheen: 0.12,
    sheenRoughness: 0.4,
    sheenColor: new Color(1, 1, 1),
    clearcoat: 0.18,
    clearcoatRoughness: 0.32,
    envMap: env,
    envMapIntensity: 0.35,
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
        "#include <color_fragment>",
        `#include <color_fragment>
        {
          // Matte speckle, and darker grooves between the print layers.
          float speck = grainHash(floor(vGrainPos / ${SPECKLE.toFixed(6)})) - 0.5;
          float l = vLayerY / ${LAYER.toFixed(6)};
          float fade = 1.0 - smoothstep(0.4, 0.9, fwidth(l));
          // The face normal from screen derivatives (the model has no normals).
          vec3 faceN = normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition)));
          float side = 1.0 - abs(dot(faceN, vLayerUp));
          float groove = pow(clamp(0.5 + 0.5 * cos(l * 6.2831853), 0.0, 1.0), 3.0);
          diffuseColor.rgb *= 1.0 + speck * ${SPECKLE_SHADE.toFixed(3)}
            - groove * ${GROOVE_SHADE.toFixed(3)} * fade * side;
        }`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>
        roughnessFactor = clamp(roughnessFactor + (grainHash(floor(vGrainPos / ${SPECKLE.toFixed(6)})) - 0.5) * 0.25, 0.0, 1.0);`,
      )
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
        {
          float l = vLayerY / ${LAYER.toFixed(6)};
          float w = fwidth(l);
          float fade = 1.0 - smoothstep(0.4, 0.9, w);
          // Walls get the lines; flat tops (normal along up) don't.
          float side = 1.0 - abs(dot(normal, vLayerUp));
          float ripple = sin(l * 6.2831853) * ${LAYER_DEPTH.toFixed(3)} * fade * side;
          normal = normalize(normal + vLayerUp * ripple);
        }`,
      );
  };
  return m;
}

function polishedMetal(source: MeshStandardMaterial, env: Texture | null) {
  return new MeshStandardMaterial({
    color: source.color.clone().lerp(new Color(0.85, 0.87, 0.9), 0.5),
    metalness: 1,
    roughness: 0.24,
    envMap: env,
    envMapIntensity: 1.4,
  });
}

/** Glossy glass over a glowing picture (the screen's canvas texture). */
export function screenGlass(picture: Texture, env: Texture | null) {
  return new MeshPhysicalMaterial({
    color: 0x000000,
    emissive: 0xffffff,
    emissiveMap: picture,
    emissiveIntensity: 1.6,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    envMap: env,
    envMapIntensity: 0.25,
  });
}

/** Swaps the model's materials for the physical ones and turns shadows on.
 *  Returns the old materials' disposer. */
export function applyLook(model: Object3D, env: Texture | null) {
  const made = new Map<MeshStandardMaterial, MeshStandardMaterial>();
  model.traverse((o) => {
    const mesh = o as Mesh;
    if (!mesh.isMesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    const m = mesh.material as MeshStandardMaterial;
    if (!m?.isMeshStandardMaterial) return;
    let next = made.get(m);
    if (!next) {
      next = m.metalness > 0.5 ? polishedMetal(m, env) : printedPlastic(m, env);
      made.set(m, next);
    }
    mesh.material = next;
  });
  return () => made.forEach((m) => m.dispose());
}

/** A studio light rig that turns with the camera: a warm key from the upper
 *  left with soft shadows, a cool fill, and a rim light from behind that
 *  outlines the model against the dark page. `size` = model radius (world). */
export function lightRig(size: number) {
  const rig = new Group();
  rig.name = "tama-light-rig";

  const key = new DirectionalLight(0xfff1e0, 3.0);
  key.position.set(-1.2, 1.5, 1.6).multiplyScalar(size * 4);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 4;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = size * 0.01;
  const cam = key.shadow.camera;
  cam.left = cam.bottom = -size * 1.3;
  cam.right = cam.top = size * 1.3;
  cam.near = size * 0.5;
  cam.far = size * 12;

  const rim = new DirectionalLight(0xffc2da, 4.0);
  rim.position.set(1.4, 0.9, -1.6).multiplyScalar(size * 4);
  const rim2 = new DirectionalLight(0xbfd8ff, 1.4);
  rim2.position.set(-1.5, -0.2, -1.2).multiplyScalar(size * 4);

  const fill = new HemisphereLight(0xdfe8ff, 0x1a1420, 0.18);

  for (const light of [key, rim, rim2]) {
    light.target = rig;
    rig.add(light);
  }
  rig.add(fill);
  return rig;
}
