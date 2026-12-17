import { spawnSync } from "node:child_process";

// Decode both streams. Lossy audio encoding can introduce peaks above the mixer's target.
export function checkPlayback(file) {
  const result = spawnSync(
    "ffmpeg",
    [
      "-hide_banner",
      "-nostats",
      "-xerror",
      "-threads",
      "2",
      "-i",
      file,
      "-map",
      "0:v:0",
      "-map",
      "0:a:0",
      "-fps_mode",
      "passthrough",
      "-af",
      "astats=measure_perchannel=none:measure_overall=Peak_level+RMS_level",
      "-f",
      "null",
      "-",
    ],
    { encoding: "utf8", windowsHide: true },
  );
  if (result.error) throw result.error;
  if (result.status !== 0) throw Error(result.stderr);
  const peak = Number(result.stderr.match(/Peak level dB: ([-.\d]+)/)?.[1]);
  const rms = Number(result.stderr.match(/RMS level dB: ([-.\d]+)/)?.[1]);
  if (!Number.isFinite(peak) || peak >= 0 || !Number.isFinite(rms) || rms < -38)
    throw Error(file + " 需要重新檢查混音 " + JSON.stringify({ peak, rms }));
  return { peak, rms };
}
