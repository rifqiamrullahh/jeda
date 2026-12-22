import { useState, useEffect } from "react";
import { Bell } from "lucide-react";

export function useReminder(ready, account, habits) {
  const [port, connect] = useState(null);
  useEffect(() => {
    function accept(e) {
      if (e.data === "jeda:android:1" && e.ports.length === 1 && !e.source)
        connect(e.ports[0]);
    }
    window.addEventListener("message", accept);
    return () => window.removeEventListener("message", accept);
  }, []);
  useEffect(() => {
    if (!port || !ready) return;
    port.postMessage(
      JSON.stringify({
        account: account || "",
        items: account
          ? habits.map((h) => ({
              name: h.name,
              start: h.events.find((e) => e.type === "reset")?.at ?? h.start,
            }))
          : [],
      }),
    );
  }, [port, ready, account, habits]);
  return port;
}
export function ReminderButton({ port }) {
  if (!port) return null;
  return (
    <button
      type="button"
      className="wide soft"
      onClick={() => port.postMessage("settings")}
    >
      <Bell />
      Notifikasi pagi
    </button>
  );
}
