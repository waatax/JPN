import { useEffect, useState, useRef } from "react";

// Compare timing and pitch contours locally. Low-confidence frames remain blank.
function trace(signal: Float32Array, hz: number) {
  const bars: number[] = [],
    pitch: number[] = [];
  const size = Math.round(hz * 0.045),
    low = Math.floor(hz / 420),
    high = Math.ceil(hz / 75);
  for (let i = 0; i < 180; i++) {
    const start = Math.floor((i * signal.length) / 180),
      end = Math.min(start + size, signal.length);
    let power = 0;
    for (let j = start; j < end; j++) power += signal[j] ** 2;
    bars.push(Math.min(28, Math.sqrt(power / Math.max(1, end - start)) * 170));
    let best = 0.62,
      f = 0;
    if (power > 0.03)
      for (let lag = low; lag < high; lag++) {
        let sum = 0,
          a = 0,
          b = 0;
        for (let j = start; j + lag < end; j += 2) {
          let x = signal[j],
            y = signal[j + lag];
          sum += x * y;
          a += x * x;
          b += y * y;
        }
        let corr = sum / Math.sqrt(a * b);
        if (corr > best + 0.012) {
          best = corr;
          f = hz / lag;
        }
      }
    pitch.push(f);
  }
  return { bars, pitch, seconds: signal.length / hz };
}
function Plot({ src, label }: { src: string; label: string }) {
  const [points, set] = useState<ReturnType<typeof trace> | null>(null),
    [error, warn] = useState(false);
  useEffect(() => {
    let live = true;
    const ctx = new OfflineAudioContext(1, 1, 12000);
    fetch(src)
      .then((r) => r.arrayBuffer())
      .then((b) => ctx.decodeAudioData(b))
      .then((b) => {
        if (live) set(trace(b.getChannelData(0), b.sampleRate));
      })
      .catch(() => warn(true));
    return () => {
      live = false;
    };
  }, [src]);
  if (!points)
    return <p>{error ? "無法分析此錄音格式，仍可回聽。" : "分析聲音中…"}</p>;
  return (
    <div>
      {label} · {points.seconds.toFixed(1)} 秒
      <svg
        role="img"
        aria-label={label + "音量與估計音高"}
        viewBox="0 0 540 130"
        style={{ width: "100%", display: "block", background: "#f2f3ec" }}
      >
        <path
          stroke="#25685d"
          strokeWidth="2"
          d={points.bars
            .map((v, i) => "M" + i * 3 + " " + (31 - v) + "v" + 2 * v)
            .join(" ")}
        />
        {points.pitch.map((f, i) =>
          f ? (
            <circle
              key={i}
              cx={i * 3}
              cy={125 - (60 * Math.log(f / 75)) / Math.log(420 / 75)}
              r="1.8"
              fill="#b13b29"
            />
          ) : null,
        )}
      </svg>
    </div>
  );
}
export function Compare({ id, src }: { id: string; src: string }) {
  return (
    <div style={{ width: "100%" }}>
      <small>
        上方綠線表示音量，下方紅點表示估計音高。兩段各自展開，適合觀察停頓與升降。環境噪音可能影響估計。
      </small>
      <Plot src={"./audio/" + id + ".mp3"} label="合成示範" />
      <Plot src={src} label="我的錄音" />
    </div>
  );
}
type LocalRecognizer = {
  processLocally: boolean;
  lang: string;
  start: () => void;
  abort: () => void;
  onresult: (e: {
    results: ArrayLike<ArrayLike<{ transcript: string }>>;
  }) => void;
  onerror: () => void;
  onend: () => void;
};
type LocalAPI = {
  new (): LocalRecognizer;
  available?: (o: { langs: string[]; processLocally: true }) => Promise<string>;
};
export function LocalSpeech() {
  const [msg, say] = useState(""),
    [busy, lock] = useState(false),
    ref = useRef<LocalRecognizer | null>(null);
  useEffect(() => () => ref.current?.abort(), []);
  async function run() {
    const API = (window as Window & { SpeechRecognition?: LocalAPI })
      .SpeechRecognition;
    lock(true);
    try {
      if (
        !API?.available ||
        (await API.available({ langs: ["ja-JP"], processLocally: true })) !==
          "available"
      )
        throw Error();
      const r = (ref.current = new API());
      if (!("processLocally" in r)) throw Error();
      r.processLocally = true;
      r.lang = "ja-JP";
      r.onresult = (e) =>
        say("裝置聽到「" + e.results[0][0].transcript + "」。僅供比對。");
      r.onerror = () => {
        say("辨識失敗，可改用錄音回聽。");
        lock(false);
      };
      r.onend = () => lock(false);
      r.start();
      say("請說一句日語…");
    } catch {
      lock(false);
      say("此裝置未提供本機日語辨識，可改用錄音回聽。未啟用雲端辨識。");
    }
  }
  return (
    <>
      <button disabled={busy} onClick={run}>
        本機語音辨識
      </button>
      <small role="status">{msg}</small>
    </>
  );
}
