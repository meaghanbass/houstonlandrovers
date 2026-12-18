"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { initMixpanel, stopAdminRecording } from "@/lib/mixpanelClient";

export default function MixpanelProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");

  useEffect(() => {
    if (isAdmin) {
      stopAdminRecording();
      return;
    }

    initMixpanel();
  }, [isAdmin]);

  return <>{children}</>;
}
