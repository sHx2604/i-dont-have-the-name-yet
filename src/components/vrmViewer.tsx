import { useContext, useCallback, useRef } from "react";
import { ViewerContext } from "../features/vrmViewer/viewerContext";

type Props = {
  initialModelUrl?: string;
  onModelChange?: (url: string) => void;
  className?: string;
};

export default function VrmViewer({
  initialModelUrl = "./AvatarSample_B.vrm",
  onModelChange,
  className = "absolute top-0 left-0 w-screen h-[100svh] -z-10",
}: Props) {
  const { viewer } = useContext(ViewerContext);
  const initializedRef = useRef(false);

  const canvasRef = useCallback(
    (canvas: HTMLCanvasElement | null) => {
      if (canvas && !initializedRef.current) {
        initializedRef.current = true;

        viewer.setup(canvas);
        viewer.loadVrm(initialModelUrl);
        onModelChange?.(initialModelUrl);

        canvas.addEventListener("dragover", (event) => {
          event.preventDefault();
        });

        canvas.addEventListener("drop", (event) => {
          event.preventDefault();

          const files = event.dataTransfer?.files;
          if (!files || files.length === 0) {
            return;
          }

          const file = files[0];
          const fileType = file.name.split(".").pop();
          if (fileType === "vrm") {
            const blob = new Blob([file], { type: "application/octet-stream" });
            const url = window.URL.createObjectURL(blob);
            viewer.loadVrm(url);
            onModelChange?.(url);
          }
        });
      }
    },
    [initialModelUrl, onModelChange, viewer]
  );

  return (
    <div className={className}>
      <canvas ref={canvasRef} className="h-full w-full"></canvas>
    </div>
  );
}

