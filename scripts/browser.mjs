import AxeBuilder from "@axe-core/playwright";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs";
import { preview } from "vite";
const data = JSON.parse(fs.readFileSync("src/data.json"));
const server = process.env.SITE
  ? null
  : await preview({
      base: "/JPN/",
      preview: { port: 4291, strictPort: true, host: "127.0.0.1" },
    });
const url = process.env.SITE || "http://127.0.0.1:4291/JPN/";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
  ],
});
try {
  const page = await (await browser.newContext()).newPage(),
    errors = [];
  page.on("pageerror", (e) => {
    errors.push(e.message);
    console.error(e);
  });
  page.setDefaultTimeout(15000);
  page.on("requestfailed", (r) => console.error(r.url(), r.failure()));
  const click = (t) => page.getByText(t, { exact: true }).first().click();
  page.on("console", (m) => console.log(m.type(), m.text().slice(0, 160)));
  await page.goto(url);
  await page.locator(".hero").waitFor();
  await page.screenshot({
    path: (process.env.TEMP || "/tmp") + "/jpn-home.png",
  });
  await page.getByText("● 離線可用").waitFor({ timeout: 180000 });
  console.log("offline ready");
  await page.context().setOffline(true);
  await page.reload();
  await page.locator(".hero a").click();
  await click("錄下跟讀");
  await page.getByText("停止錄音").waitFor();
  await page.waitForTimeout(800);
  await click("停止錄音");
  await page.locator('svg[aria-label="我的錄音音量與估計音高"]').waitFor();
  await page.locator('svg[aria-label="合成示範音量與估計音高"]').waitFor();
  await click("▶ 聽日語");
  assert(
    await page.evaluate(async () => {
      let a = new Audio("./audio/D001.mp3");
      return await new Promise((r) => {
        a.onloadedmetadata = () => r(a.duration > 0);
        a.onerror = () => r(false);
      });
    }),
  );
  for (let l = 1; l <= 5; l++) {
    for (let n = 0; n < 3; n++) {
      await page
        .locator("section > small")
        .filter({ hasText: "Lv." + l })
        .filter({ hasText: n + 1 + "・3" })
        .waitFor();
      const [, z, j, k] = data.scenes[0][3][n];
      if (l === 1) await click(z);
      if (l === 2) {
        for (const x of k.split(" ")) await click(x);
        await click("確認組句");
      }
      if (l >= 3) {
        let text =
          l === 3
            ? ""
            : data.cards.find((c) => c.id === "S0" + n + (l === 5 ? "b" : "v"))
                .ja;
        if (l === 3) {
          await page.locator("form input").waitFor();
          const p = await page
            .locator("p[lang=ja]")
            .filter({ hasText: "＿＿" })
            .innerText();
          text = j.split(" ").find(
            (x, i) =>
              j
                .split(" ")
                .map((y, h) => (h === i ? "＿＿" : y))
                .join("") === p.replace(/\s/g, ""),
          );
        }
        await page.locator("form input").fill(text);
        await click("核對答案");
      }
      await click("繼續 →");
    }
    if (l < 5) await click("挑戰下一級 →");
  }
  await page.reload();
  await page.getByText("完成 朱印挑戰").waitFor();
  await click("設定");
  const dl = page.waitForEvent("download");
  await click("匯出 JSON");
  const file = await (await dl).path();
  let backup = JSON.parse(fs.readFileSync(file));
  assert.equal(backup.passed.length, 15);
  assert.equal(backup.events.filter((e) => e.transfer).length, 3);
  page.on("dialog", (d) => d.accept());
  await click("清除本機資料");
  await page.locator("input[type=file]").setInputFiles(file);
  await click("劇場");
  await page.getByText("✓ Lv.5 朱印挑戰").waitFor();
  await page.setViewportSize({ width: 375, height: 812 });
  for (const t of [
    "今日",
    "句庫",
    "單字",
    "劇場",
    "影片",
    "工坊",
    "複習",
    "設定",
  ]) {
    await click(t);
    await page.waitForFunction(
      (t) => document.querySelector("nav [aria-current]")?.textContent === t,
      t,
    );
    assert(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      t,
    );
  }
  for (const t of [
    "今日",
    "句庫",
    "單字",
    "劇場",
    "影片",
    "工坊",
    "複習",
    "設定",
  ]) {
    await click(t);
    await page.waitForFunction(
      (t) => document.querySelector("nav [aria-current]")?.textContent === t,
      t,
    );
    const report = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const v of report.violations) {
      console.log(t, v.id, v.impact, v.nodes[0].target);
      if (["serious", "critical"].includes(v.impact)) errors.push(v.id);
    }
  }
  await page.context().setOffline(false);
  await click("影片");
  // 影片頁是延遲載入，等第 45 集出現再計數
  await page.locator(".episode").nth(44).waitFor();
  assert.equal(await page.locator(".episode").count(), 45);
  await page.locator(".episode").filter({ hasText: "C06" }).click();
  await page.getByRole("heading", { name: /咖啡店點餐/ }).waitFor();
  await page.locator("section.seg").nth(18).waitFor();
  assert.equal(await page.locator(".chapters button").count(), 19);
  const embed = page.locator("iframe");
  assert.equal(await embed.count(), 1);
  const playerURL = new URL(await embed.getAttribute("src"));
  assert.equal(playerURL.origin, "https://www.youtube-nocookie.com");
  assert.equal(playerURL.pathname, "/embed/K1NCgpX7pGM");
  assert.match(await embed.getAttribute("title"), /咖啡店點餐/);
  const direct = new URL(
    await page.locator("a.watch-link[target=_blank]").getAttribute("href"),
  );
  assert.equal(direct.origin, "https://www.youtube.com");
  assert.equal(direct.searchParams.get("v"), "K1NCgpX7pGM");
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  // 純聽版：每段都有逐字稿；單字 5 個、實用加碼 4 句都能逐句播放
  assert.equal(
    await page.getByText("逐字稿（純聽版完整內容）").count(),
    await page.locator("section.seg").count(),
  );
  for (const [name, n] of [
    ["本集單字", 5],
    ["實用加碼", 4],
  ]) {
    const seg = page.locator("section.seg", { hasText: name }).first();
    assert.equal(
      await seg.locator('button[aria-label^="播放："]').count(),
      n,
      name,
    );
  }
  await click("▶ 自動播放分鏡");
  await page.locator("section.seg.on").first().waitFor();
  await click("■ 停止播放");
  assert(
    await page.evaluate(async () => {
      let a = new Audio("./audio/VC06-0.mp3");
      return await new Promise((r) => {
        a.onloadedmetadata = () => r(a.duration > 0);
        a.onerror = () => r(false);
      });
    }),
  );
  const ep = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  // Only these two upstream nodes in the verified YouTube frame are outside
  // our control. Check each node individually, including the iframe itself.
  const upstream = new Map([
    ["aria-allowed-attr", ".ytmVideoInfoVideoTitle"],
    ["aria-prohibited-attr", "#movie_player"],
  ]);
  for (const v of ep.violations) {
    for (const { target } of v.nodes) {
      if (
        target.length === 2 &&
        target[0] === "iframe" &&
        upstream.has(v.id) &&
        target[1] === upstream.get(v.id)
      ) {
        console.warn("YouTube player accessibility", v.id, v.impact, target);
        continue;
      }
      console.log("影片 C06", v.id, v.impact, target);
      if (["serious", "critical"].includes(v.impact)) errors.push(v.id);
    }
  }
  // 單字閃卡：8 組 × 50 字，日中跟讀、整組 MP3、加入複習
  await click("單字");
  await page.getByRole("heading", { name: "單字閃卡" }).waitFor();
  assert.equal(await page.locator(".word-grid .word").count(), 50);
  await click("▶ 日中跟讀");
  await page.locator(".flash-steps li.on").waitFor();
  await click("■ 停止");
  assert.equal(await page.locator(".flash-steps li").count(), 8);
  assert(
    await page.evaluate(async () => {
      const ok = (f) =>
        new Promise((r) => {
          const a = new Audio(f);
          a.onloadedmetadata = () => r(a.duration > 0);
          a.onerror = () => r(false);
        });
      return (
        (await ok("./audio/T001.mp3")) &&
        (await ok("./audio/T001-zh.mp3")) &&
        (await ok("./words/T-01.mp3"))
      );
    }),
  );
  await click("6. 交通與地點");
  await page.locator(".flash-ja", { hasText: "駅" }).waitFor();
  await click("練 10 個新字");
  await page.waitForFunction(() => location.hash === "#drill");
  const wp = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  for (const v of wp.violations) {
    console.log("單字練習", v.id, v.impact, v.nodes[0].target);
    if (["serious", "critical"].includes(v.impact)) errors.push(v.id);
  }
  await page.context().setOffline(true);
  await click("工坊");
  await click("日語教練");
  await page.getByLabel("第一次作答").fill("もう一度お願いします");
  await click("對照本機示範");
  await click("遮住示範，閉卷重述");
  await click("完成一次");
  await page.getByText(/閉卷重述.*1 \/ 20/).waitFor();
  // 真實日語沉浸室：七大模組互動與無障礙檢驗
  await page.locator('a[href="#immersion"]').first().click();
  await page.getByRole("heading", { name: "真實日語沉浸室" }).waitFor();
  await click("2. 導言三步解壓");
  await click("開啟三步解壓 X 光");
  await page.getByText("主幹（主語 ⇄ 結論）：").waitFor();
  await click("雜誌擬態語");
  await page.getByRole("heading", { name: /擬態語解碼器/ }).waitFor();
  await click("日劇與縮約");
  await click("Pass 2：縮約 X 光拆解");
  await click("動態敬語");
  await page.getByRole("heading", { name: /六大真實場景/ }).waitFor();
  await click("讀空氣模擬");
  await page.getByRole("heading", { name: /人際互動與讀空氣/ }).waitFor();
  await page.locator(".im-choice").first().click();
  await page.getByText("對方內心真實 OS（本音透視）：").waitFor();
  await click("交心劇場");
  await page.getByRole("heading", { name: /深夜交心與共感對話劇場/ }).waitFor();
  await page.getByRole("heading", { name: /交心情緒顆粒度探索卡/ }).waitFor();
  await click("4/3/2 × PI");
  await page
    .getByRole("heading", { name: /4\/3\/2 壓縮口說流暢度計時器/ })
    .waitFor();
  await click("花子罵了太郎");
  await page.getByText(/判斷正確/).waitFor();
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
    "immersion mobile overflow",
  );
  const imReport = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  for (const v of imReport.violations) {
    console.log("沉浸室", v.id, v.impact, v.nodes[0].target);
    if (["serious", "critical"].includes(v.impact)) errors.push(v.id);
  }
  // 檢定：計畫、診斷、指南、模考交卷與錯題排程
  await page.evaluate(() => (location.hash = "#exam"));
  await page.getByRole("heading", { name: "今天做這些" }).waitFor();
  const audit = async (name) => {
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      name + " overflow",
    );
    const r = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    for (const v of r.violations) {
      console.log(name, v.id, v.impact, v.nodes[0].target);
      if (["serious", "critical"].includes(v.impact)) errors.push(v.id);
    }
  };
  await page
    .getByLabel("考試日期")
    .fill(new Date(Date.now() + 100 * 86400000).toISOString().slice(0, 10));
  await page
    .locator(".jx-phases li[aria-current]", { hasText: "打底" })
    .waitFor();
  const ics = page.waitForEvent("download");
  await click("下載行事曆提醒");
  assert.equal((await ics).suggestedFilename(), "jpn-exam.ics");
  await click("開始程度診斷");
  const suggested = page.getByRole("heading", { name: /建議目標/ });
  const skip = page.getByText("不會，跳過", { exact: true });
  while (!(await suggested.isVisible())) await skip.click();
  assert.match(await suggested.innerText(), /N5/);
  await audit("檢定計畫");
  await click("檢定指南");
  await page
    .getByRole("heading", { name: "選證決策嚮導 · 依目標選對證照" })
    .waitFor();
  await page
    .getByRole("heading", { name: "七大日語檢定全景等級對照表" })
    .waitFor();
  await page.getByRole("heading", { name: "N5 完整介紹" }).waitFor();
  await page
    .getByRole("heading", { name: "N5 官方大題構成與考場配速藍圖" })
    .waitFor();
  await page.getByRole("heading", { name: "其他進階檢定" }).waitFor();
  await audit("檢定指南");
  await click("分級教室");
  await page.getByRole("heading", { name: "N5 四科深度教室" }).waitFor();
  await audit("分級深度教室");
  await click("練習與模考");
  await page.getByRole("heading", { name: "N5 全真題型綜合模擬考" }).waitFor();
  await click("開始 N5 全真限時模考");
  await page.getByRole("timer").waitFor();
  await page.getByRole("button", { name: "4", exact: true }).click();
  await click("送出本節");
  await click("開始下一節");
  await page.getByRole("button", { name: "11", exact: true }).click();
  await click("送出本節");
  await click("開始下一節");
  await page.getByRole("button", { name: "14", exact: true }).click();
  await click("交卷看結果");
  await page.getByText(/單區基準點（足切り）風險提醒/).waitFor();
  await audit("JLPT全真模考結果");
  await click("回練習與模考");
  await click("JFT・BJT 實戰");
  await page.getByRole("heading", { name: /JFT-Basic.*完整教學/ }).waitFor();
  await click("BJT 商務日語（含圖表・郵件聴読解）");
  await page.getByRole("heading", { name: /BJT 商務日語能力考試/ }).waitFor();
  await audit("JFT與BJT專區");
  await click("漢検");
  await click("練習與模考");
  await page.getByRole("button", { name: "開始 A 卷" }).click();
  await page.getByRole("timer").waitFor();
  await page.getByRole("button", { name: /^14/ }).click();
  await click("交卷看結果");
  await page.getByRole("heading", { name: /答對 0 \/ 14/ }).waitFor();
  await click("查看紀錄");
  await page.getByText(/現有 0 題到期/).waitFor();
  await click("我的計畫");
  await page.getByRole("img", { name: /模考答對率/ }).waitFor();
  await audit("檢定紀錄");
  await click("複習");
  await page.getByRole("heading", { name: /本週四線平衡/ }).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS",
    url,
    "offline audio, five levels, transfer, export/import, mobile navigation, video storyboard, vocabulary flashcards",
  );
} catch (e) {
  // CI 失敗原因寫成 annotation，不用登入也看得到
  if (process.env.GITHUB_ACTIONS)
    console.log(
      "::error title=browser test::" +
        String(e?.stack || e).replace(/\r?\n/g, "%0A"),
    );
  throw e;
} finally {
  await Promise.race([
    browser.close(),
    new Promise((resolve) => setTimeout(resolve, 3000)),
  ]);
  server?.httpServer.closeAllConnections();
  await server?.close();
}
