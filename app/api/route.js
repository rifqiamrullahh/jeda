import { neon } from "@neondatabase/serverless";
import { NextResponse } from "next/server";
import { scrypt, randomBytes, createHash, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
const digest = (x) => createHash("sha256").update(x).digest("hex");
const reply = (data, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } });
const error = (error, status = 400) => reply({ error }, status);
export async function POST(req) {
  if (
    req.headers.get("origin") !==
      new URL(
        process.env.APP_ORIGIN ||
          req.nextUrl.protocol + "//" + req.headers.get("host"),
      ).origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return error("Asal permintaan tidak sesuai.", 403);
  try {
    let { action, email, password, state, version, account } = await req.json();
    const token = req.cookies.get("jeda")?.value;
    if (action === "read" && !token) return reply({});
    const sql = neon(process.env.DATABASE_URL);
    const hash = digest(token || "");
    if (action === "logout") {
      await sql`delete from jeda_sessions where token_hash=${hash}`;
      const res = reply({});
      res.cookies.delete("jeda");
      return res;
    }
    if (action === "read" || action === "save") {
      const [user] =
        await sql`select id,email,state,version from jeda_users u join jeda_sessions s on u.id=s.uid where token_hash=${hash} and expires>now()`;
      if (action === "read") return reply(user || {});
      if (!user || user.id !== account)
        return error("Sesi berubah. Muat ulang halaman.", 401);
      const invalidHabit = (state) =>
        !state ||
        typeof state.name !== "string" ||
        !state.name.trim() ||
        state.name.length > 60 ||
        !Number.isInteger(state.goal) ||
        state.goal < 1 ||
        state.goal > 3650 ||
        !Number.isSafeInteger(state.start) ||
        !Array.isArray(state.events) ||
        !state.events.every(
          (e) =>
            Number.isSafeInteger(e.at) &&
            ["check", "reset", "urge"].includes(e.type) &&
            typeof e.note === "string" &&
            typeof e.task === "string" &&
            e.task.length <= 100 &&
            (e.type !== "reset" || !!e.task.trim()),
        ) ||
        typeof state.task !== "string" ||
        !state.task.trim() ||
        state.task.length > 100;
      const list = state?.habits;
      const previous =
        user.state?.habits ?? (user.state ? [{ id: "original" }] : []);
      if (
        !Array.isArray(list) ||
        !list.length ||
        list.some(
          (h) =>
            invalidHabit(h) ||
            typeof h.id !== "string" ||
            !h.id ||
            h.id.length > 64,
        ) ||
        new Set(list.map((h) => h.id)).size !== list.length ||
        new Set(list.map((h) => h.name.trim().toLocaleLowerCase("id-ID")))
          .size !== list.length ||
        previous.some((old) => !list.some((h) => h.id === old.id)) ||
        JSON.stringify(state).length > 1000000
      )
        return error("Data tidak valid atau terlalu besar.");
      const [row] =
        await sql`update jeda_users set state=${JSON.stringify(state)}::jsonb,version=version+1 where id=${user.id} and version=${version} returning version`;
      return row
        ? reply(row)
        : error("Data telah berubah. Muat ulang sebelum melanjutkan.", 409);
    }
    if (
      !["login", "register"].includes(action) ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      password.length < 10 ||
      password.length > 128
    )
      return error("Gunakan 10–128 karakter untuk kata sandi.");
    email = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
      return error("Periksa alamat email.");
    const [rate] =
      await sql`insert into jeda_limits as l values(${digest(email)},1,now()+interval '10 minutes') on conflict(key) do update set attempts=case when l.until_at<now() then 1 else l.attempts+1 end,until_at=case when l.until_at<now() then excluded.until_at else l.until_at end returning attempts`;
    if (rate.attempts > 12) return error("Coba lagi dalam 10 menit.", 429);
    let [user] = await sql`select * from jeda_users where email=${email}`;
    const salt =
      user?.password_hash.split(".")[0] || randomBytes(16).toString("hex");
    const key = await promisify(scrypt)(password, salt, 64, {
      N: 131072,
      r: 8,
      p: 1,
      maxmem: 192 * 1024 * 1024,
    });
    if (action === "register") {
      [user] =
        await sql`insert into jeda_users(email,password_hash) values(${email},${salt + "." + key.toString("hex")}) on conflict do nothing returning *`;
      if (!user)
        return error("Pendaftaran gagal. Coba masuk dengan email ini.");
    } else if (
      !user ||
      !timingSafeEqual(
        key,
        Buffer.from(user.password_hash.split(".")[1], "hex"),
      )
    )
      return error("Email atau kata sandi salah.", 401);
    const sid = randomBytes(32).toString("hex");
    await sql`insert into jeda_sessions(token_hash,uid) values(${digest(sid)},${user.id})`;
    const res = reply({
      id: user.id,
      email,
      state: user.state,
      version: user.version,
    });
    res.cookies.set("jeda", sid, {
      httpOnly: true,
      secure:
        req.nextUrl.protocol === "https:" ||
        req.headers.get("x-forwarded-proto") === "https",
      sameSite: "lax",
      maxAge: 2592000,
      path: "/",
    });
    return res;
  } catch {
    return error("Koneksi gagal. Coba lagi sebentar.", 503);
  }
}
