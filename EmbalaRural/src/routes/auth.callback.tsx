import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useServerFn } from "@tanstack/react-start";
import { LoaderCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { claimAdminInvite, claimSupplierInvites } from "@/lib/eco.functions";
import { AppShell } from "@/components/AppShell";

export const Route = createFileRoute("/auth/callback")({
  head: () => ({
    meta: [
      { title: "Confirmando acesso — Embala Rural" },
      { name: "description", content: "Confirmando seu acesso à Embala Rural." },
      { property: "og:title", content: "Confirmando acesso — Embala Rural" },
      { property: "og:description", content: "Confirmando seu acesso à Embala Rural." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthCallback,
});

function AuthCallback() {
  const navigate = useNavigate();
  const claimAdmin = useServerFn(claimAdminInvite);
  const claimSupplier = useServerFn(claimSupplierInvites);
  useEffect(() => {
    let active = true;
    const complete = async () => {
      const { data } = await supabase.auth.getUser();
      if (!data.user) {
        if (active) void navigate({ to: "/auth", replace: true });
        return;
      }
      await Promise.allSettled([claimAdmin(), claimSupplier()]);
      if (active) void navigate({ to: "/conta", replace: true });
    };
    void complete();
    return () => { active = false; };
  }, [claimAdmin, claimSupplier, navigate]);
  return (
    <AppShell hideCompare>
      <div className="flex min-h-[70dvh] items-center justify-center px-6 text-center" role="status">
        <div>
          <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-leaf-deep" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl text-bark">Confirmando seu acesso</h1>
          <p className="mt-2 text-sm text-muted-foreground">Em instantes você verá sua conta.</p>
        </div>
      </div>
    </AppShell>
  );
}
