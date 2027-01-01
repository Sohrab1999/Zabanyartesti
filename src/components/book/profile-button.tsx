"use client";

import { lazy, Suspense, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { useUserName } from "@/lib/name-store";
import { ProfileTriggerButtons } from "./profile/profile-trigger";

const LazyProfileDialogBody = lazy(() => import("./profile/profile-dialog-body"));

export function ProfileButton() {
  const { data: session, status, update } = useSession();
  const user = session?.user;
  const name = useUserName();
  const [open, setOpen] = useState(false);

  // درخواست بازشدن دیالوگ حساب از عمق درخت (مثل کارت ورود یادداشت واژه — فاز ۱۰)
  useEffect(() => {
    function onOpenProfile() {
      setOpen(true);
    }
    window.addEventListener("visionone:open-profile", onOpenProfile);
    return () => window.removeEventListener("visionone:open-profile", onOpenProfile);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <ProfileTriggerButtons
        user={user}
        name={name}
        onOpenMobile={() => setOpen(true)}
      />
      {open && (
        <DialogContent className="sm:max-w-sm max-h-[85vh] overflow-y-auto">
          <Suspense
            fallback={
              <div className="space-y-3 py-6" aria-busy="true">
                <div className="h-6 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-10 w-full animate-pulse rounded-xl bg-muted" />
                <div className="grid grid-cols-2 gap-2">
                  <div className="h-14 animate-pulse rounded-xl bg-muted" />
                  <div className="h-14 animate-pulse rounded-xl bg-muted" />
                </div>
              </div>
            }
          >
            <LazyProfileDialogBody
              key={name}
              name={name}
              status={status}
              user={user}
              updateSession={update}
              onClose={() => setOpen(false)}
            />
          </Suspense>
        </DialogContent>
      )}
    </Dialog>
  );
}
