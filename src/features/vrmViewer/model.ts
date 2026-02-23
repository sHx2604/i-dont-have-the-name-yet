import * as THREE from "three";
import { VRM, VRMLoaderPlugin, VRMUtils } from "@pixiv/three-vrm";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { VRMAnimation } from "../../lib/VRMAnimation/VRMAnimation";
import { VRMLookAtSmootherLoaderPlugin } from "@/lib/VRMLookAtSmootherLoaderPlugin/VRMLookAtSmootherLoaderPlugin";
import { LipSync } from "../lipSync/lipSync";
import { EmoteController } from "../emoteController/emoteController";
import { Screenplay } from "../messages/messages";
import {
  AnimationStyleMode,
  DEFAULT_ANIMATION_STYLE_MODE,
  resolveAnimationFromContext,
} from "./animationContextConfig";

const NORMAL_SWITCH_COOLDOWN_MS = 1200;
const STRONG_SWITCH_COOLDOWN_MS = 300;
const VERY_CALM_SWITCH_COOLDOWN_MS = 2600;
const VERY_CALM_STRONG_SWITCH_COOLDOWN_MS = 800;
const CONTEXT_FADE_DURATION_SEC = 0.35;

export class Model {
  public vrm?: VRM | null;
  public mixer?: THREE.AnimationMixer;
  public emoteController?: EmoteController;

  private _lookAtTargetParent: THREE.Object3D;
  private _lipSync?: LipSync;
  private _animationClips = new Map<string, THREE.AnimationClip>();
  private _currentAnimationName: string | null = null;
  private _currentAnimationAction: THREE.AnimationAction | null = null;
  private _lastAnimationSwitchAtMs = 0;
  private _animationStyleMode: AnimationStyleMode = DEFAULT_ANIMATION_STYLE_MODE;

  constructor(lookAtTargetParent: THREE.Object3D) {
    this._lookAtTargetParent = lookAtTargetParent;
    this._lipSync = new LipSync(new AudioContext());
  }

  public async loadVRM(url: string): Promise<void> {
    const loader = new GLTFLoader();
    loader.register(
      (parser) =>
        new VRMLoaderPlugin(parser, {
          lookAtPlugin: new VRMLookAtSmootherLoaderPlugin(parser),
        })
    );

    const gltf = await loader.loadAsync(url);

    const vrm = (this.vrm = gltf.userData.vrm);
    vrm.scene.name = "VRMRoot";

    VRMUtils.rotateVRM0(vrm);
    this.mixer = new THREE.AnimationMixer(vrm.scene);

    this.emoteController = new EmoteController(vrm, this._lookAtTargetParent);
  }

  public unLoadVrm() {
    this.mixer?.stopAllAction();
    this._animationClips.clear();
    this._currentAnimationAction = null;
    this._currentAnimationName = null;
    this._lastAnimationSwitchAtMs = 0;
    this._animationStyleMode = DEFAULT_ANIMATION_STYLE_MODE;

    if (this.vrm) {
      VRMUtils.deepDispose(this.vrm.scene);
      this.vrm = null;
    }
  }

  public async loadAnimation(
    vrmAnimation: VRMAnimation,
    animationName = "idle",
    autoPlay = false
  ): Promise<void> {
    const { vrm, mixer } = this;
    if (vrm == null || mixer == null) {
      throw new Error("You have to load VRM first");
    }

    const clip = vrmAnimation.createAnimationClip(vrm);
    this._animationClips.set(animationName, clip);

    if (autoPlay) {
      this.playAnimation(animationName);
    }
  }

  public playAnimation(
    animationName: string,
    fadeDuration = CONTEXT_FADE_DURATION_SEC
  ): boolean {
    const { mixer } = this;
    if (!mixer) {
      return false;
    }

    const clip = this._animationClips.get(animationName);
    if (!clip) {
      return false;
    }

    const nextAction = mixer.clipAction(clip);
    if (this._currentAnimationAction === nextAction) {
      return true;
    }

    if (this._currentAnimationAction) {
      this._currentAnimationAction.fadeOut(fadeDuration);
    }

    nextAction
      .reset()
      .setLoop(THREE.LoopRepeat, Infinity)
      .setEffectiveTimeScale(1)
      .setEffectiveWeight(1)
      .fadeIn(fadeDuration)
      .play();

    this._currentAnimationAction = nextAction;
    this._currentAnimationName = animationName;
    this._lastAnimationSwitchAtMs = Date.now();
    return true;
  }

  public playContextAnimation(screenplay: Screenplay): void {
    const { animation: animationName, strength } =
      resolveAnimationFromContext(screenplay, this._animationStyleMode);
    if (this._currentAnimationName === animationName) {
      return;
    }

    const elapsedFromLastSwitch = Date.now() - this._lastAnimationSwitchAtMs;
    const isVeryCalm = this._animationStyleMode === "very-calm";
    const cooldownMs = isVeryCalm
      ? strength === "strong"
        ? VERY_CALM_STRONG_SWITCH_COOLDOWN_MS
        : VERY_CALM_SWITCH_COOLDOWN_MS
      : strength === "strong"
        ? STRONG_SWITCH_COOLDOWN_MS
        : NORMAL_SWITCH_COOLDOWN_MS;
    if (elapsedFromLastSwitch < cooldownMs) {
      return;
    }

    if (this.playAnimation(animationName)) {
      return;
    }
    this.playAnimation("idle");
  }

  public setAnimationStyleMode(mode: AnimationStyleMode): void {
    this._animationStyleMode = mode;
  }

  public async speak(buffer: ArrayBuffer, screenplay: Screenplay) {
    this.emoteController?.playEmotion(screenplay.expression);
    this.playContextAnimation(screenplay);
    await new Promise((resolve) => {
      this._lipSync?.playFromArrayBuffer(buffer, () => {
        resolve(true);
      });
    });
  }

  public update(delta: number): void {
    if (this._lipSync) {
      const { volume } = this._lipSync.update();
      this.emoteController?.lipSync("aa", volume);
    }

    this.emoteController?.update(delta);
    this.mixer?.update(delta);
    this.vrm?.update(delta);
  }
}
