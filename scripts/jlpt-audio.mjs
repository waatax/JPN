import { listening } from "../src/jlpt.ts";
import { dialogues } from "../src/rehearsal.ts";
import { execFileSync } from "node:child_process";
const tracks = [...listening, ...dialogues].flatMap((block, i) =>
  block.split("\n").map((line) => [i % 5, line.split("|")[1]]),
);
execFileSync(
  process.env.PYTHON || "python",
  [
    "-c",
    `
import sys,json,pyopenjtalk as j,soundfile as sf
for i,(level,line) in enumerate(json.load(sys.stdin)):
    wave,hz=j.tts(line,speed=[.76,.84,.93,1,1.03][level])
    sf.write(f'public/audio/JLPT{i}.mp3',wave[::2].astype('int16'),hz//2,bitrate_mode='CONSTANT')
`,
  ],
  {
    input: JSON.stringify(tracks),
    env: { ...process.env, PYTHONIOENCODING: "utf-8" },
  },
);
