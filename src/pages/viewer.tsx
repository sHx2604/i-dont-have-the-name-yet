import VrmViewer from "@/components/vrmViewer";
import { useMemo, useState } from "react";

const DEFAULT_VRM_MODEL = "./AvatarSample_B.vrm";

export default function ViewerPage() {
  const initialModelUrl = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get("model") ?? DEFAULT_VRM_MODEL;
  }, []);
  const [currentModelUrl, setCurrentModelUrl] = useState(initialModelUrl);

  return (
    <div className="relative h-[100svh] w-screen bg-slate-950 text-slate-100">
      <VrmViewer
        initialModelUrl={currentModelUrl}
        onModelChange={setCurrentModelUrl}
        className="absolute inset-0"
      />

      <div className="absolute top-0 left-0 z-20 p-16">
        <div className="rounded-12 border border-white/20 bg-slate-900/80 px-16 py-10 backdrop-blur">
          <div className="font-bold">Fullscreen Model Viewer</div>
          <div className="text-sm text-slate-300">
            Drag and drop a `.vrm` file to replace the character.
          </div>
          <div className="mt-8">
            <a
              href="/"
              className="inline-flex rounded-8 border border-cyan-400/40 px-12 py-6 text-cyan-300 hover:bg-cyan-500/10"
            >
              Back to Chat
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

