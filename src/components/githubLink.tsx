export const GitHubLink = () => {
  return (
    <div className="absolute right-0 z-10 m-24">
      <a
        draggable={false}
        href="https://github.com/pixiv/local-chat-vrm"
        rel="noopener noreferrer"
        target="_blank"
      >
        <div className="p-8 rounded-16 border border-white/15 bg-slate-900/80 hover:bg-slate-800 flex backdrop-blur">
          <img
            alt="https://github.com/pixiv/local-chat-vrm"
            height={24}
            width={24}
            src={"./github-mark-white.svg"}
          ></img>
          <div className="mx-4 text-white font-bold">Source</div>
        </div>
      </a>
    </div>
  );
};
