# Japanese-linguistics accuracy and content-licensing fact-check (JPN plan v0.4.0)

Research date: 2026-12-10. Legend: OK = correct, PARTLY = partly correct / needs a caveat, WRONG = incorrect.
Where a claim rests on standard reference knowledge that was NOT fetched/verified in this session, it is marked "(not fetched this session)". The report writer should treat those as "very likely correct, verify before publishing".

## 1. Sino-Japanese on'yomi correspondence rules (Mandarin / Taiwanese Hokkien -> Japanese)

### Takeaway
All eight rules are broadly sound as *tendencies* and the examples are correct, but rules (5), (6) and especially (7) need explicit exception notes: -p sometimes becomes つ (立 りつ, 雑 ざつ), and Mandarin x- has two origins (from Middle Chinese k-/h- -> か行, but from MC s- -> さ行: 西 せい, 新 しん, 小 しょう). Taiwanese Hokkien helps disambiguate x-, but Hokkien h- itself maps to both か行 (海 hái) and は行 (法 huat, 福 hok). There is a real published research line (Japanese and Taiwanese academics) on using Taiwanese/Hokkien to predict Japanese kanji readings.

### Cited Findings
**Published research on using Hokkien/Taiwanese to predict on'yomi (exists; cite in the plan)**
- 佐藤圭司 (文藻外語大學) 「日本漢字音と閩南語韻母の対応―入聲音を中心に―」 studies how Japanese entering-tone endings -く/-き/-つ/-ち correspond to Hokkien finals, explicitly to support Taiwanese learners, on the premise that Hokkien readings let learners infer Japanese readings — [Wenzao paper (PDF)](https://wportfolio.wzu.edu.tw/ezfiles/0/1000/academic/13/academic_81978_5698089_16753.pdf); a companion paper by the same author covers diphthongs — [Wenzao paper 2 (PDF)](https://wportfolio.wzu.edu.tw/ezfiles/0/1000/academic/24/academic_82183_6753244_92331.pdf)
- 中澤信幸 「日本語の漢音・呉音と台湾語の読書音・俗音」 compares the Japanese 漢音/呉音 layers with Taiwanese literary (文讀) vs colloquial (白話) layers — [Yamagata Univ. bulletin (PDF)](https://www-hs.yamagata-u.ac.jp/wp-content/uploads/2017/10/kiyou09_04.pdf)
- 中澤信幸・岩城裕之・是澤範三 「日本語教育における『日台基本漢字』発音対照表の可能性について」 proposes a Taiwanese–Japanese kanji pronunciation correspondence table for Japanese teaching — [Yamagata Univ. (PDF)](https://www-hs.yamagata-u.ac.jp/wp-content/uploads/2020/09/ef66be80fb4b9bd1406133ac5fd3803a-1.pdf); see also [Yamagata repository](https://yamagata.repo.nii.ac.jp/record/1453/files/bgsscs-10-00130020.pdf)
- Earlier work: 陳子博 (1979) 「台湾閩南語の研究：日本漢字音研究への展開」 and 張瓊玲 (1984) 「日本漢音資料としての台湾閩南語の研究」 (both in 『語文研究』, Kyushu Univ.) — [Kyushu Univ. PDF 1](https://catalog.lib.kyushu-u.ac.jp/opac_download_md/12078/p048.pdf); [Kyushu Univ. PDF 2](https://catalog.lib.kyushu-u.ac.jp/opac_download_md/12011/p028.pdf)
- A KAKENHI project (21520522) on entering-tone interference for Chinese-speaking learners produced teaching materials, and reports that some Taiwanese Hokkien speakers tend not to keep /p̚ t̚ k̚/ distinct. This matters for the plan: you cannot assume every Taiwanese learner reliably tells -p/-t/-k apart — [KAKEN report (PDF)](https://kaken.nii.ac.jp/file/KAKENHI-PROJECT-21520522/21520522seika.pdf)

**Rule-by-rule verdicts.** The general Middle-Chinese → Japanese correspondences below are standard Sino-Japanese phonology. Taiwanese readings follow 教育部臺灣台語常用詞辭典 (Tâi-lô) conventions (not fetched entry-by-entry this session; spot-check at [sutian.moe.edu.tw](https://sutian.moe.edu.tw/))
- (1) Mandarin -n → ん (山 さん, 新 しん, 安 あん, 漢 かん): **OK.** Caveat: Mandarin -n also comes from Middle Chinese -m (三 sam, 心 sim, 金 kim, 南 lâm in Taiwanese). Japanese has ん for both, so the rule still works, and Taiwanese -m is a bonus clue rather than a problem. (not fetched this session)
- (2) Mandarin -ng → long vowel う/い (東 とう, 生 せい, 方 ほう, 京 きょう/けい): **OK.** Refinement: -ng shows up as い after front vowels (-eng/-ing types: 生 せい, 京 けい, 平 へい, 冷 れい) and as う elsewhere (東 とう, 方 ほう, 京 呉音 きょう). (not fetched this session)
- (3) Taiwanese -t → つ/ち (日 ji̍t にち/じつ, 一 it いち, 發 huat はつ, 結 kiat けつ): **OK.** The romanizations are correct literary (文讀) Tâi-lô readings. Notes: 日 is li̍t/gi̍t in some accents. ち is typically 呉音 and つ 漢音 (日 にち/じつ, 一 いち/いつ). Colloquial readings (一 tsi̍t) do not help, so the app should show the 文讀 reading.
- (4) -k → く/き (學 ha̍k がく, 國 kok こく, 力 li̍k りょく/りき, 式 sik しき): **OK.** き mostly appears after front vowels (式 しき, 石 せき, 的 てき, 歴 れき, 益 えき). 學 colloquial is o̍h and 力 colloquial is la̍t, so use the literary form.
- (5) -p → historical ふ → modern long vowel, or gemination (十 si̍p じゅう, 急 kip きゅう, 入 ji̍p にゅう, 合 ha̍p ごう/がっ, 合併 がっぺい): **PARTLY.** The examples are correct (十 じふ→じゅう, also じっ in 十回; 合 also かっ in 合戦). Add the important exception: a group of -p characters have 慣用音 in つ, e.g. 立 りつ, 雑 ざつ, 圧 あつ, 執 しつ, 湿 しつ, 接 せつ, 摂 せつ. The rule should read "-p → う (long vowel), or っ before a voiceless consonant in compounds, and sometimes つ". (not fetched this session)
- (6) Mandarin f- → は行 (法 ほう, 福 ふく, 分 ふん/ぶん): **PARTLY.** The examples are fine (法 also ほっ/はっ as in 法被 はっぴ, 法度 はっと). Caveat: Mandarin f- from voiced MC b- gives ば行 in 呉音 (分 ぶん, 仏 ぶつ, 奉 ぶ). Also, the neighbouring Mandarin w- (from MC m-) gives ま/ば行 (文 もん/ぶん, 物 もつ/ぶつ, 万 まん/ばん, 無 む/ぶ), so learners should not extend the f- rule to w-. (not fetched this session)
- (7) Mandarin h-/x- → か行 (海 かい, 漢 かん, 學 がく): **PARTLY — needs a major exception.** Mandarin x- has two sources. (a) MC velar/glottal x-/ɣ- or palatalized k- → か行/が行 (喜 き, 香 こう, 學 がく, 下 か/げ). (b) MC s-/z- → さ行 (西 せい, 小 しょう, 新 しん, 心 しん, 先 せん, 習 しゅう). Taiwanese separates these (西 se, 新 sin vs 喜 hí), which is a good selling point for Taiwanese users. But Taiwanese h- has its own trap: it also comes from MC f-, which gives は行 (法 huat ほう, 福 hok ふく, 方 hong ほう). Some MC ɣ- characters have わ/お-type readings (和 わ, 話 わ, 黄 おう/こう, 横 おう, 会 え/かい, 回 え/かい, 惑 わく). Note too that 學 がく is the 呉音; the 漢音 is かく. (not fetched this session)
- (8) 呉音/漢音 layers (人 にん/じん, 生 しょう/せい, 行 ぎょう/こう): **OK.** In each pair the first reading is 呉音 and the second 漢音. 行 also has the 唐宋音 あん (行灯 あんどん). The Nakazawa paper above is a good source for a 呉音/漢音 ↔ 白話/文讀 analogy — [Yamagata Univ. bulletin](https://www-hs.yamagata-u.ac.jp/wp-content/uploads/2017/10/kiyou09_04.pdf)

### Inferences
- The plan's framing ("Taiwanese helps predict on'yomi") has academic backing. Present it as a set of probabilistic hints with exception lists, not as deterministic rules. Showing the Taiwanese 文讀 (literary) reading is essential, because 白話 readings mostly do not map.
- Recommended UI phrasing: "大多數情況" (in most cases), plus an "例外" (exceptions) chip on each rule card.

### Gaps
- Each Taiwanese romanization was not checked one by one against sutian.moe.edu.tw in this session. They match standard Tâi-lô literary readings to the best of my knowledge.
- No quantitative coverage figures (e.g., "rule X predicts N% of 常用漢字") were found. The Sato and Nakazawa papers may contain counts; read them for numbers.

## 2. Shinjitai vs Traditional character pairs

### Takeaway
All 16 pairs and both "similar but different" pairs in the plan are correct.

### Cited Findings
- 學→学, 國→国, 發→発, 廣→広, 邊→辺, 號→号, 讀→読, 圖→図, 氣→気, 實→実, 對→対, 單→単, 賣→売, 譯→訳, 險→険, 樣→様: all are standard 常用漢字表 shinjitai with the listed 康熙/traditional forms (the 常用漢字表 prints the traditional form in brackets) — [文化庁 常用漢字表 (2010) PDF](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/pdf/joyokanjihyo_20101130.pdf) (not fetched this session)
- 步 (Taiwan standard, no dot under 止) vs 歩 (Japanese, with the extra stroke/dot), and 黑 (Taiwan) vs 黒 (Japanese): **OK.** These are classic "looks the same, isn't" pairs, as are 練/練, 者/者 (Japanese drops the dot), 收/収 and 呂/呂. (not fetched this session)

### Inferences
- Useful additions to the "similar but different" list: 者 (Japanese has no dot), 都/都, 器 (Japanese 器 has 犬, which Taiwan also uses; mostly the same), 收/収, 狀/状, 將/将, 戶/戸, 骨/骨 (inner stroke direction differs), 角/角, 直/直 (stroke structure differs). These are commonly cited font/stroke differences.

### Gaps
- Not checked against the 教育部 國字標準字體 in this session.

## 3. Pitch accents (Tokyo, NHK-style numbering)

### Takeaway
I found no errors. 汽車 was verified in this session: 大辞林 gives [2] (odaka); the plan's "[2]/[1]" is acceptable only if a source listing [1] is cited. Otherwise state [2]. The rest match standard dictionary values to the best of my knowledge, but were not individually fetched from OJAD/NHK this session.

### Cited Findings
- 汽車 きしゃ: Tokyo [2] (尾高型) per 大辞林 3rd ed. as quoted on Wiktionary — [Wiktionary 汽車](https://en.wiktionary.org/wiki/汽車)
- The rest, checked against standard Tokyo accent values (not fetched this session; verify at [OJAD](https://www.gavo.t.u-tokyo.ac.jp/ojad/) or Wiktionary): 検討 けんとう[0] OK; 遠慮 えんりょ[0] OK; 迷惑 めいわく[1] OK; 大丈夫 だいじょうぶ[3] OK; 無理 むり[1] OK; 適当 てきとう[0] OK; 微妙 びみょう[0] OK; 工夫 くふう[0] OK; 勉強 べんきょう[0] OK; 丁寧 ていねい[1] OK; 我慢 がまん[1] OK; 邪魔 じゃま[0] OK; 手紙 てがみ[0] OK; 愛人 あいじん[0] OK; 娘 むすめ[3] (odaka) OK; 暗算 あんざん[0] OK; 新聞 しんぶん[0] OK; 怪我 けが[2] (odaka) OK; 必死 ひっし[0] OK; 箸 はし[1], 橋 はし[2], 端 はし[0] OK (the textbook minimal triplet).

### Inferences
- If the plan uses 汽車 in a minimal-set drill (記者/汽車/帰社), pin each value to one named dictionary. Dictionaries disagree on some of these words, and newer NHK editions sometimes list several accent types.

### Gaps
- Only 汽車 was verified against a source in this session. Before publication, run all 23 words through OJAD or an NHK/新明解 accent source, ideally in a script that uses UniDic aType (see section 6), and record the source for each.

## 4. Colloquial contractions

### Takeaway
All eight contractions are real and correctly glossed. Two nuances: やっぱ is a casual form of やっぱり (itself an emphatic form of やはり), and 〜たげる is casual (more common in Kanto/youth speech), not neutral.

### Cited Findings (standard descriptive grammar; not fetched this session)
- そりゃ < それは, こりゃ < これは (also ありゃ < あれは): OK.
- とこ < ところ: OK (e.g., 今行くとこ).
- やっぱ < やっぱり < やはり: OK. The chain is やはり → やっぱり (emphatic gemination) → やっぱ (clipping).
- 〜んです < 〜のです: OK (explanatory の/ん).
- 〜けりゃ / 〜きゃ < 〜ければ: OK (行かなけりゃ / 行かなきゃ).
- 〜んの < 〜るの (あんの = あるの, すんの = するの, 何してんの = しているの): OK. This is regressive assimilation of る before の/な.
- 〜たげる < 〜てあげる: OK (casual; e.g., 見せたげる).
- 〜てく < 〜ていく: OK (持ってく). Related contractions worth adding: 〜とく < 〜ておく, 〜ちゃう/〜じゃう < 〜てしまう/〜でしまう, 〜てる < 〜ている.

### Inferences
- In the course these should be tagged register = casual. 〜たげる and やっぱ should not appear in polite-register drills.

### Gaps
- No single authoritative web source was fetched for each contraction. Wiktionary or a reference grammar (e.g., *A Dictionary of Basic Japanese Grammar*) could be cited if needed.

## 5. Keigo items

### Takeaway
"03-XXXX-XXXX でいらっしゃいますね" is generally treated as over-applied honorifics: 尊敬語 raises a person, not a thing like a phone number. Use 「03-XXXX-XXXXでございますね」 or 「復唱いたします。03-XXXX-XXXX でよろしいでしょうか」. The plan's other "avoid with superiors / バイト敬語" items are mainstream business-manner positions. They are prescriptive norms rather than grammar errors, and the plan should present them that way. Survey data supports them.

### Cited Findings
- Business-phone manners: write down key information such as numbers and dates and read it back (復唱) to confirm — [リクナビ 電話マナー](https://job.rikunabi.com/contents/manners/1007/)
- いらっしゃる is the 尊敬語 of いる, used toward the other person (a person) — [Oggi](https://oggi.jp/6055885). Inference: applying でいらっしゃる to a phone number misuses a person-honorific. No business-manner page fetched in this session said this explicitly. The official framework is 文化審議会「敬語の指針」(2007), [文化庁 PDF](https://www.bunka.go.jp/seisaku/bunkashingikai/sokai/sokai_6/pdf/keigo_tosin.pdf) (not fetched this session).
- ご苦労様 vs お疲れ様: in the 文化庁 FY2005 (平成17年度) 国語に関する世論調査, for what to say to someone of higher job rank at the end of work, 69.2% chose 「お疲れ様（でした）」 and 15.1% chose 「御苦労様（でした）」 — [文化庁 平成17年度 調査](https://www.bunka.go.jp/tokei_hakusho_shuppan/tokeichosa/kokugo_yoronchosa/h17/)
- The FY2024 (令和6年度) survey found that ご苦労様です toward delivery workers is mainly used by middle-aged and older people, while about 90% of young people say ありがとう — [Web担当者Forum report on 文化庁 survey](https://webtan.impress.co.jp/n/2025/10/03/50149)
- Historical caveat: one article cites research that ご苦労様 was used to superiors in 1950s fiction, so the "never to superiors" rule may be a later prescriptive norm. The source is popular science, not primary — [ナゾロジー](https://nazology.kusuguru.co.jp/archives/192103/2)
- バイト敬語: in the FY1996 (平成8年度) survey, 「千円からお預かりします」 and 「お会計のほう、1万円になります」 were each 「気になる」 to roughly 30–40% of people, while 「ちょうどからお預かりします」 bothered 61.1%. That was the only one of the eight expressions where "bothered" outnumbered "not bothered" — [文化庁 平成8年度 調査](https://www.bunka.go.jp/tokei_hakusho_shuppan/tokeichosa/kokugo_yoronchosa/h08/)

### Verdicts
- 「〜でいらっしゃいますね」 for a phone number: plan says incorrect/over-polite → **OK** (over-honorific misapplication). Recommended: 「03-XXXX-XXXXでございますね」 / 「復唱いたします。〜でよろしいでしょうか」 / 「〜でお間違いないでしょうか」.
- 「なるほどですね」 to superiors is impolite → **PARTLY.** It is a widespread business-manner-book norm (なるほど sounds evaluative, and ですね after an interjection is non-standard). No official 文化庁 ruling was found. Present it as "business manner guidance". Alternatives: 「おっしゃる通りです」「さようでございますか」「勉強になります」.
- 「ご苦労様です」 to superiors → **OK as modern norm**, with survey support (69.2% vs 15.1%). Add a note that this is prescriptive and historically contested.
- 「よろしかったでしょうか」「〜になります」「1000円からお預かりします」 as バイト敬語/コンビニ敬語 → **OK**, supported by the 平成8年度 survey for the last two. Note that 「よろしかったでしょうか」 is regionally accepted in some areas (e.g., Hokkaido/Tohoku past-tense politeness). That claim is not verified this session.

### Gaps
- No 文化庁 percentage for 「よろしかったでしょうか」 was retrieved. A 平成15年度-era survey is believed to cover it; check the survey index.
- No primary manner-book publisher page explicitly condemning 「電話番号でいらっしゃいますね」 was fetched. The verdict rests on the definition of 尊敬語.

## 6. Corpus / data licensing

### Takeaway
CEJC: the full corpus is a paid, contract-based product, while 中納言 search access is free but requires an application. Vocabulary/frequency lists are published (short-unit lists ver.2022.09, and a 2024 version with 分類語彙表 numbers), but the page does not state their license, so assume citation is required and check terms before commercial reuse. UniDic is GPLv2 / LGPLv2.1 / BSD-new triple-licensed (commercial use OK) and carries accent fields. OJAD asks users not to use it for for-profit ventures, so do not scrape it for a commercial product. VOICEVOX software is free for commercial use, but each voice library has its own terms, and credit ("VOICEVOX:キャラ名") is generally mandatory.

### Cited Findings
**CEJC (日本語日常会話コーパス, NINJAL)**
- The full corpus (audio, video, transcripts, annotations, metadata) is a 有償版 (paid) that requires a usage contract. The 中納言 online search is 無償・要申請 (free, application required); search-hit audio can be played but not downloaded, and video is unavailable — [NINJAL CEJC page](https://www2.ninjal.ac.jp/conversation/cejc.html)
- The short-unit vocabulary list and word-count tables (短単位語彙表・語数表) ver.2022.09 were released 2022-09-06, based on about 200 hours of data in 中納言 2.6.0 (data ver. 2022.03), with entries down to frequency 1. A short-unit list with 分類語彙表 numbers was released 2024-03-05 (with a DOI) — [CEJC page](https://www2.ninjal.ac.jp/conversation/cejc.html); [解説 ver202209 (PDF)](https://www2.ninjal.ac.jp/conversation/cejc/data/0_CEJC短単位語彙表と語数表の解説_ver202209.pdf)
- Research using the corpus must cite one of the listed papers — [CEJC page](https://www2.ninjal.ac.jp/conversation/cejc.html). The vocabulary-list guide asks presentations to state the list version used and cite at least one related paper — [解説 ver202003 (PDF)](https://www2.ninjal.ac.jp/conversation/cejc-monitor/data/0_CEJC語彙表と語数表の解説_ver202003.pdf)
- Under the (monitor-version) terms, copyright belongs to 人間文化研究機構, use is free, users must declare purpose and scope in an application, and outputs must state that the corpus was used. The terms PDF could not be parsed in-session, so this comes from a search summary — [CEJC Terms of Service (PDF)](https://chunagon.ninjal.ac.jp/static/CEJC_TermsOfService.pdf); [guideline](https://www2.ninjal.ac.jp/conversation/cejc-monitor/doc/guideline.pdf)
- Correction for the plan: CEJC data is not freely redistributable. Any example sentences taken from CEJC transcripts should not be shipped in a commercial app without a contract.

**UniDic**
- UniDic for Contemporary Written Japanese ver. 2.x+ (formerly unidic-mecab) and Spoken Japanese ver. 2.2.x+ are "completely free software" under a GPLv2.0 / LGPLv2.1 / BSD New triple license and may be used for business purposes. Differently licensed UniDicMA versions require contacting NINJAL — [UniDic commercial use page](https://clrd.ninjal.ac.jp/unidic/en/commerce_use_en.html)
- The latest release noted is a set of 14 dictionaries (modern, classical, dialect including Kansai), ver.2025.12. Modern UniDic v2023.3 was released 2023-03-24 — [UniDic home](https://clrd.ninjal.ac.jp/unidic/)
- Accent fields: UniDic lexicon entries include aType (accent nucleus position), aConType (accent combination type, e.g. with numerals) and aModType — [unidic-py field notes](https://gitee.com/wangda11/unidic-py); the manual says accent and sound-change information can be used for TTS — [UNIDIC manual (PDF)](https://www.gavo.t.u-tokyo.ac.jp/~mine/japanese/nlp+slp/UNIDIC_manual.pdf). The precise aType semantics were not read directly in-session.
- The COPYING file of unidic-cwj/csj states it is copyrighted free software by the UniDic Consortium — [COPYING mirror](https://huggingface.co/andito/fast-unidic/blob/main/licenses/COPYING)

**BCCWJ frequency list**
- Not researched in this session (call budget). See Gaps.

**OJAD**
- OJAD "was developed to be used for academic research and educational purposes", and the site asks: "We ask that you refrain from using this site in for-profit ventures." The notes page does not mention scraping, redistribution or citation format. Inquiries: ojad@gavo.t.u-tokyo.ac.jp — [OJAD "Before using" notes](https://www.gavo.t.u-tokyo.ac.jp/ojad/eng/pages/notes)
- Verdict: scraping OJAD for a commercial or freemium product is **not OK** without written permission. Use it as a manual reference only, and generate accent data from UniDic aType (BSD-licensed) instead.

**VOICEVOX**
- Software terms: usable 「商用・非商用問わず」. Generated audio must follow each voice library's terms. A credit showing VOICEVOX was used is required. Redistribution without permission and reverse engineering are prohibited — [VOICEVOX 利用規約](https://voicevox.hiroshiba.jp/term/)
- The common credit format is 「VOICEVOX:キャラクター名」. A 2022 news article said any library may be used commercially with that credit, except that 青山龍星 needed prior confirmation for corporate use. This may be outdated — [窓の杜 (2022)](https://forest.watch.impress.co.jp/docs/news/1392112.html)
- For some characters (e.g., the 東北ずん子/ずんだもん family), commercial use *without* credit requires a paid contract of ¥400,000 (+tax) per character, per third-party summaries of those characters' terms — [re-birth-ai guide](https://re-birth-ai.com/voicevox-commercial-use-credit-guide/); [crystal-method](https://crystal-method.com/blog/voicevox-commercial/). Primary character term pages were not fetched.

**NHK 日本語発音アクセント新辞典 (NHK出版, 2016)**
- The dictionary is a copyrighted commercial publication. Individual accent facts (e.g., "橋 = 2") are facts and are generally not copyrightable. Systematically copying the dictionary's entries could infringe protection for 編集著作物 / データベースの著作物 (著作権法 第12条・第12条の2) — [e-Gov 著作権法](https://laws.e-gov.go.jp/law/345AC0000000048) (not fetched this session; legal inference, not legal advice).

### Inferences
- Safest stack for a commercial app: UniDic (BSD option) for readings and accents; VOICEVOX voices with per-character credit; CEJC/BCCWJ only for *derived statistics* (frequency ranks) with citation, after confirming the list license. Do not ship raw corpus sentences. Use OJAD and NHK as human-verification references only.

### Gaps
- BCCWJ short-unit frequency list (ccd.ninjal.ac.jp/bccwj/freq-list.html) license terms were not checked.
- The exact license of the CEJC vocabulary lists (free download? CC? commercial OK?) is not stated on the main page. Read cejc-wc.html or email NINJAL.
- The current VOICEVOX per-character terms (2026) were not individually fetched. Check each character page before launch.

## 7. Duolingo trademarks

### Takeaway
"DUOLINGO" is a registered USPTO trademark (Duolingo, Inc. holds many registrations). In this session I could not confirm USPTO registrations for "Streak Freeze", "Match Madness", "Legendary" or "Duolingo Stories". League tier names (Bronze, Silver, Gold, Sapphire, Ruby, Emerald, Amethyst, Pearl, Obsidian, Diamond) are ordinary words. Treat all of these as distinctive Duolingo product-feature names and do not reuse them, since reuse invites confusion and unfair-competition or trade-dress claims even without registration.

### Cited Findings
- Duolingo, Inc. owns the DUOLINGO word mark (filed 2014-01-21 for downloadable language-learning software) and many other marks, including TINYCARDS and DUOLINGO ABC — [Justia trademark listing (DUOLINGO 88718539)](https://trademark.justia.com/887/18/duolingo-88718539.html); [DUOLINGO ABC](https://trademark.justia.com/979/17/duolingo-97917228.html)
- A web search for "Streak Freeze" / "Match Madness" trademark records returned no USPTO hits — [search via Justia/markinton results; no record found](https://trademark.justia.com/owners/duolingo-inc-2782485)

### Inferences
- Even if unregistered, these are strongly associated with Duolingo. Use generic or original names (e.g., 連勝保護, 配對衝刺, 聯賽 with original tier names) and never "Duolingo-like" in marketing copy, to avoid trademark and passing-off risk in Taiwan (商標法 / 公平交易法).

### Gaps
- USPTO TSDR, EUIPO and J-PlatPat were not queried directly (the Justia owner page returned 403). Registration status of STREAK FREEZE, MATCH MADNESS, LEGENDARY, DUOLINGO STORIES, DUOLINGO MAX and the owl mascot "Duo" in the US, EU, JP and TW remains unverified. Do a manual search at [USPTO Trademark Search](https://tmsearch.uspto.gov/) and [J-PlatPat](https://www.j-platpat.inpit.go.jp/).
