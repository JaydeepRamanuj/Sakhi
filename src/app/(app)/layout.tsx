"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { motion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Blobs } from "@/components/layout/blobs";
import { BottomNav } from "@/components/layout/bottom-nav";
import { Mochi } from "@/components/mochi/mochi";
import { db } from "@/lib/db/schema";

export default function AppLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  // undefined = still loading, null = no settings yet (first launch)
  const settings = useLiveQuery(async () => (await db.settings.get("app")) ?? null, []);
  const needsOnboarding = settings === null || (settings && !settings.onboarded);

  useEffect(() => {
    if (!needsOnboarding) return;
    // Next keeps visited routes alive while hidden, so this value can be stale when the
    // route becomes visible again: confirm with the database before redirecting.
    let alive = true;
    db.settings.get("app").then((s) => {
      if (alive && !s?.onboarded) router.replace("/onboarding");
    });
    return () => {
      alive = false;
    };
  }, [needsOnboarding, router]);

  return (
    <>
      <Blobs />
      {settings === undefined || needsOnboarding ? (
        <div className="flex min-h-dvh items-center justify-center">
          <Mochi mood="sleepy" size={96} />
        </div>
      ) : (
        <>
          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="pt-safe mx-auto w-full max-w-[440px] px-4 pb-36"
          >
            {children}
          </motion.main>
          <BottomNav />
        </>
      )}
    </>
  );
}
