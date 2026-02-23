export const AssistantText = ({ message }: { message: string }) => {
  return (
    <div className="absolute bottom-0 left-0 mb-104 w-full">
      <div className="mx-auto max-w-4xl w-full p-16">
        <div className="rounded-12 border border-cyan-500/30 bg-slate-900/85 backdrop-blur">
          <div className="px-24 py-8 bg-cyan-700 rounded-t-12 text-white font-bold tracking-wider">
            CHARACTER
          </div>
          <div className="px-24 py-16">
            <div className="text-cyan-200 typography-16 font-bold">
              <div className="line-clamp-4">
                {message.replace(/\[([a-zA-Z]*?)\]/g, "")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
