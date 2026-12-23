<!--
  Shows another tamagotchi (tamas.ts) in place of the tutorial one.
  The model is added as a child of the tutorial's PCB, centred on and sized to
  the tutorial's case, so it follows the intro animation, the Blender camera,
  the cursor look and the drag like the tutorial would. The tutorial's meshes
  stay in the scene (the camera, the lights and the scroll story need them)
  but don't draw and can't be clicked while this is shown. Its buttons are
  pressed by moving each button group down (`pressDepth`).
  Must be inside the Threlte <Canvas>.
-->
<script lang="ts">
  import { asset } from "$app/paths";
  import { useTask } from "@threlte/core";
  import { useDraco, useGltf } from "@threlte/extras";
  import {
    Box3,
    Group,
    Matrix4,
    Mesh,
    MeshBasicMaterial,
    Vector3,
    type Material,
    type Object3D,
  } from "three";
  import { PIVOT_NODE } from "./tama-nodes";
  import type { TamaEntry } from "./tamas";

  let {
    entry,
    host,
    buttons,
  }: {
    entry: TamaEntry;
    /** The tutorial model (Tama.svelte's root group). */
    host: Object3D | undefined;
    /** How far each button is pressed, 0..1. */
    buttons: number[];
  } = $props();

  /** The tutorial parts whose extent the new model is fitted to. */
  const FIT_NODES = ["TopCase", "BottomCase"];

  // Scene.svelte re-creates this component ({#key}) when the entry changes.
  // svelte-ignore state_referenced_locally
  const gltf = useGltf(asset(entry.model!), { dracoLoader: useDraco() });

  const hidden = new MeshBasicMaterial({ visible: false });
  const noRaycast = () => {};

  $effect(() => {
    const loaded = $gltf;
    const pcb = host?.getObjectByName(PIVOT_NODE);
    if (!loaded || !host || !pcb) return;

    const root = new Group();
    root.name = `${entry.id}-root`;
    const model = loaded.scene.clone(true);
    root.add(model);

    // The tutorial case's extent, in the PCB's own space.
    host.updateMatrixWorld(true);
    const toPcb = new Matrix4().copy(pcb.matrixWorld).invert();
    const caseBox = new Box3();
    const partBox = new Box3();
    for (const name of FIT_NODES)
      host.getObjectByName(name)?.traverse((o) => {
        const mesh = o as Mesh;
        if (!mesh.isMesh) return;
        mesh.geometry.computeBoundingBox();
        partBox
          .copy(mesh.geometry.boundingBox!)
          .applyMatrix4(new Matrix4().multiplyMatrices(toPcb, mesh.matrixWorld));
        caseBox.union(partBox);
      });
    const ours = new Box3().setFromObject(model);
    const caseSize = caseBox.getSize(new Vector3());
    const ourSize = ours.getSize(new Vector3());
    // Match the footprint (the two widest sides), keep the proportions.
    const fit =
      Math.max(caseSize.x, caseSize.z) / Math.max(ourSize.x, ourSize.z);
    root.scale.setScalar(fit * (entry.scale ?? 1));
    root.rotation.y = entry.yaw ?? 0;
    caseBox.getCenter(root.position);
    pcb.add(root);

    // Hide the tutorial: swap its materials for an invisible one (the face
    // animation and ScrollSolo toggle `visible`, so that can't be used) and
    // make it unclickable.
    const restore: (() => void)[] = [];
    host.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      for (let p: Object3D | null = mesh; p; p = p.parent)
        if (p === root) return;
      const material = mesh.material as Material;
      const raycast = mesh.raycast;
      mesh.material = hidden;
      mesh.raycast = noRaycast;
      restore.push(() => {
        mesh.material = material;
        mesh.raycast = raycast;
      });
    });

    switchGroups = (entry.switches ?? []).map(
      (name) => model.getObjectByName(name) ?? null,
    );
    rest = switchGroups.map((g) => g?.position.y ?? 0);

    return () => {
      pcb.remove(root);
      for (const r of restore) r();
      switchGroups = [];
    };
  });

  let switchGroups: (Object3D | null)[] = [];
  let rest: number[] = [];
  useTask(() => {
    const depth = entry.pressDepth ?? 0.0015;
    switchGroups.forEach((g, i) => {
      if (g) g.position.y = rest[i] - (buttons[i] ?? 0) * depth;
    });
  });
</script>
