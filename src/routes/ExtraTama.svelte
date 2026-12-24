<!--
  Shows another tamagotchi (tamas.ts) in place of the tutorial one, with the
  tutorial's whole scroll story: its parts come apart and back together, the
  PCB shows alone, the buttons press, the face cycles and shows the dollar.

  How: the model is built in parts by build_tama.py, one group per role
  (`<id>-top`, `<id>-bottom`, `<id>-pcb`, one `<id>-screw-N` per screw, the
  buttons `<id>-sw1`.., the screen `<id>-screen`). It is centred on and sized
  to the tutorial's case with the intro posed at its first frame (everything
  assembled), then each group is re-parented, keeping where it is, under the
  tutorial node its role names (`entry.roles`). From then on the intro
  animation moves it like that part. Screws ride on the case part on their
  head side and back straight out along their own axis, turning, as far as
  the tutorial's screws are out.
  Everything else follows too: the Blender camera, the look, the drag and
  ScrollSolo (the "PCB only" stop hides the case groups with the case).

  The tutorial's meshes stay in the scene but don't draw and can't be
  clicked. Its switch shape keys (pressed by the clip or by clicks) push this
  model's buttons down. Must be inside the Threlte <Canvas>.
-->
<script lang="ts">
  import { asset } from "$app/paths";
  import { useTask, useThrelte } from "@threlte/core";
  import { useDraco, useGltf } from "@threlte/extras";
  import {
    Box3,
    Group,
    Matrix4,
    Mesh,
    Quaternion,
    MeshBasicMaterial,
    Vector3,
    type AnimationAction,
    type AnimationMixer,
    type Light,
    type Material,
    type MeshStandardMaterial,
    type Object3D,
    type Texture,
  } from "three";
  import { get, type Readable } from "svelte/store";
  import { FPS } from "./sections";
  import { PIVOT_NODE, SWITCH_NODES } from "./tama-nodes";
  import type { TamaEntry } from "./tamas";
  import { screenTexture } from "./tamas/screen";
  import { applyLook, lightRig, loadStudio, screenGlass } from "./tamas/look";
  import { applyToon } from "./toon";

  let {
    entry,
    host,
    buttons,
    actions,
    mixer,
    storyFace = null,
  }: {
    entry: TamaEntry;
    /** The tutorial model (Tama.svelte's root group). */
    host: Object3D | undefined;
    /** How far each button is pressed by clicks, 0..1 (for the screen). */
    buttons: number[];
    /** The tutorial's clips and mixer (the intro is posed once, assembled). */
    actions?: Readable<Partial<Record<string, AnimationAction>>>;
    mixer?: AnimationMixer;
    /** A face the scroll story forces (the mood cycle, the dollar), or null. */
    storyFace?: string | null;
  } = $props();

  /** The tutorial parts whose extent the new model is fitted to. */
  const FIT_NODES = ["TopCase", "BottomCase"];
  /** The intro frame where the tutorial is assembled (the landing). */
  const ASSEMBLED_FRAME = 1;
  /** Default: which tutorial node each role rides on. */
  const ROLES: Record<string, string> = {
    top: "TopCase",
    bottom: "BottomCase",
    pcb: "PCB",
    battery: "id226", // the tutorial's battery
    screen: "TamaFace",
  };
  const SCREW_PREFIX = "Hex_socket_head_cap_screw"; // three.js turns spaces into _
  /** How far a screw comes out, in its own lengths. */
  const OUT_LENGTHS = 1.6;
  /** Turns a screw makes on its way out. */
  const SCREW_TURNS = 3;

  /** A screw's head side along the model's up axis (+1 or -1: the end with
   *  the wider cross-section), its centre and its length, in model space. */
  function screwShape(group: Object3D, model: Object3D) {
    const toModel = new Matrix4().copy(model.matrixWorld).invert();
    const pts: Vector3[] = [];
    group.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh) return;
      const m = new Matrix4().multiplyMatrices(toModel, mesh.matrixWorld);
      const pos = mesh.geometry.getAttribute("position");
      for (let i = 0; i < pos.count; i++)
        pts.push(new Vector3().fromBufferAttribute(pos, i).applyMatrix4(m));
    });
    const box = new Box3().setFromPoints(pts);
    const centre = box.getCenter(new Vector3());
    const length = box.max.y - box.min.y;
    const spread = (end: number) =>
      Math.max(
        0,
        ...pts
          .filter((p) => Math.abs(p.y - end) < length * 0.1)
          .map((p) => Math.hypot(p.x - centre.x, p.z - centre.z)),
      );
    return { head: spread(box.max.y) >= spread(box.min.y) ? 1 : -1, centre, length };
  }

  type ScrewMove = { pivot: Object3D; rest: Vector3; out: Vector3; axis: Vector3 };
  let screwMoves: ScrewMove[] = [];
  let tutorialScrews: { node: Object3D; rest: Vector3 }[] = [];
  let screwTravel = 0;
  /** How far the tutorial's screws are from where they sit (mean, local). */
  function screwOut() {
    if (!tutorialScrews.length) return 0;
    let sum = 0;
    for (const s of tutorialScrews) sum += s.node.position.distanceTo(s.rest);
    return sum / tutorialScrews.length;
  }
  const spin = new Quaternion();

  // Scene.svelte re-creates this component ({#key}) when the entry changes.
  // svelte-ignore state_referenced_locally
  const gltf = useGltf(asset(entry.model!), { dracoLoader: useDraco() });

  const { scene, camera, renderer } = useThrelte();
  /** How bright the photo studio lights the model (scene.environmentIntensity). */
  const STUDIO_INTENSITY = 0.55;
  /** The tutorial's own lights, scaled down under the studio's. */
  const TUTORIAL_LIGHTS = 0.15;
  const hidden = new MeshBasicMaterial({ visible: false });
  const noRaycast = () => {};

  // ---- Set-up, once the model, the tutorial and its intro are all there ----
  let cleanup: (() => void) | undefined;
  let ready = false;

  function setUp(model: Object3D, host: Object3D, intro: AnimationAction) {
    const pcb = host.getObjectByName(PIVOT_NODE)!;
    const undo: (() => void)[] = [];

    // 1. Pose the tutorial assembled (ScrollAnimation re-poses it next frame).
    const time = intro.time;
    const weight = intro.getEffectiveWeight();
    intro.play();
    intro.setEffectiveWeight(1);
    intro.time = ASSEMBLED_FRAME / FPS;
    mixer!.update(0);
    host.updateMatrixWorld(true);

    // 2. Centre and size it on the tutorial's case, under the PCB.
    const root = new Group();
    root.name = `${entry.id}-root`;
    root.add(model);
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
    const fit =
      (Math.max(caseSize.x, caseSize.z) / Math.max(ourSize.x, ourSize.z)) *
      (entry.scale ?? 1);
    root.scale.setScalar(fit);
    root.rotation.y = entry.yaw ?? 0;
    caseBox.getCenter(root.position);
    pcb.add(root);
    root.updateMatrixWorld(true);

    // 3. Ride on the tutorial's parts: re-parent each group, keeping its
    //    place, under the node its role names.
    const roles = { ...ROLES, ...entry.roles };
    const screws: Object3D[] = [];
    host.traverse((o) => {
      if (o.name.startsWith(SCREW_PREFIX)) screws.push(o);
    });
    const ours_: Object3D[] = [];
    for (const group of [...model.children]) {
      const role = group.name.slice(entry.id.length + 1).replace(/-\d+$/, "");
      let target: Object3D | undefined;
      if (role === "screw") {
        // A screw comes out of its head side, with the case part it's
        // screwed through (head up = the top case), along its own axis.
        const { head, centre: c, length } = screwShape(group, model);
        target = host.getObjectByName(head > 0 ? roles.top : roles.bottom);
        if (target) {
          const pivot = new Group();
          pivot.name = `${group.name}-pivot`;
          target.add(pivot);
          pivot.position.copy(target.worldToLocal(model.localToWorld(c.clone())));
          pivot.updateMatrixWorld(true);
          pivot.attach(group);
          const tip = target.worldToLocal(
            model.localToWorld(c.clone().add(new Vector3(0, head * length * OUT_LENGTHS, 0))),
          ).sub(pivot.position);
          // Seated a little deeper (`screwSink`, model units) where the CAD
          // has heads poking out of a curved shell.
          const sunk = target.worldToLocal(
            model.localToWorld(c.clone().add(new Vector3(0, -head * (entry.screwSink ?? 0), 0))),
          );
          screwMoves.push({
            pivot,
            rest: sunk,
            out: tip,
            axis: new Vector3(0, head, 0)
              .applyQuaternion(model.getWorldQuaternion(new Quaternion()))
              .applyQuaternion(target.getWorldQuaternion(new Quaternion()).invert())
              .normalize(),
          });
          ours_.push(pivot);
        }
        continue;
      } else if (/^sw\d+$/.test(role)) {
        target = host.getObjectByName(roles.pcb);
      } else {
        target = host.getObjectByName(roles[role] ?? roles.pcb);
      }
      if (target) target.attach(group);
      ours_.push(group);
    }
    undo.push(() => {
      for (const g of ours_) g.removeFromParent();
      root.removeFromParent();
    });

    // How far the tutorial's screws travel over the clip, to turn where they
    // are into how far out ours are (0 = in, 1 = all the way out).
    tutorialScrews = screws.map((s) => ({ node: s, rest: s.position.clone() }));
    screwTravel = 0;
    const clip = intro.getClip();
    for (let t = 0; t <= clip.duration; t += 1 / FPS) {
      intro.time = t;
      mixer!.update(0);
      screwTravel = Math.max(screwTravel, screwOut());
    }
    intro.time = ASSEMBLED_FRAME / FPS;
    mixer!.update(0);
    const isOurs = (o: Object3D) => {
      for (let p: Object3D | null = o; p; p = p.parent)
        if (ours_.includes(p) || p === root) return true;
      return false;
    };

    // Back to wherever the scroll story had it.
    intro.time = time;
    intro.setEffectiveWeight(weight);
    mixer!.update(0);

    // 4. Hide the tutorial: invisible material (the face clips and ScrollSolo
    //    toggle `visible`, so that can't be used), not clickable.
    host.traverse((o) => {
      const mesh = o as Mesh;
      if (!mesh.isMesh || isOurs(mesh)) return;
      const material = mesh.material as Material;
      const raycast = mesh.raycast;
      mesh.material = hidden;
      mesh.raycast = noRaycast;
      undo.push(() => {
        mesh.material = material;
        mesh.raycast = raycast;
      });
    });

    // 5. The look (?look=toon to compare with the tutorial's flat shading).
    const look =
      new URLSearchParams(location.search).get("look") === "toon"
        ? "toon"
        : "studio";
    if (look === "toon") {
      const plastic: Record<string, Material> = {};
      model.traverse((o) => {
        const m = (o as Mesh).material as MeshStandardMaterial | undefined;
        if (m?.isMeshStandardMaterial && m.metalness < 0.5) {
          m.userData.toon = { size: 1, smooth: 0 };
          plastic[m.uuid] = m;
        }
      });
      applyToon(plastic);
    } else {
      // Physical materials lit by a real photo studio (the HDRI the Cycles
      // still uses) and a soft key light, both turning with the camera
      // (tamas/look.ts); the tutorial's own lights are dimmed. The materials
      // use scene.environment, so ScrollCamera's rotation applies.
      undo.push(applyLook(model, null));
      for (const g of ours_)
        g.traverse((o) => {
          if ((o as Mesh).isMesh && !model.getObjectById(o.id)) applyLook(o, null);
        });
      const before = { env: scene.environment, intensity: scene.environmentIntensity };
      let studio: Texture | undefined;
      let gone = false;
      loadStudio(renderer, asset("tamas/studio.hdr")).then((env) => {
        if (gone) return env.dispose();
        studio = env;
        scene.environment = env;
        scene.environmentIntensity = STUDIO_INTENSITY;
      });
      undo.push(() => {
        gone = true;
        scene.environment = before.env;
        scene.environmentIntensity = before.intensity;
        studio?.dispose();
      });
      const radius = ourSize.length() * 0.5 * fit;
      rig = lightRig(radius * pcb.getWorldScale(new Vector3()).x);
      scene.add(rig);
      host.traverse((o) => {
        const light = o as Light;
        if (!light.isLight) return;
        const intensity = light.intensity;
        light.intensity *= TUTORIAL_LIGHTS;
        undo.push(() => (light.intensity = intensity));
      });
      undo.push(() => {
        rig?.removeFromParent();
        rig = undefined;
      });
    }

    // 6. The screen: its own drawing on the quad.
    const quad = ours_.find((g) => g.name === `${entry.id}-screen`) as
      | Mesh
      | undefined;
    let disposed = false;
    if (quad && entry.screen)
      entry.screen().then(({ createScreen }) => {
        if (disposed) return;
        const run = screenTexture(createScreen(), entry.screenColor);
        quad.material =
          look === "toon"
            ? new MeshBasicMaterial({ map: run.texture, toneMapped: false })
            : screenGlass(run.texture, null);
        screen = run;
      });
    undo.push(() => {
      disposed = true;
      screen?.texture.dispose();
      screen = undefined;
    });

    // 7. Buttons: pressed as far as the tutorial's switch at the same index.
    switchGroups = ours_.filter((g) => /-sw\d+$/.test(g.name));
    switchGroups.sort((a, b) => a.name.localeCompare(b.name));
    rest = switchGroups.map((g) => g.position.clone());
    // "Down" = the model's -Y by `pressDepth` (model units), expressed in
    // each button's new parent space.
    const depth = entry.pressDepth ?? 0.0015;
    const top = model.localToWorld(new Vector3(0, 0, 0));
    const bottom = model.localToWorld(new Vector3(0, -depth, 0));
    pressDir = switchGroups.map((g) =>
      g.parent!.worldToLocal(bottom.clone()).sub(g.parent!.worldToLocal(top.clone())),
    );
    tutorialSwitches = SWITCH_NODES.map((name) => {
      const meshes: Mesh[] = [];
      host.getObjectByName(name)?.traverse((o) => {
        if ((o as Mesh).morphTargetInfluences) meshes.push(o as Mesh);
      });
      return meshes;
    });

    cleanup = () => {
      for (const u of undo.reverse()) u();
      switchGroups = [];
      tutorialSwitches = [];
      screwMoves = [];
      tutorialScrews = [];
    };
  }

  $effect(() => () => cleanup?.());

  // ---- Every frame ----
  let rig: Group | undefined;
  let screen: ReturnType<typeof screenTexture> | undefined;
  let switchGroups: Object3D[] = [];
  let rest: Vector3[] = [];
  let pressDir: Vector3[] = [];
  let tutorialSwitches: Mesh[][] = [];
  let wasDown: boolean[] = [];
  let lastStoryFace: string | null = null;
  const where = new Vector3();

  useTask(() => {
    if (!ready) {
      const loaded = get(gltf);
      const intro = actions && get(actions).intro;
      if (!loaded || !host || !intro || !mixer) return;
      if (!host.getObjectByName(PIVOT_NODE)) return;
      ready = true;
      setUp(loaded.scene.clone(true), host, intro);
    }
    const now = performance.now();

    // Clicks are presses for the screen; the story's faces override it.
    buttons.forEach((b, i) => {
      const down = b > 0.5;
      if (down && !wasDown[i]) screen?.screen.press(i, now);
      wasDown[i] = down;
    });
    if (storyFace !== lastStoryFace) {
      lastStoryFace = storyFace;
      screen?.screen.story?.(storyFace);
    }
    screen?.update(now);

    // Buttons follow the tutorial's switches (clip + clicks).
    switchGroups.forEach((g, i) => {
      const w = Math.max(
        0,
        ...(tutorialSwitches[i] ?? []).map(
          (m) => m.morphTargetInfluences![0] ?? 0,
        ),
      );
      g.position.copy(rest[i]).addScaledVector(pressDir[i], w);
    });

    // Screws back out along their own axis, turning, as far as the
    // tutorial's screws are out.
    const k = screwTravel > 0 ? Math.min(1, screwOut() / screwTravel) : 0;
    for (const m of screwMoves) {
      m.pivot.position.copy(m.rest).addScaledVector(m.out, k);
      m.pivot.quaternion.setFromAxisAngle(m.axis, k * SCREW_TURNS * Math.PI * 2);
    }

    // The light rig sits on the PCB and turns with the camera.
    const pcb = host?.getObjectByName(PIVOT_NODE);
    if (rig && pcb) {
      rig.position.copy(pcb.getWorldPosition(where));
      rig.quaternion.copy(camera.current.quaternion);
    }
  });
</script>
