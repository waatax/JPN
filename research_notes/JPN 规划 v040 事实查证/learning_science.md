# Learning-science and pacing claims in the JPN plan: fact-check

Source-status legend used below:
- **[V]** = verified in this session from the primary text or an authoritative abstract/catalogue.
- **[TK]** = standard citation given from the researcher's background knowledge (author/year/venue/DOI), NOT fetched in this session. The writer should spot-check these before publication. They are well-known, highly cited papers.
- Grades: **Supported / Partly supported / Unsupported (no source found)**.

## Q1. Wilson et al. (2019) "Eighty Five Percent Rule": what it showed and whether "80–85% first-try accuracy" for language learning is justified

### Takeaway
Wilson et al. proved mathematically that, for **binary classification tasks learned by stochastic gradient-descent learners with Gaussian noise**, the optimal *training* error rate is 15.87% (about 85% accuracy). They showed this in simulations (a perceptron, a two-layer network on MNIST, and the Law & Gold model of monkey perceptual learning) and ran **no human experiment**. The authors themselves say it still has to be generalised to multi-choice tasks and other learning algorithms. Applying it as "80–85% first-try accuracy" in human L2 learning is a **reasonable heuristic but an untested extrapolation**. Grade: **Partly supported (as a heuristic) / Unsupported (as a proven rule for language learning).**

