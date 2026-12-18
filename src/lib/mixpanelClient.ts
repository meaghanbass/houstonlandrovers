import mixpanel from "mixpanel-browser";

const MIXPANEL_TOKEN = process.env.NEXT_PUBLIC_MIXPANEL_TOKEN;

let mixpanelStarted = false;

export const initMixpanel = () => {
  if (mixpanelStarted) return;
  if (!MIXPANEL_TOKEN) {
    console.warn("Mixpanel token is missing! Check your .env file.");
    return;
  }

  mixpanelStarted = true;
  mixpanel.init(MIXPANEL_TOKEN, {
    autocapture: true,
    record_sessions_percent: 100,
    track_pageview: true,
    persistence: "localStorage",
    record_heatmap_data: true,
  });
};

/** Stop session replay after the public site has already started Mixpanel. */
export function stopAdminRecording() {
  if (!mixpanelStarted) return;
  try {
    mixpanel.stop_session_recording();
  } catch {
    // Recording was not running.
  }
}
