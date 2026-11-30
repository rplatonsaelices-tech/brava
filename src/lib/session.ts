import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "./supabase/config";
import { createClient } from "./supabase/server";
import { company as demoCompany, currentUser as demoUser } from "./demo-data";

export type Role = "admin" | "equipo" | "alumno";

export type PortalContext = {
  mode: "demo" | "live";
  user: { id: string | null; fullName: string; firstName: string; initials: string; email: string };
  org: { id: string | null; name: string; role: Role; roleLabel: string } | null;
};

const roleLabels: Record<Role, string> = {
  admin: "Administradora",
  equipo: "Equipo",
  alumno: "Alumno/a",
};

function initialsOf(name: string, fallback: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
  return letters || fallback.slice(0, 2).toUpperCase();
}

/**
 * Quién está usando el portal y en qué empresa.
 * Se calcula una sola vez por petición (cache de React).
 */
export const getPortalContext = cache(async (): Promise<PortalContext> => {
  if (!isSupabaseConfigured) {
    return {
      mode: "demo",
      user: {
        id: null,
        fullName: demoUser.name,
        firstName: demoUser.name.split(" ")[0]!,
        initials: demoUser.initials,
        email: "",
      },
      org: { id: null, name: demoCompany.name, role: "admin", roleLabel: demoUser.role },
    };
  }

  const supabase = await createClient();
  const { data: claimsData } = await supabase.auth.getClaims();
  const claims = claimsData?.claims;
  if (!claims) redirect("/acceso");

  const userId = claims.sub;
  const email = (claims.email as string | undefined) ?? "";

  const [{ data: profile }, { data: membership }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", userId).maybeSingle(),
    supabase
      .from("memberships")
      .select("role, organizations(id, name)")
      .eq("user_id", userId)
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
  ]);

  const fullName = profile?.full_name || email.split("@")[0] || "";
  const orgRow = membership?.organizations as unknown as { id: string; name: string } | null;
  const role = (membership?.role as Role | undefined) ?? "equipo";

  return {
    mode: "live",
    user: {
      id: userId,
      fullName,
      firstName: fullName.split(" ")[0] || fullName,
      initials: initialsOf(fullName, email),
      email,
    },
    org: orgRow
      ? { id: orgRow.id, name: orgRow.name, role, roleLabel: roleLabels[role] }
      : null,
  };
});
