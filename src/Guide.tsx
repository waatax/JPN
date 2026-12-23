import { alerts, checked, guide, others } from "./facts";
import { Schedule } from "./Plan";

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
}: {
  track: number;
  i: number;
  mixed: boolean;
  level: string;
}) {
  const data = mixed ? null : guide(track, i);
  return (
    <>
      {track === 0 && <Alerts />}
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
      <Schedule track={track} />
      <section>
        <h2>其他進階檢定</h2>
        <p>
          三大檢定之外，依用途選下一張證照。本站沒有這些檢定的專屬題庫，下面列出可先用的課程。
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
