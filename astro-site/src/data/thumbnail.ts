/** The still for a YouTube link, so a card can show a video without loading a player. */
function youtubeStill(url: string): string | undefined {
  const id = url.match(/(?:youtu\.be\/|[?&]v=|\/(?:embed|shorts|live)\/)([\w-]{11})/)?.[1];
  return id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}

/** YouTube stills are 4:3 with black bars above and below the picture. */
export const hasBars = (src?: string) => src?.startsWith("https://i.ytimg.com/") ?? false;

export const thumbnail = (data: { image?: string; youtubeUrl?: string }) =>
  data.image ?? (data.youtubeUrl && youtubeStill(data.youtubeUrl));
