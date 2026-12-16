export type YouTubeChannelInfo = {
    id: string;
    title: string;
};

export type YouTubeConnectionStatus =
    | {
          connected: true;
          channel: YouTubeChannelInfo;
      }
    | {
          connected: false;
          channel: null;
      };

export type DisconnectYouTubeResponse = YouTubeConnectionStatus & {
    message: string;
};
