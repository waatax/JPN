// 學習路徑的瀏覽器測試：定級、每日計畫、七種練習、過關與手機版面
import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { preview } from "vite";
import { asks, kana } from "../src/language.ts";
import { texts, plain } from "../src/reader-data.ts";
import { stages, placement } from "../src/path-data.ts";
const server = process.env.SITE
  ? null
  : await preview({
      base: "/JPN/",
      preview: { port: 4292, strictPort: true, host: "127.0.0.1" },
    });
const url = process.env.SITE || "http://127.0.0.1:4292/JPN/";
const browser = await chromium.launch({ channel: "chrome", headless: true });
const shots = process.env.SHOTS;
try {
  const page = await (
      await browser.newContext({ serviceWorkers: "block" })
    ).newPage(),
    errors = [];
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(e.message));
  const button = (name) => page.getByRole("button", { name, exact: true });
  const open = async (h, heading) => {
    await page.evaluate((h) => (location.hash = h), h);
    await page.getByRole("heading", { level: 1, name: heading }).waitFor();
  };
  const audit = async (name) => {
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " 橫向溢出",
    );
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const v of report.violations)
      if (["serious", "critical"].includes(v.impact))
        errors.push(`${name} ${v.id} ${v.nodes[0].target}`);
    if (shots)
      await page.screenshot({ path: `${shots}/${name}.png`, fullPage: true });
  };
  await page.goto(url);
  await page.getByRole("link", { name: "學過一些，測起點" }).click();
  // 前兩階全對、第三階全錯，應建議從第 2 階開始
  for (let n = 0; n < 3; n++)
    for (const q of placement[n]) {
      await page.getByRole("heading", { name: q.q }).waitFor();
      await button(q.options[n < 2 ? 0 : 1]).click();
    }
  await button("從第 2 階開始").click();
  await page.getByRole("heading", { name: stages[2].name }).waitFor();
  await audit("stage");
  await page.evaluate(() => (location.hash = "home"));
  await button("標記完成 複習").click();
  await button("✓ 完成 複習")
    .and(page.locator('[aria-pressed="true"]'))
    .waitFor();
  assert.equal(await page.locator(".plan li").count(), 3);
  await page.getByLabel("每天可用時間").selectOption("60");
  await page.locator(".plan li").nth(4).waitFor();
  await audit("home");

  await open("train/kana", "假名快認");
  const roma = new Map(kana.map((k) => [k.ja, k.roma]));
  for (let i = 0; i < 20; i++) {
    const ja = (await page.locator(".big").innerText()).trim();
    await page.locator("form input").fill(roma.get(ja));
    await button("核對").click();
    await page.locator("p.yes").waitFor();
    await button("下一題 →").click();
  }
  await page.getByRole("heading", { name: "100%" }).waitFor();
  await audit("kana");

  await open("train/ears", "聽音辨義");
  for (let i = 0; i < 10; i++) {
    await page.locator(".pair button").first().click();
    await button("下一題 →").click();
  }
  await page.getByText(/過關標準/).waitFor();

  await open("train/verbs/2", "動詞活用");
  const known = asks(2);
  for (let i = 0; i < 15; i++) {
    const shown = (await page.locator(".big").innerText()).trim(),
      form = (await page.locator("section h2").innerText())
        .split("　")[0]
        .trim();
    // 第一題故意答錯，之後應在最後重練
    await page
      .locator("form input")
      .fill(
        i
          ? known.find((a) => a.shown === shown && a.form === form).answers[0]
          : "x",
      );
    await button("核對").click();
    await page.locator(i ? "p.yes" : "p.no").waitFor();
    if (!i) await audit("verbs");
    await button("下一題 →").click();
  }
  await page.getByText("答錯重練").waitFor();
  await page.locator("form input").fill("y");
  await button("核對").click();
  await button("下一題 →").click();
  await page.getByRole("heading", { name: "93%" }).waitFor();

  await open("train/dictation/1", "聽寫");
  const said = new Map(
    texts.flatMap((t) => t.lines.map(([ja, zh]) => [zh, plain(ja)])),
  );
  await page.getByLabel("聽寫內容").fill("わかりません");
  await button("核對").click();
  await audit("dictation");
  for (let i = 1; i < 5; i++) {
    await button("下一句 →").click();
    await page.getByLabel("聽寫內容").fill("です");
    await button("核對").click();
    assert(said.has(await page.locator("[role=status] p").nth(2).innerText()));
  }
  await button("下一句 →").click();
  await page.getByText(/過關標準是/).waitFor();

  for (const t of texts.filter((x) => x.stage === 2)) {
    await open("train/read/" + t.id, t.title);
    await page.getByRole("button", { name: "看中文 第 1 句" }).click();
    await page.getByText(t.lines[0][1], { exact: true }).waitFor();
    for (const q of t.quiz) await button(q.options[q.answer]).click();
  }
  await audit("reader");
  assert(
    await page.evaluate(
      () =>
        new Promise((r) => {
          const a = new Audio("./audio/B2a-0.mp3");
          a.onloadedmetadata = () => r(a.duration > 0);
          a.onerror = () => r(false);
        }),
    ),
  );

  await open("train/write/2", "寫作");
  const draft = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "改約訊息" }) });
  await draft.locator("textarea").fill("學校，" + stages[2].write[0].model);
  await draft.getByRole("button", { name: "檢查文字" }).click();
  await draft.getByText("學 → 学").waitFor();
  assert(await draft.getByRole("button", { name: "完成這篇" }).isDisabled());
  for (const c of stages[2].write[0].checks) await draft.getByLabel(c).check();
  await draft.getByRole("button", { name: "完成這篇" }).click();
  await draft.getByText("✓ 已完成").waitFor();
  await audit("write");
  await open("train/speak/2", "口說");
  await audit("speak");

  // 新增三大訓練器（助詞與自他動詞、漢字音讀與新字體、自然搭配與校訂）與讀物盲聽／CPM 驗證
  await open("train/particles/3", "助詞與自他動詞");
  await page.locator(".stack button").first().click();
  await page.locator(".diag-box").waitFor();
  await audit("particles");

  await open("train/kanji/listen", "漢字音讀與新字體防雷");
  await page.locator(".stack button").first().click();
  await page.locator(".diag-box").waitFor();
  await audit("kanji");

  await open("train/collocations/polish", "自然搭配詞與母語校訂");
  await page.locator(".stack button").first().click();
  await page.locator(".diag-box").waitFor();
  await audit("collocations");

  // 分級讀物盲聽與 CPM 計時驗證
  await open("train/read/1a", "はじめまして");
  await page.getByLabel("盲聽模式（遮蔽日文文字）").check();
  await page.locator(".blind-mask").first().waitFor();
  await page.getByLabel("盲聽模式（遮蔽日文文字）").uncheck();
  await button("計時直讀（測 CPM）").click();
  await button("讀完了，計算讀速 →").click();
  await page.getByText(/本次讀速/).waitFor();
  await audit("reader-cpm");

  // 70 單元文法藍圖、重音韻律專修室、多體裁深度精讀庫驗證
  await open("train/grammar/3", "全階文法藍圖與類義辨析");
  await page.locator(".gr-card").first().waitFor();
  await button("14 大終極類義辨析表").click();
  await page.locator(".gr-table").first().waitFor();
  await audit("grammar-contrast");

  await open("train/prosody", "重音與韻律專修室");
  await page.locator(".pitch-svg").first().waitFor();
  await button("2. 複合詞與活用重音").click();
  await page.getByRole("heading", { name: /複合名詞三大重音法則/ }).waitFor();
  await audit("prosody-compound");
  await button("4. 整句階梯下降跟讀").click();
  await page.locator(".downstep-bars").first().waitFor();
  await audit("prosody-downstep");

  await open("train/read/e5a", "「普通」という名の見えない壁");
  await page.locator(".para-role").first().waitFor();
  await audit("anthology-e5a");

  // 成績與草稿重新整理後仍在，過關數正確
  await page.reload();
  await open("path/2", stages[2].name);
  await page.getByRole("heading", { name: /過關檢核.*3 \/ 5/ }).waitFor();
  assert.equal(
    await page.locator('.gates a[href="#train/dictation/2"]').count(),
    1,
  );
  await page.setViewportSize({ width: 375, height: 812 });
  for (const [h, name] of [
    ["home", "今天，開口說日語。"],
    ["path", "從零到精通"],
    ["path/2", stages[2].name],
    ["train/kana", "假名快認"],
    ["train/prosody", "重音與韻律專修室"],
    ["train/grammar/3", "全階文法藍圖與類義辨析"],
    ["train/particles/1", "助詞與自他動詞"],
    ["train/kanji", "漢字音讀與新字體防雷"],
    ["train/collocations", "自然搭配詞與母語校訂"],
    ["train/read", "分級讀物"],
    ["train/read/7a", "間"],
    ["train/read/e5a", "「普通」という名の見えない壁"],
    ["train/write/5", "寫作"],
    ["train/verbs/4", "動詞活用"],
  ]) {
    await open(h, name);
    await audit("m-" + h.replaceAll("/", "-"));
  }
  assert.deepEqual(errors, []);
  console.log(
    "PASS",
    url,
    "placement, daily plan, seven trainers, gates, mobile",
  );
} catch (e) {
  if (process.env.GITHUB_ACTIONS)
    console.log(
      "::error title=path browser test::" +
        String(e?.stack || e).replace(/\r?\n/g, "%0A"),
    );
  throw e;
} finally {
  await Promise.race([
    browser.close(),
    new Promise((r) => setTimeout(r, 3000)),
  ]);
  server?.httpServer.closeAllConnections();
  await server?.close();
}
