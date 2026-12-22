import { memo, useState, useId } from "react";
import { ChevronRight } from "lucide-react";
const stages = [
  "Tunas",
  "Pohon kecil",
  "Pohon muda",
  "Pohon rimbun",
  "Pohon berbunga",
];
const ages = [0, 1, 7, 21, 45];
const phase = (days) => ages.findLastIndex((age) => days >= age);
const clusters = [
  [0, -122, 1, 0],
  [-47, -96, 0.85, 1],
  [46, -100, 0.88, 1],
  [-20, -146, 0.87, 2],
  [20, -137, 0.85, 2],
  [-74, -119, 0.63, 3],
  [74, -124, 0.62, 3],
  [0, -164, 0.7, 3],
];
function Crown({ index, level, uid }) {
  const [x, y, s] = clusters[index];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g
        className="bough"
        style={{
          "--x": x * 1.2 + 18 + "px",
          "--y": -y + 45 + "px",
          "--delay": index * 45 + "ms",
        }}
      >
        <g className="sway" style={{ animationDelay: -index * 1.2 + "s" }}>
          <ellipse rx="42" ry="29" fill={"url(#" + uid + "canopy)"} />
          {Array.from({ length: 38 }, (_, i) => {
            const a = i * 2.4,
              r = Math.sqrt((i + 1) / 38),
              u = 38 * r * Math.cos(a),
              v = 26 * r * Math.sin(a);
            return (
              <path
                key={i}
                d="M-10 0 Q-3 -13 12 0 Q-3 12 -10 0"
                transform={`translate(${u} ${v}) rotate(${Math.sin(i * 8) * 43})`}
                fill={
                  ["#086859", "#12a875", "#35d888", "#8bf29d", "#ceff9a"][
                    Math.min(4, Math.floor((30 - v) / 17) + (i % 2))
                  ]
                }
              />
            );
          })}
          {level === 4 &&
            [
              [-19, -11],
              [18, 4],
              [-6, 10],
              [9, -14],
            ].map(([x, y]) => (
              <g key={x} transform={`translate(${x} ${y})`}>
                {[0, 72, 144, 216, 288].map((a) => (
                  <circle
                    key={a}
                    transform={`rotate(${a})`}
                    cy="-3"
                    r="2.6"
                    fill="#ffb5cb"
                  />
                ))}
                <circle r="2" fill="#ffe781" />
              </g>
            ))}
        </g>
      </g>
    </g>
  );
}
const Plant = memo(function Plant({ progress, uid }) {
  const level = phase(progress),
    size = 0.45 + 0.55 * Math.sqrt(progress / (progress + 12));
  return (
    <g transform={`scale(${size})`}>
      <g className="wood">
        <path
          fill={"url(#" + uid + "wood)"}
          d="M-34 1C-6 -7 2 -40 -11 -62 Q-16 -74 -50 -100 Q-14 -84 -8 -77 Q-5 -98 -15 -126 Q2 -107 1 -83 Q33 -90 54 -118 Q41 -83 2 -71 C21 -46 -9 -9 33 1Z"
        />
        <path
          fill="none"
          stroke="#eda970"
          strokeWidth="2"
          d="M-18 0 Q10 -33 -6 -68 L-29 -89"
        />
      </g>
      {level === 0 ? (
        <g
          className="bough"
          style={{ "--x": "20px", "--y": "160px", "--delay": "0ms" }}
        >
          <g className="sway">
            <path
              fill="#7cf4a6"
              d="M-6 -109Q-55 -107 -67 -158 Q-8 -158 -6 -109"
            />
            <path
              fill="#c7fc83"
              d="M-9 -118Q-10 -174 52 -181 Q51 -129 -9 -118"
            />
            <path
              stroke="#2aa478"
              fill="none"
              strokeWidth="3"
              d="M-53 -146L-6 -108L37 -166"
            />
          </g>
        </g>
      ) : (
        clusters.map(
          (c, i) =>
            c[3] <= level && (
              <Crown uid={uid} index={i} level={level} key={i} />
            ),
        )
      )}
    </g>
  );
});
export function Tree({ progress, broken }) {
  const uid = useId();
  return (
    <svg
      viewBox="0 0 300 255"
      aria-hidden="true"
      className={"tree " + (broken != null ? "rebirth" : "")}
    >
      <defs>
        <linearGradient id={uid + "canopy"} x2="0" y2="1">
          <stop stopColor="#77f1a3" />
          <stop offset="1" stopColor="#046459" />
        </linearGradient>
        <linearGradient id={uid + "wood"}>
          <stop stopColor="#844844" />
          <stop offset=".65" stopColor="#bd7751" />
          <stop offset="1" stopColor="#ffcc86" />
        </linearGradient>
        <radialGradient id={uid + "halo"}>
          <stop stopColor="#5cfab3" stopOpacity=".45" />
          <stop offset="1" stopColor="#4affa2" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="150" cy="130" r="125" fill={"url(#" + uid + "halo)"} />
      <g transform="translate(150 208)">
        <path
          fill="#102638"
          d="M-96 4L-65 -6L-18 -12L44 -7L87 3L65 20L35 24L10 38L-34 32L-66 24Z"
        />
        <path
          fill="#215556"
          d="M-96 4L-34 12L-20 31L-56 25ZM0 12L87 3L52 20L10 38Z"
        />
        <ellipse rx="93" ry="13" cy="2" fill={"url(#" + uid + "canopy)"} />
        <ellipse rx="46" ry="6" cy="2" fill="#0a554b" />
        {broken != null && (
          <g className="fall">
            <Plant uid={uid} progress={broken} />
          </g>
        )}
        <g className="grow">
          <Plant uid={uid} progress={progress} />
        </g>
        {Array.from({ length: 19 }, (_, i) => (
          <circle
            key={i}
            className="spark"
            style={{ animationDelay: -i * 0.71 + "s" }}
            cx={Math.sin(4 * i) * 107}
            cy={-12 - ((i * 37) % 143)}
            r={1 + (i % 3) * 0.55}
            fill="#ffff9f"
          />
        ))}
      </g>
    </svg>
  );
}
export function Garden({ progress, broken, onClick }) {
  return (
    <button
      className="garden"
      onClick={onClick}
      aria-label="Lihat pertumbuhan pohon"
    >
      <Tree progress={progress} broken={broken} />
      <span>
        {stages[phase(progress)]}
        <ChevronRight />
      </span>
    </button>
  );
}
export function Preview({ progress }) {
  const [sample, choose] = useState(null);
  return (
    <>
      <p>
        Pohon tumbuh otomatis selama kamu bertahan. Waktu terus berjalan tanpa
        batas, bahkan setelah pohon berbunga.
      </p>
      <div className="preview">
        <Tree key={sample ?? "now"} progress={sample ?? progress} />
        <strong>{stages[phase(sample ?? progress)]}</strong>
      </div>
      <div className="samples">
        {ages.map((p, i) => (
          <button
            key={p}
            className={sample === p ? "tint" : "soft"}
            onClick={() => choose(p)}
          >
            {["Tunas", "Kecil", "Muda", "Rimbun", "Mekar"][i]}
          </button>
        ))}
      </div>
      <small>
        Ketuk nama tahap untuk melihat setiap tahap. Pratinjau ini tidak
        mengubah progres.
      </small>
      <button className="wide" onClick={() => choose(null)}>
        Lihat pohon saya
      </button>
    </>
  );
}
