// 輕量學習路徑狀態與今日計畫元件（抽離自 Path.tsx，讓 Path / MasteryCurriculum 完整延遲載入）
import { day, type State } from "./engine";
import {
  stages,
  skills,
  gates,
  dailyPlan,
  tally,
  total,
  type Item,
  type Skill,
} from "./path-data";

export type Props = { s: State; save: (p: Partial<State>) => Promise<void> };
export type SkillProfile = Record<Skill, number>;

export const best = (s: State, key: string) =>
  Number(s.notes["path/best/" + key] || 0);
export const keepBest = (s: State, key: string, rate: number) => ({
  ...s.notes,
  ["path/best/" + key]: String(Math.max(rate, best(s, key))),
});
export const stageOf = (s: State) => {
  const v = s.notes["path/stage"];
  return v === undefined || !stages[+v] ? -1 : +v;
};
export const passed = (s: State, n: number) =>
  gates(n).map((g, i) =>
    g.key ? best(s, g.key) >= g.need! : !!s.notes[`path/gate/${n}-${i}`],
  );
export const logged = (s: State) => total(tally(s.notes)) / 60;
export const hoursOf = (s: State) =>
  Number(s.notes["path/base"] || 0) + logged(s);
export const dayNumber = () => Math.floor(Date.parse(day()) / 86400000);

export function parseProfile(raw?: string): SkillProfile | null {
  if (!raw) return null;
  const parts = raw.split(",").map(Number);
  if (
    parts.length !== 4 ||
    parts.some((n) => !Number.isInteger(n) || n < 0 || n > 7)
  )
    return null;
  return { 聽: parts[0], 說: parts[1], 讀: parts[2], 寫: parts[3] };
}

export function serializeProfile(p: SkillProfile) {
  return [p.聽, p.說, p.讀, p.寫].join(",");
}

export function asymmetryAdvice(p: SkillProfile) {
  const entries = (Object.entries(p) as [Skill, number][]).sort(
    (a, b) => a[1] - b[1],
  );
  const [weakSkill, weakLv] = entries[0];
  const [strongSkill, strongLv] = entries[entries.length - 1];
  const gap = strongLv - weakLv;
  const recommended = Math.max(
    0,
    Math.min(7, Math.floor((p.聽 + p.說 + p.讀 + p.寫) / 4)),
  );
  if (gap === 0)
    return {
      gap,
      weakSkill,
      weakLv,
      strongSkill,
      strongLv,
      recommended,
      summary: `你的聽說讀寫目前均衡落在第 ${weakLv} 階，可直接照第 ${weakLv} 階標準配比穩步推進。`,
      action: `維持每日四技節奏，每四週檢查一次有沒有某一技低於一成。`,
    };
  if (gap === 1)
    return {
      gap,
      weakSkill,
      weakLv,
      strongSkill,
      strongLv,
      recommended,
      summary: `「${strongSkill}」（第 ${strongLv} 階）比「${weakSkill}」（第 ${weakLv} 階）略快 1 階，屬於正常落差。`,
      action: `主進度設在第 ${recommended} 階，本週每天多撥 5～10 分鐘優先練第 ${weakLv} 階的「${weakSkill}」即可拉齊。`,
    };
  return {
    gap,
    weakSkill,
    weakLv,
    strongSkill,
    strongLv,
    recommended,
    summary: `出現繁中母語者典型偏科：「${strongSkill}」（第 ${strongLv} 階）超前「${weakSkill}」（第 ${weakLv} 階）達 ${gap} 階！`,
    action: `強烈建議主進度先錨定在第 ${recommended} 階（而非最高的第 ${strongLv} 階），讓「${weakSkill}」直接從第 ${weakLv} 階任務補齊，避免長期陷入「看得懂卻聽不懂／說不出／寫不出」。`,
  };
}

export function setStage(
  s: State,
  save: Props["save"],
  n: number,
  reset: boolean,
  extra: Record<string, string> = {},
) {
  const notes: State["notes"] = {
    ...s.notes,
    ...extra,
    "path/stage": String(n),
  };
  if (reset)
    notes["path/base"] = String(Math.max(0, stages[n].hours[0] - logged(s)));
  return save({ notes });
}

export function Today({ s, save }: Props) {
  const n = stageOf(s),
    minutes = Number(s.notes["path/minutes"] || 30),
    profile = parseProfile(s.notes["path/profile"]);
  if (n < 0)
    return (
      <section className="path-start">
        <h2>從零到精通，先找到你的起點</h2>
        <p>
          八個階段、十二大基本功訓練器、每日聽說讀寫計畫。完全沒學過，直接從第 0
          階開始。
        </p>
        <div className="row">
          <button
            className="primary"
            onClick={() => setStage(s, save, 0, true)}
          >
            我是零基礎，從頭開始
          </button>
          <a className="btn" href="#path/test">
            學過一些，測起點
          </a>
        </div>
      </section>
    );
  const key = "path/day/" + day(),
    done = (s.notes[key] || "").split(",").filter(Boolean);
  const has = (x: Item) => done.some((d) => d.startsWith(x.skill + ":"));
  const plan = dailyPlan(n, minutes, dayNumber(), profile);
  const adv = profile ? asymmetryAdvice(profile) : null;
  return (
    <section className="path-start">
      <div className="heading">
        <h2>今天的計畫</h2>
        <a href={"#path/" + n}>
          第 {n} 階　{stages[n].name} →
        </a>
      </div>
      {adv && adv.gap >= 2 && (
        <p className="asymmetry-note">
          <strong>偏科補齊啟動中：</strong>
          優先以第 {adv.weakLv} 階任務補強「{adv.weakSkill}」（
          <a href="#path/test">重測校準</a>）
        </p>
      )}
      <ul className="plan">
        {plan.map((x) => (
          <li key={x.skill} className={has(x) ? "on" : ""}>
            <b>{x.skill}</b>
            <a href={"#" + x.href}>
              {x.label}
              {x.stageTag !== undefined && `（補第 ${x.stageTag} 階）`}
            </a>
            <span>{x.minutes} 分</span>
            <button
              aria-pressed={has(x)}
              aria-label={(has(x) ? "✓ 完成" : "標記完成") + " " + x.skill}
              onClick={() =>
                save({
                  notes: {
                    ...s.notes,
                    [key]: (has(x)
                      ? done.filter((d) => !d.startsWith(x.skill + ":"))
                      : [...done, x.skill + ":" + x.minutes]
                    ).join(","),
                  },
                })
              }
            >
              {has(x) ? "✓ 完成" : "標記完成"}
            </button>
          </li>
        ))}
      </ul>
      <label>
        每天可用時間{" "}
        <select
          value={minutes}
          onChange={(e) =>
            save({ notes: { ...s.notes, "path/minutes": e.target.value } })
          }
        >
          {[15, 30, 60, 90, 120, 180].map((m) => (
            <option key={m} value={m}>
              {m} 分鐘
            </option>
          ))}
        </select>
      </label>
      {minutes < 45 && (
        <small>時間不多時，隔天輪流練「聽說」和「讀寫」。</small>
      )}
    </section>
  );
}

export { skills };
