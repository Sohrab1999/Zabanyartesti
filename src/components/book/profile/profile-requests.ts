export interface ProfilePatchUser {
  avatar: string | null;
  grade: string | null;
}

export async function registerAccountRequest(payload: {
  username: string;
  pin: string;
  grade: string;
  avatar: string;
}): Promise<{ ok: boolean; error?: string }> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const j = (await res.json().catch(() => null)) as { error?: string } | null;
  return { ok: res.ok, error: j?.error };
}

export async function patchProfileRequest(payload: {
  avatar?: string;
  grade?: string;
}): Promise<{ ok: boolean; user?: ProfilePatchUser }> {
  const res = await fetch("/api/profile", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) return { ok: false };
  const j = (await res.json().catch(() => null)) as { user?: ProfilePatchUser } | null;
  return j?.user ? { ok: true, user: j.user } : { ok: false };
}
