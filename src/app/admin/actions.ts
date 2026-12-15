"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { COOKIE, COOKIE_MAX_AGE, adminPassword, isAdmin, safeEqual, tokenFor } from "@/lib/analytics/auth";
import { ensureSchema, sql } from "@/lib/analytics/db";
import { isChannel } from "@/lib/analytics/channels";
import { SETTING_AVG_TICKET } from "@/lib/analytics/report";

const str = (fd: FormData, k: string, max = 200) => {
  const v = fd.get(k);
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
};
const back = (fd: FormData) => {
  const p = str(fd, "p", 10);
  const tab = str(fd, "tab", 20);
  const q = new URLSearchParams();
  if (tab && /^[a-z]+$/.test(tab)) q.set("tab", tab);
  if (p && /^[a-z0-9]+$/.test(p)) q.set("p", p);
  return q.size ? `/admin?${q}` : "/admin";
};

export async function login(fd: FormData) {
  const pw = adminPassword();
  const given = str(fd, "password", 200) ?? "";
  if (!pw || !safeEqual(tokenFor(given), tokenFor(pw))) redirect("/admin?error=1");
  (await cookies()).set(COOKIE, tokenFor(pw), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: COOKIE_MAX_AGE,
  });
  redirect("/admin");
}

export async function logout() {
  (await cookies()).delete({ name: COOKIE, path: "/admin" });
  redirect("/admin");
}

async function guard() {
  if (!(await isAdmin())) redirect("/admin");
  await ensureSchema();
  return sql();
}

const monthOf = (fd: FormData) => {
  const m = str(fd, "month", 7);
  return m && /^\d{4}-\d{2}$/.test(m) ? `${m}-01` : null;
};
const num = (fd: FormData, k: string) => {
  const v = str(fd, k, 20)?.replace(/\s/g, "").replace(",", ".");
  const x = v ? Number(v) : NaN;
  return Number.isFinite(x) && x >= 0 && x < 1e9 ? x : null;
};

export async function addSpend(fd: FormData) {
  const db = await guard();
  const month = monthOf(fd);
  const channel = str(fd, "channel", 40);
  const amount = num(fd, "amount");
  if (month && channel && isChannel(channel) && amount !== null) {
    await db`insert into bv_spend (month, channel, campaign, amount, note)
             values (${month}, ${channel}, ${str(fd, "campaign")}, ${amount}, ${str(fd, "note")})`;
  }
  revalidatePath("/admin");
  redirect(back(fd));
}

export async function deleteSpend(fd: FormData) {
  const db = await guard();
  const id = Number(str(fd, "id", 20));
  if (Number.isInteger(id)) await db`delete from bv_spend where id = ${id}`;
  revalidatePath("/admin");
  redirect(back(fd));
}

export async function addResult(fd: FormData) {
  const db = await guard();
  const month = monthOf(fd);
  const channel = str(fd, "channel", 40);
  const bookings = num(fd, "bookings");
  if (month && channel && isChannel(channel) && bookings !== null) {
    await db`insert into bv_results (month, channel, bookings, revenue, note)
             values (${month}, ${channel}, ${Math.round(bookings)}, ${num(fd, "revenue")}, ${str(fd, "note")})`;
  }
  revalidatePath("/admin");
  redirect(back(fd));
}

export async function deleteResult(fd: FormData) {
  const db = await guard();
  const id = Number(str(fd, "id", 20));
  if (Number.isInteger(id)) await db`delete from bv_results where id = ${id}`;
  revalidatePath("/admin");
  redirect(back(fd));
}

export async function setAvgTicket(fd: FormData) {
  const db = await guard();
  const v = num(fd, "avg");
  if (v !== null) {
    await db`insert into bv_settings (key, value) values (${SETTING_AVG_TICKET}, ${String(v)})
             on conflict (key) do update set value = excluded.value`;
  }
  revalidatePath("/admin");
  redirect(back(fd));
}
