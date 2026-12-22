"use client";
import { Garden, Preview } from "./Tree";
import { useEffect, useState, useRef } from "react";
import {
  Waves,
  LayoutGrid,
  History,
  Settings2,
  ChevronDown,
  LogIn,
  Flame,
  Wind,
  RotateCcw,
  Check,
  CalendarCheck,
  Dumbbell,
  ArrowRight,
  Target,
  Trophy,
  ShieldCheck,
  ChevronRight,
  X,
  Pencil,
  UserRound,
  Smartphone,
  Sunrise,
  CheckCircle2,
} from "lucide-react";
const day = 86400000,
  tasks = [
    "Push-up 20 kali",
    "Jalan santai 5 menit",
    "Tulis 3 pemicu dan solusinya",
    "Rapikan meja 5 menit",
    "Simpan ponsel selama 15 menit",
  ];
const pad = (n) => String(n).padStart(2, "0");
function local(t) {
  let d = new Date(t);
  return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
}
const format = (t, opt = { dateStyle: "medium", timeStyle: "short" }) =>
  new Date(t).toLocaleString("id-ID", opt);
const event = (type, at, note = "", task = "") => ({
  type,
  at,
  note,
  task,
  done: false,
});
function example() {
  let n = Date.now();
  return {
    name: "Media sosial",
    task: tasks[0],
    goal: 30,
    start: n - day * 12 - 29761000,
    events: [1, 2, 3, 4, 5, 6].map((i) => event("check", n - i * day)),
  };
}
async function api(data) {
  const res = await fetch("/api", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw Error(json.error);
  return json;
}
const labels = {
  check: "Check-in harian",
  reset: "Relapse",
  urge: "Dorongan terlewati",
};
function TaskPicker({ value }) {
  const [choice, select] = useState(tasks.includes(value) ? value : "custom");
  return (
    <>
      <label>
        Konsekuensi
        <select
          name={choice === "custom" ? undefined : "task"}
          value={choice}
          onChange={(e) => select(e.target.value)}
        >
          {tasks.map((t) => (
            <option key={t}>{t}</option>
          ))}
          <option value="custom">Tulis sendiri…</option>
        </select>
      </label>
      {choice === "custom" && (
        <label>
          Tugas khusus
          <input
            required
            name="task"
            maxLength={100}
            defaultValue={tasks.includes(value) ? "" : value}
            placeholder="Misalnya, baca buku 10 halaman"
          />
        </label>
      )}
    </>
  );
}
function Modal({ title, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    let d = ref.current;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      aria-label={title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <div className="row">
        <h2>{title}</h2>
        <button aria-label="Tutup" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export default function Home() {
  const [broken, breakTree] = useState(null);
  useEffect(() => {
    if (!broken) return;
    const t = setTimeout(() => breakTree(null), 2450);
    return () => clearTimeout(t);
  }, [broken]);
  const [now, time] = useState(0),
    [user, setUser] = useState({}),
    [data, set] = useState(null),
    [modal, open] = useState(""),
    [busy, lock] = useState(false),
    [error, fail] = useState(""),
    [end, timer] = useState(0),
    [page, go] = useState(0),
    [ready, init] = useState(false);
  useEffect(() => {
    time(Date.now());
    let t = setInterval(() => time(Date.now()), 1000);
    api({ action: "read" })
      .then((u) => {
        breakTree(null);
        setUser(u);
        set(
          u.id
            ? u.state
            : JSON.parse(localStorage.getItem("jeda-example") || "null") ||
                example(),
        );
        init(true);
      })
      .catch(() => fail("Gagal memuat sesi. Muat ulang halaman."));
    return () => clearInterval(t);
  }, []);
  if (!ready) return <main>{error || "Memuat Jeda…"}</main>;
  const fresh = !data,
    d = data || { name: "", start: now, goal: 30, events: [], task: tasks[0] },
    events = d.events;
  const resets = events.filter((e) => e.type === "reset"),
    start = resets[0]?.at || d.start;
  const secs = Math.max(0, Math.floor((now - start) / 1000)),
    days = Math.floor(secs / 86400),
    pct = Math.min(100, Math.floor(secs / 864 / d.goal));
  const progress = Math.min(1, secs / 86400 / d.goal);
  const best = resets.reduce(
    (b, e, i) =>
      Math.max(b, Math.floor((e.at - (resets[i + 1]?.at || d.start)) / day)),
    days,
  );
  const today = local(now),
    checked = events.some((e) => e.type === "check" && local(e.at) === today);
  const pending = resets.find((e) => !e.done);
  const week = Array.from({ length: 7 }, (_, i) => {
    let date = new Date(now);
    date.setDate(date.getDate() - 6 + i);
    return date;
  });
  function show(m) {
    if (!busy) {
      fail("");
      open(m);
      if (m === "Jeda sejenak") timer(Date.now() + 60000);
    }
  }
  async function run(fn) {
    if (busy) return;
    lock(true);
    fail("");
    try {
      await fn();
    } catch (e) {
      fail(e.message || "Gagal menyimpan");
    } finally {
      lock(false);
    }
  }
  function save(next) {
    return run(async () => {
      if (user.id) {
        let r = await api({
          action: "save",
          state: next,
          account: user.id,
          version: user.version,
        });
        setUser({ ...user, version: r.version });
      } else localStorage.setItem("jeda-example", JSON.stringify(next));
      if (
        next.events.length > events.length &&
        next.events[0]?.type === "reset"
      )
        breakTree({ progress });
      set(next);
      open("");
      time(Date.now());
    });
  }
  function log(type, note, task) {
    return save({
      ...d,
      events: [event(type, Date.now(), note, task), ...events],
    });
  }
  function auth(action, fields) {
    run(async () => {
      let u = await api({ action, ...fields });
      breakTree(null);
      setUser(u);
      set(
        u.id
          ? u.state
          : JSON.parse(localStorage.getItem("jeda-example") || "null") ||
              example(),
      );
      open("");
      go(0);
    });
  }
  const settings = fresh ? "Mulai perjalanan" : "Pengaturan";
  const remaining = Math.max(0, Math.ceil((end - now) / 1000));
  const taskSelect = (value) => <TaskPicker value={value} />;
  const submit = (fn) => (e) => {
    e.preventDefault();
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    if ("task" in fields && !(fields.task = fields.task.trim()))
      return fail("Isi tugas khusus terlebih dahulu.");
    fn(fields);
  };
  const warning = error && <p role="alert">{error}</p>;
  const login = modal === "Masuk",
    dialog = fresh ? settings : modal;
  const edit = () => show(settings);
  return (
    <>
      <header>
        <div className="bar">
          <button className="logo" onClick={() => go(0)}>
            <Waves />
            Jeda
          </button>
          <nav>
            {[LayoutGrid, History, Settings2].map((I, i) => (
              <button
                key={i}
                className={page === i ? "active" : ""}
                onClick={() => (i === 2 ? edit() : go(i))}
              >
                <I />
                {["Beranda", "Riwayat", "Pengaturan"][i]}
              </button>
            ))}
          </nav>
          <button
            className="account"
            onClick={() => show(user.id ? "Akun saya" : "Masuk")}
          >
            {user.id ? <UserRound /> : <LogIn />}
            {user.id ? "Akun saya" : "Masuk"}
          </button>
        </div>
      </header>
      <main>
        <div className="row heading">
          <div>
            <h1>{page ? "Riwayat" : "Progres saya"}</h1>
            {!user.id && <small className="example">Mode contoh</small>}
          </div>
          <button className="habit" onClick={edit}>
            <Smartphone />
            <span>{d.name || "Pilih kebiasaan"}</span>
            <ChevronDown />
          </button>
        </div>
        {!dialog && warning}
        {pending && (
          <button
            className="pending row"
            onClick={() => show("Selesaikan konsekuensi")}
          >
            Tugas menunggu · {pending.task}
            <ArrowRight />
          </button>
        )}
        {page === 0 ? (
          <>
            <section className="hero">
              <Garden
                progress={progress}
                broken={broken?.progress}
                onClick={() => show("Pertumbuhan pohon")}
              />
              <div className="eyebrow">
                <Flame />
                Waktu tanpa relapse
              </div>
              <div className="clock">
                {[
                  days,
                  Math.floor(secs / 3600) % 24,
                  Math.floor(secs / 60) % 60,
                  secs % 60,
                ].map((v, i) => (
                  <div key={i}>
                    {pad(v)}
                    <small>{["Hari", "Jam", "Menit", "Detik"][i]}</small>
                  </div>
                ))}
              </div>
              <div className="progress">
                <div className="row">
                  <span>
                    <Target /> Target {d.goal} hari
                  </span>
                  <b>{pct === 100 ? "Tercapai!" : pct + "%"}</b>
                </div>
                <div className="track">
                  <div style={{ width: pct + "%" }} />
                </div>
              </div>
              <div className="actions">
                <button
                  className="primary"
                  onClick={() => show("Jeda sejenak")}
                >
                  <Wind />
                  Tahan dorongan
                </button>
                <button className="soft" onClick={() => show("Catat relapse")}>
                  <RotateCcw />
                  Catat relapse
                </button>
              </div>
            </section>
            <div className="grid">
              <section>
                <div className="row">
                  <h2>
                    <CalendarCheck />
                    Check-in harian
                  </h2>
                  <button aria-label="Buka riwayat" onClick={() => go(1)}>
                    Riwayat
                    <ChevronRight />
                  </button>
                </div>
                <div className="week">
                  {week.map((date, i) => {
                    const ev = events.filter(
                        (e) => local(e.at) === local(date),
                      ),
                      reset = ev.some((e) => e.type === "reset"),
                      ok = ev.some((e) => e.type === "check");
                    return (
                      <div key={i} className={i === 6 ? "today" : ""}>
                        {format(date, { weekday: "short" })}
                        <span
                          aria-label={
                            reset
                              ? "Relapse"
                              : ok
                                ? "Sudah check-in"
                                : "Belum check-in"
                          }
                          className={reset ? "reset" : ok ? "ok" : ""}
                        >
                          {reset ? (
                            <RotateCcw />
                          ) : ok ? (
                            <Check />
                          ) : (
                            date.getDate()
                          )}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <button
                  className="wide tint"
                  disabled={checked || busy}
                  onClick={() => show("Check-in harian")}
                >
                  <CheckCircle2 />
                  {checked ? "Sudah check-in hari ini" : "Check-in hari ini"}
                </button>
              </section>
              <section>
                <div className="row">
                  <h2>
                    <ShieldCheck />
                    Konsekuensi
                  </h2>
                  <button onClick={edit}>
                    <Pencil />
                    Ubah
                  </button>
                </div>
                <div className="task">
                  <i>
                    <Dumbbell />
                  </i>
                  <div>
                    <strong>{pending?.task || d.task}</strong>
                    <small>
                      {pending
                        ? "Menunggu diselesaikan"
                        : "Setiap kali relapse"}
                    </small>
                  </div>
                </div>
                <button
                  className="wide soft"
                  onClick={() =>
                    show(
                      pending ? "Selesaikan konsekuensi" : "Detail konsekuensi",
                    )
                  }
                >
                  {pending ? "Selesaikan tugas" : "Detail konsekuensi"}
                  <ArrowRight />
                </button>
              </section>
            </div>
            <section className="stats">
              <span>
                <Trophy />
                Rekor <b>{best} hari</b>
              </span>
              <span>
                <Wind />
                Dorongan terlewati{" "}
                <b>{events.filter((e) => e.type === "urge").length}</b>
              </span>
              <span>
                <RotateCcw />
                Relapse <b>{resets.length}</b>
              </span>
            </section>
          </>
        ) : (
          <section>
            {events.map((e, i) => (
              <article key={i}>
                <strong>{labels[e.type]}</strong>
                <small>{format(e.at)}</small>
                {e.note && <p>{e.note}</p>}
                {e.task && (
                  <p>
                    {e.task} · {e.done ? "Selesai" : "Menunggu"}
                  </p>
                )}
              </article>
            ))}
            <article>Mulai · {format(d.start)}</article>
          </section>
        )}
        {!user.id && (
          <button className="demo" onClick={() => show("Daftar")}>
            Mode contoh · Daftar untuk memulai progres pribadi <ArrowRight />
          </button>
        )}
      </main>
      {dialog && (
        <Modal title={dialog} close={() => (fresh ? auth("logout") : show(""))}>
          {dialog === "Pertumbuhan pohon" && (
            <Preview progress={progress} goal={d.goal} />
          )}
          {dialog === settings && (
            <form
              onSubmit={submit((f) => {
                if (!f.name.trim()) return fail("Isi nama kebiasaan.");
                const start = fresh ? new Date(f.start).getTime() : d.start;
                if (!Number.isFinite(start) || start > Date.now())
                  return fail("Waktu mulai belum boleh di masa depan.");
                save({
                  ...d,
                  start,
                  name: f.name.trim(),
                  goal: Number(f.goal),
                  task: f.task,
                });
              })}
            >
              <label>
                Kebiasaan yang ingin dihentikan
                <input
                  name="name"
                  required
                  maxLength="60"
                  defaultValue={d.name}
                  placeholder="Misalnya, bermain gim"
                />
              </label>
              {fresh ? (
                <label>
                  Mulai sejak
                  <input
                    required
                    name="start"
                    type="datetime-local"
                    defaultValue={
                      today +
                      "T" +
                      pad(new Date(now).getHours()) +
                      ":" +
                      pad(new Date(now).getMinutes())
                    }
                  />
                </label>
              ) : (
                <small>
                  Mengubah nama tetap mempertahankan seluruh riwayat.
                </small>
              )}
              <label>
                Target (hari)
                <input
                  type="number"
                  required
                  name="goal"
                  defaultValue={d.goal}
                  min="1"
                  max="3650"
                />
              </label>
              {taskSelect(d.task)}
              <button disabled={busy} className="primary">
                Simpan
              </button>
            </form>
          )}
          {(login || dialog === "Daftar") && (
            <form
              onSubmit={submit((f) => auth(login ? "login" : "register", f))}
            >
              <p>
                {login
                  ? "Lanjutkan progres pribadi Anda."
                  : "Akun baru dimulai tanpa data contoh."}
              </p>
              <label>
                Email
                <input
                  name="email"
                  required
                  type="email"
                  autoComplete="email"
                />
              </label>
              <label>
                Kata sandi
                <input
                  name="password"
                  type="password"
                  required
                  minLength="10"
                  maxLength="128"
                  placeholder="Minimal 10 karakter"
                  autoComplete={login ? "current-password" : "new-password"}
                />
              </label>
              <button disabled={busy} className="primary">
                {dialog}
              </button>
              <button
                type="button"
                onClick={() => show(login ? "Daftar" : "Masuk")}
              >
                {login ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
              </button>
            </form>
          )}
          {dialog === "Akun saya" && (
            <>
              <p>{user.email}</p>
              <button
                className="soft wide"
                disabled={busy}
                onClick={() => auth("logout")}
              >
                Keluar
              </button>
            </>
          )}
          {dialog === "Jeda sejenak" && (
            <>
              <p>
                Jauhkan pemicunya sebentar. Tarik dan hembuskan napas dengan
                nyaman.
              </p>
              <div className="timer">
                {remaining
                  ? "0" + Math.floor(remaining / 60) + ":" + pad(remaining % 60)
                  : "Bagaimana sekarang?"}
              </div>
              <button
                className="primary wide"
                disabled={busy}
                onClick={() => log("urge")}
              >
                Dorongan sudah lewat
              </button>
              <button className="wide" onClick={() => show("Jeda sejenak")}>
                Ulangi satu menit
              </button>
            </>
          )}
          {["Check-in harian", "Catat relapse"].includes(dialog) && (
            <form
              onSubmit={submit((f) =>
                log(
                  dialog === "Catat relapse" ? "reset" : "check",
                  f.note,
                  f.task,
                ),
              )}
            >
              {dialog === "Catat relapse" ? (
                <>
                  <p>
                    Pohon akan runtuh dan tunas baru muncul. Hitungan dimulai
                    dari nol. Rekor dan riwayat tetap tersimpan.
                  </p>
                  {taskSelect(d.task)}
                  <small>
                    Pilih yang nyaman untuk kondisi Anda. Tugas dapat diganti
                    kapan saja.
                  </small>
                </>
              ) : (
                <p>Apa yang membantu Anda bertahan hari ini?</p>
              )}
              <label>
                {dialog === "Catat relapse" ? "Pemicu" : "Catatan"} (opsional)
                <textarea name="note" maxLength="500" />
              </label>
              <button disabled={busy} className="primary">
                {dialog === "Catat relapse"
                  ? "Konfirmasi relapse"
                  : "Simpan check-in"}
              </button>
            </form>
          )}
          {dialog === "Detail konsekuensi" && (
            <>
              <h3>{d.task}</h3>
              <p>
                Setelah mencatat relapse, tugas akan muncul di beranda sampai
                ditandai selesai. Anda bisa menggantinya dengan kegiatan
                nonfisik.
              </p>
              <button className="primary wide" onClick={edit}>
                Ubah konsekuensi
              </button>
            </>
          )}
          {dialog === "Selesaikan konsekuensi" && pending && (
            <>
              <h3>{pending.task}</h3>
              <p>
                Pilih tugas lain jika terasa berat. Tidak perlu memaksakan diri.
              </p>
              <form
                onSubmit={submit((f) =>
                  save({
                    ...d,
                    events: events.map((e) =>
                      e === pending ? { ...e, task: f.task } : e,
                    ),
                  }),
                )}
              >
                {taskSelect(pending.task)}
                <button className="soft" disabled={busy}>
                  Ganti tugas
                </button>
              </form>
              <button
                disabled={busy}
                className="wide primary"
                onClick={() =>
                  save({
                    ...d,
                    events: events.map((e) =>
                      e === pending ? { ...e, done: true } : e,
                    ),
                  })
                }
              >
                Saya selesai · {pending.task}
              </button>
            </>
          )}
          {warning}
        </Modal>
      )}
    </>
  );
}
