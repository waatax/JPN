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
  for (const t of ["今日", "句庫", "劇場", "工坊", "複習", "設定"]) {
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
  for (const t of ["今日", "句庫", "劇場", "工坊", "複習", "設定"]) {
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
  await click("工坊");
  await click("日語教練");
  await page.getByLabel("第一次作答").fill("もう一度お願いします");
  await click("對照本機示範");
  await click("遮住示範，閉卷重述");
  await click("完成一次");
  await page.getByText(/閉卷重述.*1 \/ 20/).waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS",
    url,
    "offline audio, five levels, transfer, export/import, mobile navigation",
  );
} finally {
  await Promise.race([
    browser.close(),
    new Promise((resolve) => setTimeout(resolve, 3000)),
  ]);
  server?.httpServer.closeAllConnections();
  await server?.close();
}
