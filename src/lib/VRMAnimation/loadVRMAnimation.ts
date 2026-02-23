import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { VRMAnimation } from './VRMAnimation';
import { VRMAnimationLoaderPlugin } from './VRMAnimationLoaderPlugin';

const loader = new GLTFLoader();
loader.register((parser) => new VRMAnimationLoaderPlugin(parser));

export async function loadVRMAnimation(url: string): Promise<VRMAnimation | null> {
  try {
    const gltf = await loader.loadAsync(url);
    const vrmAnimations = gltf.userData?.vrmAnimations;

    if (!Array.isArray(vrmAnimations) || vrmAnimations.length === 0) {
      console.warn(`[VRMAnimation] No animation data found in: ${url}`);
      return null;
    }

    return (vrmAnimations[0] as VRMAnimation) ?? null;
  } catch (error) {
    console.warn(`[VRMAnimation] Failed to load animation from: ${url}`, error);
    return null;
  }
}