### Cited Findings
- Citation: Wilson, R. C., Shenhav, A., Straccia, M., & Cohen, J. D. (2019). The Eighty Five Percent Rule for optimal learning. *Nature Communications*, 10, 4646. https://doi.org/10.1038/s41467-019-12552-4 [V, full text read]. Preprint: [bioRxiv 255182](https://www.biorxiv.org/content/10.1101/255182v1)
- Scope (abstract): the paper derives "conditions for this sweet spot for a broad class of learning algorithms in the context of binary classification tasks… for all of these stochastic gradient-descent based learning algorithms… the optimal error rate for training is around 15.87%". The rule was shown "for artificial neural networks used in AI and biologically plausible neural networks thought to describe animal learning" — [Wilson et al. 2019 PDF](https://worthylab.org/wp-content/uploads/2020/01/eightyfivepercentrule_naturecomm_2019.pdf) [V]
- 15.87% depends on the noise assumption. With Gaussian noise accuracy is 85%. It is 82% for Laplacian noise and 75% for Cauchy noise. — [Wilson et al. 2019](https://doi.org/10.1038/s41467-019-12552-4) [V]
- Simulations:
  - a one-layer perceptron on artificial 100-dimensional Gaussian stimuli;
  - a two-layer network (400 inputs, 50 hidden units) on MNIST digits recast as binary parity or magnitude tasks;
  - the Law & Gold reinforcement-learning model of monkeys learning the Random Dot Motion task.

  No human participants were tested. — [Wilson et al. 2019](https://doi.org/10.1038/s41467-019-12552-4) [V]
- The authors' caveats (Discussion):
  - Future work "should consider how batch-based training changes the optimal accuracy, and how the Eighty Five Percent Rule changes when there are more than two categories."
  - The work "represents the first step… although it remains to be generalized to a broader class of circumstances, such as multi-choice tasks and different learning algorithms."
  - "Not all models will exhibit a sweet spot of difficulty for learning." Their example is an ideal Bayesian learner with perfect memory.
  - Whether human engagement peaks at 85% is left as "interesting to test."

  — [Wilson et al. 2019](https://doi.org/10.1038/s41467-019-12552-4) [V]
- The authors note that psychophysics staircases are "commonly designed to produce about 80–85% accuracy." They also link the result to Desirable Difficulties, the Region of Proximal Learning and Flow, but conceptually only. — [Wilson et al. 2019](https://doi.org/10.1038/s41467-019-12552-4) [V]
- Commentary: the paper examines only one variable (training difficulty), and calling it a "rule" over-generalises. — [AQR International commentary](https://aqrinternational.co.uk/the-eighty-five-percent-rule-for-optimal-learning-2). The lead author said in press coverage that it would most likely apply to *perceptual* learning in humans. — [Neuroscience News](https://neurosciencenews.com/learning-optimized-15171/)

### Inferences
- Language learning (recalling a word, producing a sentence, parsing grammar) is mostly not binary perceptual classification. Human memory is also not pure SGD: retrieval-practice and spacing effects come from memory consolidation, not from the gradient size. So "85%" is not derived for this domain.
- The direction ("not too easy, not too hard") does fit other evidence: desirable difficulties, and the finding that successful but effortful retrieval helps more than easy re-study.
- **Suggested rewording:** "We target roughly 80–90% first-try accuracy as a *design heuristic*. It is inspired by Wilson et al. (2019), who derived ~85% as optimal for binary-classification learning in machine and animal-learning models, and it matches the 80–85% accuracy targets common in psychophysics staircases. It has not been tested for human language learning, so we will tune the target using our own retention data."

### Gaps
- I found no human-subject RCT testing ~85% accuracy as optimal for vocabulary or grammar learning.
- Dynamic-difficulty and adaptive-testing literature (e.g., Duolingo's half-life regression) was not reviewed here.

## Q2. Evidence tiers: retrieval practice, spacing, interleaving, feedback, dual coding, formulaic sequences; PMID check

### Takeaway
Retrieval practice and spacing are the best-supported techniques. They are rated "high utility" by Dunlosky et al. (2013) and backed by large meta-analyses. Interleaving has moderate support and depends on the task. Feedback is effective overall, but **immediate is not uniformly better than delayed**. "Dual coding" as a branded principle is weaker; the multimedia-learning research is the more defensible evidence. Formulaic sequences are well established as central to L2 fluency. Both PMIDs almost certainly map to the stated papers, but **the mapping could not be confirmed by fetch in this session** because PubMed blocked automated access.

### Cited Findings
- **PMID 18276894** → Karpicke, J. D., & Roediger, H. L. III (2008). The critical importance of retrieval for learning. *Science*, 319(5865), 966–968. https://doi.org/10.1126/science.1152408 [TK; the PubMed fetch returned a cookie wall, and a web search could not confirm the PMID mapping]. In a Swahili–English word-pair study, repeated *retrieval* produced about 80% recall after one week. Dropping items from testing once learned cut recall to about 30–35%, while dropping them from *study* had little effect. Students could not predict this. [TK]
- **PMID 16719566** → Cepeda, N. J., Pashler, H., Vul, E., Wixted, J. T., & Rohrer, D. (2006). Distributed practice in verbal recall tasks: A review and quantitative synthesis. *Psychological Bulletin*, 132(3), 354–380. https://doi.org/10.1037/0033-2909.132.3.354 [TK; same verification caveat]. It synthesised 839 assessments from 317 experiments in 184 articles. Spaced practice beat massed practice, and the optimal gap grows with the retention interval. [TK]
- Dunlosky, Rawson, Marsh, Nathan & Willingham (2013), *Psychological Science in the Public Interest*, 14(1), 4–58, https://doi.org/10.1177/1529100612453266 [TK]:
  - practice testing and distributed practice are rated **high utility**;
  - interleaved practice is rated **moderate**;
  - highlighting and rereading are rated low.
- Rowland, C. A. (2014). The effect of testing versus restudy on retention: A meta-analytic review of the testing effect. *Psychological Bulletin*, 140(6), 1432–1463. https://doi.org/10.1037/a0037559 [TK]. Overall g ≈ 0.50. The effect is larger with feedback and with recall-type tests.
- Adesope, O. O., Trevisan, D. A., & Sundararajan, N. (2017). Rethinking the use of tests: A meta-analysis of practice testing. *Review of Educational Research*, 87(3), 659–701. https://doi.org/10.3102/0034654316689306 [TK]. Overall g ≈ 0.61 for practice tests versus other conditions (≈ 0.51 versus restudy).
- Interleaving: Brunmair, M., & Richter, T. (2019). Similarity matters: A meta-analysis of interleaved learning and its moderators. *Psychological Bulletin*, 145(11), 1029–1052. https://doi.org/10.1037/bul0000209 [TK]. Overall g ≈ 0.42, strongest for discriminating similar categories (e.g., paintings) and weak or negative for some materials such as word lists.
- Feedback: Wisniewski, Zierer & Hattie (2020). The power of feedback revisited. *Frontiers in Psychology*, 10, 3087. https://doi.org/10.3389/fpsyg.2019.03087 [TK]. d ≈ 0.48, with high variability. Kulik & Kulik (1988, *Review of Educational Research*, 58(1), 79–97) found immediate feedback better in applied classroom studies, but *delayed* feedback often better in lab list-learning [TK].
- Dual coding: the theoretical origin is Paivio (1971/1986). The applied evidence is Mayer's multimedia principle (words + pictures > words alone), reviewed in Mayer (2009/2021), *Multimedia Learning*, Cambridge UP [TK]. Dunlosky et al. (2013) did not evaluate dual coding.
- Formulaic sequences: Wray (2002), *Formulaic Language and the Lexicon*, Cambridge UP [TK]. Boers & Lindstromberg (2012), Experimental and intervention studies on formulaic sequences in a second language, *Annual Review of Applied Linguistics*, 32, 83–110, https://doi.org/10.1017/S0267190512000050 [TK]. Formulaic sequences are processed faster and contribute to perceived fluency and native-likeness.
- Context: Webb, Uchihara & Yanagisawa (2023, *Studies in Second Language Acquisition*) meta-analysed incidental vocabulary learning (24 studies, 2,771 participants) — [Cambridge](https://www.cambridge.org/core/product/E38E3468FD2090B1FA3051051DE8E70C) [V, snippet]

### Inferences
- **Suggested tiering:**
  - **Tier A (robust, meta-analytic):** retrieval practice, spacing.
  - **Tier B (good but conditional):** feedback (timing matters), interleaving (for confusable categories, e.g., similar kanji, は/が, transitive/intransitive pairs).
  - **Tier B/C:** dual coding / multimedia (supported for words + relevant images; avoid decorative images).
  - **Tier B (L2-specific):** chunk / formulaic-sequence instruction.
- **Rewording if the plan says "immediate feedback is always best":** "Give corrective feedback on every attempt. Immediate feedback is the default for drills; delayed review feedback can be equally or more effective for retention."

### Gaps
- The PMID→paper mapping could not be confirmed by direct PubMed or Europe PMC fetch (cookie wall and timeout). Effect-size numbers marked [TK] should be checked against the abstracts.

## Q3. Shadowing in L2 (Japanese and English)

### Takeaway
Shadowing has a reasonable body of small-scale, mostly Japan-based EFL studies showing listening and pronunciation gains, with larger benefits for lower-proficiency learners. **No published meta-analysis with pooled effect sizes was found.** Grade: claims of "proven" or "large" effects are **Partly supported**.

### Cited Findings
- Hamada, Y. (2018). Shadowing: What is it? How to use it. Where will it go? *RELC Journal*. https://journals.sagepub.com/doi/10.1177/0033688218771380 [V, abstract]. Most shadowing studies were conducted in Japan; results on whether shadowing works for all learners are not uniform.
- Hamada, Y. (2016). Shadowing: Who benefits and how? Uncovering a booming EFL teaching technique for listening comprehension. *Language Teaching Research*, 20(1), 35–52. https://doi.org/10.1177/1362168815597504 [TK]. Lower-proficiency learners benefited more than intermediate learners. The JALT Journal review describes a 2016 Hamada study with 43 undergraduates split by proficiency, where lower-proficiency learners gained more — [JALT Journal 47.1](https://jalt-publications.org/sites/default/files/pdf-article/jj47.1-art1.pdf) [V, secondary]
- Hamada (2015, Akita Univ. bulletin): 80 sophomores did 8 shadowing sessions, and listening scores improved significantly. Hamada (2012): 47 freshmen did 8 lessons with varied English accents, and comprehension improved. Both are pre/post designs, sometimes without a control group — [JAMES 2012](https://www.jstage.jst.go.jp/article/james/2/1/2_109/_article); [Second Language journal](https://www.jstage.jst.go.jp/article/secondlanguage/8/0/8_27/_article/-char/en) [V, snippets]
- Kadota, S. (2007). *シャドーイングと音読の科学* (The science of shadowing and oral reading). Cosmopier [TK]. An influential **book**, not peer-reviewed. It frames shadowing as working on phonological-loop and perception automatisation.
- No pooled shadowing meta-analysis was found. The closest is a 2024 Oxford MSc systematic review on shadowing for pronunciation — [ORA Oxford](https://ora.ox.ac.uk/objects/uuid:3104cae1-3a6b-400a-b173-de44384238d2/files/r1z40kv86w) [V, existence only]

### Inferences
- **Suggested rewording:** "Shadowing is supported by multiple small classroom studies (mostly Japanese EFL learners) for listening and prosody, especially for lower-intermediate learners using material slightly below their level. No meta-analysis has yet quantified the effect."
- Most evidence is for L2 English by Japanese L1 speakers. Evidence for L2 *Japanese* shadowing (e.g., for Chinese-L1 learners) exists in Japanese-language-education journals but was not retrieved here.

### Gaps
- No effect sizes retrieved. Studies of shadowing in L2 Japanese (日本語教育) were not reviewed.

## Q4. Gamification: short-term engagement vs. long-term learning; Duolingo efficacy; streaks and anxiety

### Takeaway
Meta-analytic evidence shows small-to-medium positive effects of gamification on cognitive, motivational and behavioural outcomes. The cognitive effect is the most robust; the motivational and behavioural effects are less stable in rigorous studies. Duolingo's widely cited "34 hours = 1 college semester" comes from a **company-funded, Spanish-only, high-dropout** study. Streak-anxiety evidence is mostly anecdotal or industry material. Grade: "gamification improves learning" is **Partly supported**; "streaks are harmless/purely beneficial" is **Unsupported**.

### Cited Findings
- Sailer, M., & Homner, L. (2020). The gamification of learning: A meta-analysis. *Educational Psychology Review*, 32, 77–112. https://doi.org/10.1007/s10648-019-09498-w [V, catalogue abstract]:
  - cognitive g = .49 (95% CI .30–.69, k = 19, N = 1,686);
  - motivational g = .36 (95% CI .18–.54, k = 16, N = 2,246);
  - behavioural effect also significant (value cut off in the snippet; ≈ .25 [TK]).

  The cognitive effect was stable in high-rigour studies; the motivational and behavioural effects were less stable. Game fiction and social interaction moderated the behavioural outcomes — [Springer](https://link.springer.com/article/10.1007/s10648-019-09498-w); [Augsburg OPUS](https://opus.bibliothek.uni-augsburg.de/opus4/frontdoor/index/index/docId/109056)
- Vesselinov, R., & Grego, J. (2012). *Duolingo Effectiveness Study* (report commissioned by Duolingo) — [Scribd copy](https://www.scribd.com/doc/295554832/DuolingoReport-Final) [V, via snippets]:
  - Spanish only, about 8 weeks, Sep–Nov 2012.
  - Estimated 26–49 hours (mean 34) to cover one college semester of Spanish.
  - Funded by Duolingo, though the analysis was independent.
- Critique: Krashen noted mean use was only 22 h, with 25% using ≤ 8 h — [Krashen critique](https://www.scribd.com/doc/311656246/krashen-does-duolingo-trump-pdf). [TechCrunch 2013](https://techcrunch.com/2013/01/17/study-learning-spanish-with-duolingo-can-be-more-effective-than-college-classes-or-rosetta-stone/amp) covered the report.
- Loewen, S., et al. (2019). Mobile-assisted language learning: A Duolingo case study. *ReCALL*, 31(3). https://doi.org/10.1017/S0958344019000065 — [Cambridge PDF](https://cambridge.org/core/services/aop-cambridge-core/content/view/A4D7C8F71782A37D258C19F357DDBCBE/S0958344019000065a.pdf/mobileassisted_language_learning_a_duolingo_case_study.pdf) [V, snippet]. Limited independent research has raised issues with persistence, motivation and efficacy. In this study, gains correlated with time on app, and attrition and motivation were problems [TK on details].
- Streaks:
  - Duolingo's own blog says streaks deliberately exploit **loss aversion** — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit).
  - Design commentary notes streaks can "create anxiety and unhealthy attachment" — [UX Magazine](https://uxmag.com/articles/the-psychology-of-hot-streak-game-design).
  - The Decision Lab cites a *Journal of Consumer Research* paper finding users who break a streak are more likely to quit entirely — [The Decision Lab](https://thedecisionlab.com/es-ES/insights/consumer-insights/streak-creep-the-perils-of-too-much-gamification). This is secondhand; it is likely Silverman & Barasch (2023), "On or Off Track: How (Broken) Streaks Affect Consumer Decisions," *JCR* [TK].
  - Learner anxiety reports are anecdotal — [The Independent via Gulf Today](https://gulftoday.ae/Opinion/2023/11/06/The-language-app-you-just-cant-put-down).

### Inferences
- **Suggested rewording:** "Gamification has small-to-moderate positive effects on learning and motivation in meta-analyses (Sailer & Homner, 2020). Effects on sustained behaviour are less robust, and loss-aversion mechanics such as streaks may raise drop-out after a break. We therefore include streak freezes, 'rest days', and no punitive messaging."
- Do not cite "Duolingo 34 h = 1 semester" as general efficacy evidence for Japanese. It was Spanish, company-commissioned, and had heavy attrition.

### Gaps
- No peer-reviewed study directly measuring streak-induced anxiety in language-app users was found.
- No independent RCT of Duolingo Japanese was found.

## Q5. Time-to-proficiency: FSI Japanese, hours for kanji-background learners, and "zero to C1 in 52 weeks"

### Takeaway
FSI places Japanese in its hardest category for native English speakers: about 88 weeks, roughly 2,200 class hours, to reach Professional Working Proficiency. Chinese-literate learners need substantially fewer hours. Japanese Language Education Center data put **N1 at about 1,700–2,600 hours for kanji-background learners** (vs. 3,000–4,800 for others). "Zero to C1 in 52 weeks" would require about **33–50 study hours per week every week for a year**. That is full-time intensive study, so the claim is **implausible for a typical self-study app user** and only marginally plausible for a full-time Taiwanese learner. Grade: **Unsupported as a general promise.**

### Cited Findings
- FSI: Japanese is a "super-hard" Category IV language, about 88 weeks (2,200 class hours), for native English speakers to reach "Professional Working Proficiency" (ILR S3/R3) in intensive classes with extensive self-study — [U.S. Department of State, FSI](https://www.state.gov/foreign-language-training/) [TK; the page returned 403 to the fetcher, but the figure is widely reproduced]. The writer should note that FSI is for **English** L1 speakers and is not calibrated for Chinese L1.
- Japanese Language Education Center (2010–2015 data), hours needed:

  | Level | Learners with kanji knowledge | Learners without |
  |---|---|---|
  | N2 | 1,150–1,800 h | 1,600–2,800 h |
  | N1 | 1,700–2,600 h | 3,000–4,800 h |

  Source: [Wikibooks JLPT Guide](https://en.wikibooks.org/wiki/JLPT_Guide/About_JLPT); [Wikipedia JLPT](https://en.wikipedia.com/wiki/JLPT) [V, secondary reproduction; not an official JEES publication].
- JEES does not publish an official "hours required" figure — [GyanMirai calculator page](https://www.gyanmirai.com/tools/jlpt-time-to-pass) [V, low-quality source; the claim itself not verified at JEES].
- A commercial school estimates about 1,475 h (N2) and 2,150 h (N1) for Chinese speakers — [Coto Academy](https://cotoacademy.com/how-long-chinese-speakers-learn-japanese/) [V; marketing source, treat with caution].

### Inferences
- Arithmetic: 1,700–2,600 h ÷ 52 weeks = 33–50 h/week. Even the low end exceeds typical app engagement (minutes per day) by an order of magnitude.
- JLPT N1 is a receptive test (reading and listening only). It does not test speaking or writing, so N1 ≠ full CEFR C1 in productive skills.
- **Suggested rewording:** "For a Taiwanese learner with Chinese-character literacy, published estimates suggest about 1,700–2,600 study hours to reach JLPT N1 (receptive C1-equivalent). At 10 h/week that is about 3.5–5 years; at full-time intensity (~40 h/week) about 1 year. The 52-week C1 track is an *intensive full-time* scenario, not the default."

### Gaps
- An official JEES/JF CEFR–JLPT score correspondence was not retrieved in this session.
- No peer-reviewed study of hours-to-level specifically for Taiwanese learners was found.

## Q6. Speech rate of Japanese TV news announcers and native silent reading speed

### Takeaway
The often-quoted "NHK = 300 characters/min" is a **widely repeated rule of thumb that I could not trace to an NHK/放送文化研究所 publication**. Measured broadcast speech is commonly reported in morae: broadcast interpretation is 440–490 mora/min (≈ 7.3–8.2 mora/s). For silent reading, the "400–600 chars/min" figure is **not well sourced**. One eye-tracking study found untrained adults reading novels "as fast as possible" at about 1,200 chars/min, while an old Japanese pedagogy source cites about 300 chars/min as "standard". Grade: **Partly supported / poorly sourced.**

### Cited Findings
- Kiso (1998) puts broadcast interpretation speed at 440–490 mora/min (mean 465), with ≤ 450 mora/min judged easy to follow — cited in [Rikkyo Univ. paper on KBS news interpretation on NHK BS1](https://rikkyo.repo.nii.ac.jp/record/5837/files/AA12405898_05_07.pdf) [V, snippet]. Note that this is *interpreters*, not NHK announcers.
- Sugito Miyoko analysed news speech time, pause time and speech rate, distinguishing announcers from newscasters — [Osaka Shoin repository](https://osaka-shoin.repo.nii.ac.jp/record/1404/files/KJ00000382911.pdf) [V, existence; figures not extracted].
- The NICT technical report treats the mora as the natural unit for speech rate — [NICT Kiho](https://www.nict.go.jp/publication/kiho/16/083/Kiho_Vol16_No083_pp123-127.pdf) [V, snippet].
- Miyata, H., Minagawa-Kawai, Y., Watanabe, S., Sasaki, T., & Ueda, K. (2012). Reading speed, comprehension and eye movements while reading Japanese novels. *PLoS ONE*, 7(5), e36091. https://doi.org/10.1371/journal.pone.0036091 [V].
  - Untrained adults (n = 14, ages 25–48) and university students (n = 14) read on screen "as fast as possible" while comprehending, averaging about **1,237 and 1,193 characters/min**.
  - A trained speed-reader reached about 5,644 chars/min.
- An older Japanese-education paper describes "1分間に三百字" as a standard reading speed, without clear data provenance or reading mode — [Hiroshima Univ. repository](https://ir.lib.hiroshima-u.ac.jp/24174/files/41858) [V, snippet].
- IReST (Trauzettel-Klosinski & Dietz, 2012, *IOVS*, 53(9), 5452–5461) measured **oral** reading in 17 languages, including Japanese with n = 36. The cross-language mean is 863 ± 234 chars/min; the Japanese-specific figure was not retrieved — [Univ. of Turku record](https://research.utu.fi/converis/portal/detail/Publication/21515307?lang=en_US) [V].

### Inferences
- **Suggested rewording:**
  - Speech: "NHK-style news is read at roughly 7–8 morae per second (≈ 400–480 morae/min; the commonly cited '~300 characters/min' is an informal rule of thumb)."
  - Reading: "Native adult silent reading of Japanese prose is commonly reported in the high hundreds to over 1,000 characters/min (Miyata et al., 2012, ~1,200 chars/min for novels under speed instructions)." Avoid giving a precise "400–600" without a source.
- Characters/min depends heavily on kanji density. Morae/s is the better unit for listening targets.

### Gaps
- No primary NHK 放送文化研究所 measurement of announcer speech rate was retrieved.
- The Japanese-specific IReST value was not obtained.

## Q7. Unsourced numeric claims (function words, unnatural sentences, 8-second lead, 80% completion) and Nation-based vocabulary rules

### Takeaway
None of the four specific statistics could be traced to any source. They should be **removed or labelled as internal hypotheses to measure**. On vocabulary, the research suggests about 8–10+ encounters for durable incidental learning, with repetition having only a medium effect (r ≈ .34). A "3 encounters" capture rule is therefore a minimum trigger, not a mastery criterion. Comprehension of TV needs about 95–98% lexical coverage (possibly ~90% for TV). A "50% comprehension threshold" conflates comprehension with coverage and needs redefinition.

### Cited Findings
- **"50 function words participate in >90% of sentences"**: no source found [Unsupported]. It is plausible that particles (は/が/を/に/の/で/て/た) appear in nearly every sentence, but this must be measured on a corpus such as NINJAL's BCCWJ.
- **"Non-native self-made sentences are 30–70% unnatural"**: no source found [Unsupported]. The range is too wide to be a finding.
- **"First 8 seconds of a news lead give 70% of content"**: no source found [Unsupported]. The inverted-pyramid convention is real, but there is no quantified "8 s / 70%" study.
- **"80% of users who start a 1-minute session finish a full lesson"**: no source found [Unsupported]. Duolingo's public completion and streak-lift numbers are company blog claims, not peer-reviewed — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit).
- Repetition:
  - Uchihara, T., Webb, S., & Yanagisawa, A. (2019). The effects of repetition on incidental vocabulary learning: A meta-analysis of correlational studies. *Language Learning*, 69(3), 559–599. https://doi.org/10.1111/lang.12343 — [Zendy](https://zendy.io/title/10.1111/lang.12343) [V, snippet]. Medium effect, r = .34. Moderated by learner vocabulary size, spacing, visual support and engagement. Maximum repetitions in the studies ranged from 2 to 20.
  - Webb (2007, *Applied Linguistics*, 28(1), 46–65, https://doi.org/10.1093/applin/aml048): about 10 encounters gave substantial gains across knowledge aspects [TK].
  - Waring & Takaki (2003, *Reading in a Foreign Language*, 15(2)): even 8 encounters in graded readers left many words unretained at a delay [TK].
  - Nation (2013), *Learning Vocabulary in Another Language* (2nd ed.), Cambridge UP, reviews these and stresses quality of encounter, not a fixed number [TK].
- Coverage:
  - Webb & Rodgers (2009), The lexical coverage of movies/TV programs, *Applied Linguistics* / *Language Learning* (citation labels vary between 2009a/b). In 88 TV programmes (264,384 words), 3,000 word families plus proper nouns and marginal words gave 95.45% coverage, and 7,000 gave 98.27%. The authors suggest about 90% coverage may suffice for TV — [ResearchGate](https://www.researchgate.net/publication/229771382_Vocabulary_Demands_of_Television_Programs); [Webb 2010, RFL](http://www2.hawaii.edu/~readfl/rfl/April2010/articles/webb.pdf) [V, snippets].
  - Hu & Nation (2000, *Reading in a Foreign Language*, 13(1), 403–430): 98% coverage was needed for adequate unassisted comprehension of fiction [TK].
  - Laufer & Ravenhorst-Kalovski (2010, *RFL*, 22(1), 15–30): 95% is the "minimal" and 98% the "optimal" coverage [TK].

### Inferences
- **"3 encounters" rule — suggested rewording:** "A word is *captured* into the SRS after 3 encounters in authentic input. Mastery requires further spaced retrievals; research suggests ~8–10+ meaningful encounters for durable knowledge."
- **"50% comprehension threshold" — suggested rewording:** "Start a drama when the learner knows ~90–95% of its running words (coverage). Expect comprehension to be only partial below ~95% coverage." A 50% *comprehension* target is a pedagogical choice, not a research threshold. Hu & Nation found that coverage around 80% gave inadequate comprehension for most readers.
- Coverage studies are for English word families. Japanese needs a different counting unit (words vs. kanji), so the numbers are only approximate for Japanese.

### Gaps
- No Japanese-specific lexical-coverage study for TV dramas was retrieved in this session. Such studies may exist in the 日本語教育 literature.
- None of the four unsourced statistics could be found anywhere. They should be treated as fabricated or internal estimates until measured.
