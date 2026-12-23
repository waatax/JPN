import { useState } from "react";
import { alerts, checked, guide, others } from "./facts";
import { Schedule } from "./Plan";
import {
  goalProfiles,
  jlptBlueprints,
  panoramaRows,
  type GoalProfile,
} from "./exam-curriculum";

const link = (name: string, url: string) => (
  <a key={url} href={url} target="_blank" rel="noreferrer">
    {name} ↗
  </a>
);

export function Alerts() {
  return (
    <section className="jx-alert">
      <h2>官網狀況與防詐提醒</h2>
      {alerts.map((a) => (
        <p key={a.url}>
          {a.text}　{link(a.from, a.url)}
        </p>
      ))}
      <small>查核日 {checked}，恢復情形以公告為準。</small>
    </section>
  );
}

export function Guide({
  track,
  i,
  mixed,
  level,
  onJump,
}: {
  track: number;
  i: number;
  mixed: boolean;
  level: string;
  onJump?: (jump: GoalProfile["jump"]) => void;
}) {
  const [goalIdx, setGoalIdx] = useState(0);
  const data = mixed ? null : guide(track, i);
  const bp = track === 0 ? jlptBlueprints[i] : null;
  const g = goalProfiles[goalIdx];

  return (
    <>
      {track === 0 && <Alerts />}

      <section className="jx-intro">
        <h2>選證決策嚮導 · 依目標選對證照</h2>
        <p>
          日語檢定各有不同用途——留學、日商求職、特定技能簽證與母語級文書校訂需要的主力證照完全不同。點選你的目標，查看最省時的取證組合：
        </p>
        <div className="jx-grades" aria-label="學習與取證目標">
          {goalProfiles.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={goalIdx === idx}
              onClick={() => setGoalIdx(idx)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="jx-card">
          <h3>推薦組合：{g.primary}</h3>
          <p>
            <b>加值副線　</b>
            {g.secondary}
          </p>
          <p>
            <b>目標門檻　</b>
            {g.target}
          </p>
          <p>{g.why}</p>
          <div className="jx-links">
            {g.links.map(([label, href]) => (
              <a key={label + href} href={href}>
                {label} →
              </a>
            ))}
          </div>
          {onJump && g.jump && (
            <button
              type="button"
              className="primary"
              onClick={() => onJump(g.jump)}
            >
              前往此證照教室與模考 →
            </button>
          )}
        </div>
      </section>

      <section>
        <h2>七大日語檢定全景等級對照表</h2>
        <p>
          各檢定測驗重點不同（JLPT／JFT 測外語讀聽、BJT
          測商務圖表與敬語交涉、日本語検定與漢検為母語者國語與漢字檢定，無官方直接換算）。下表以{" "}
          <b>CEFR 與本站八階段學習路徑</b>為共同座標供選級對照（查核日 {checked}
          ）：
        </p>
        <div
          className="jx-table-wrap"
          tabIndex={0}
          role="region"
          aria-label="七大日語檢定全景等級對照表"
        >
          <table className="jx-table">
            <thead>
              <tr>
                <th scope="col">CEFR</th>
                <th scope="col">本站路徑</th>
                <th scope="col">JLPT</th>
                <th scope="col">JFT-Basic（2026 新制）</th>
                <th scope="col">BJT 商務日語</th>
                <th scope="col">日本語検定</th>
                <th scope="col">漢検</th>
                <th scope="col">EJU 留學試驗</th>
              </tr>
            </thead>
            <tbody>
              {panoramaRows.map((r) => (
                <tr key={r.cefr}>
                  <td>
                    <b>{r.cefr}</b>
                  </td>
                  <td>{r.stage}</td>
                  <td>{r.jlpt}</td>
                  <td>{r.jft}</td>
                  <td>{r.bjt}</td>
                  <td>{r.nihongo}</td>
                  <td>{r.kanken}</td>
                  <td>{r.eju}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {data ? (
        <section>
          <h2>{level} 完整介紹</h2>
          <p>查核日 {checked}。費用與日期會變，報名前請再看官方簡章。</p>
          <dl className="jx-guide">
            {data.rows.map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
            <div>
              <dt>官方與參考資料</dt>
              <dd className="jx-links">
                {data.sources.map(([name, url]) => link(name, url))}
              </dd>
            </div>
          </dl>
        </section>
      ) : (
        <p>先在上方選一個級別，就會顯示該級的完整介紹。</p>
      )}

      {bp && (
        <section>
          <h2>{bp.level} 官方大題構成與考場配速藍圖</h2>
          <p>
            <b>合格與基準點（足切り）　</b>
            {bp.cutoff}
          </p>
          <p className="jx-note">
            <b>考場配速鐵律　</b>
            {bp.goldenRule}
          </p>
          <div
            className="jx-table-wrap"
            tabIndex={0}
            role="region"
            aria-label={bp.level + " 官方大題構成與配速表"}
          >
            <table className="jx-table">
              <thead>
                <tr>
                  <th scope="col">考試分節</th>
                  <th scope="col">官方大題</th>
                  <th scope="col">核心考點</th>
                  <th scope="col">建議配速</th>
                  <th scope="col">破題要訣</th>
                </tr>
              </thead>
              <tbody>
                {bp.rows.map((r) => (
                  <tr key={r.mondai}>
                    <td>{r.section}</td>
                    <td>
                      <b>{r.mondai}</b>
                    </td>
                    <td>{r.focus}</td>
                    <td>{r.pace}</td>
                    <td>{r.tip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Schedule track={track} />

      <section>
        <h2>其他進階檢定</h2>
        <p>
          三大常設檢定之外，依用途選下一張證照。其中{" "}
          <b>JFT-Basic 與 BJT 商務日語</b>
          已於上方「JFT・BJT
          實戰」提供專屬教學與互動模擬考；其餘檢定列出站內對應修練入口。
        </p>
        <div className="jx-lessons">
          {others.map((o) => (
            <section key={o.name}>
              <h3>{o.name}</h3>
              <p>
                <b>適合　</b>
                {o.fit}
              </p>
              <p>{o.facts}</p>
              <p>
                <b>值得考嗎　</b>
                {o.value}
              </p>
              <p>
                <b>本站可練　</b>
                {o.here}
              </p>
              {link("官方網站", o.url)}
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
