export const Meta = () => {
  const title = "LocalChatVRM - LM Studio Edition";
  const description =
    "Chat with a 3D VRM character in your browser using LM Studio API, microphone input, and speech synthesis.";
  const imageUrl = "https://pixiv.github.io/ChatVRM/ogp.png";

  return (
    <>
      <title>{title}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={imageUrl} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />
    </>
  );
};
