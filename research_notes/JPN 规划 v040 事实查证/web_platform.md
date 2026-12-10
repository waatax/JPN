# Web platform fact-check for a static, local-first Japanese-learning PWA (as of 10 December 2026)

Scope: Vite + React + TypeScript, deployed on GitHub Pages. Each claim below gets a verdict (correct / partly correct / wrong), the accurate statement, and sources. Version and release dates for browsers come from MDN browser-compat-data (BCD, `main` branch, read 2026-12-10). In that data the current stable releases were Chrome 159 (2026-12-08), Firefox 162 (2026-12-08) and Safari 27.2 (2026-10-26) ([BCD browsers/chrome.json](https://github.com/mdn/browser-compat-data/blob/main/browsers/chrome.json), [firefox.json](https://github.com/mdn/browser-compat-data/blob/main/browsers/firefox.json), [safari.json](https://github.com/mdn/browser-compat-data/blob/main/browsers/safari.json)).

## Q1. Web Speech API SpeechRecognition: "Chrome sends audio to the cloud; Firefox does not support it; iOS Safari support is inconsistent"

### Takeaway
**Partly correct, and out of date.** Chrome's *default* path is still server-based. Since Chrome 139 (2025-08-05), though, a page can require on-device recognition with `processLocally` together with `SpeechRecognition.available()` and `install()`. **"Firefox does not support it" is now wrong:** Firefox 160 (2026-11-10) shipped SpeechRecognition on desktop, on-device only, in 40 languages. It is not available on Firefox for Android. Safari still supports only the `webkit`-prefixed API, with no `processLocally`, `available()` or `install()`. I found no confirmation that on-device ja-JP exists in Chrome, Edge or Firefox.

### Cited Findings
- MDN rates `SpeechRecognition` "Limited availability" (not Baseline). Its note: "On some browsers, speech recognition uses a server-based recognition engine by default. Your audio is sent to a web service for recognition processing, so recognition won't work offline unless you require on-device recognition using `processLocally`." — [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- MDN lists the on-device API surface: `processLocally` ("whether speech recognition must be performed locally on the user's device"), static `SpeechRecognition.available()` and static `SpeechRecognition.install()` ("installs the required language packs for on-device speech recognition"). `grammars` is deprecated and has no effect. — [MDN SpeechRecognition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition), [MDN available()](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/available_static), [MDN install()](https://developer.mozilla.org/docs/Web/API/SpeechRecognition/install_static)
- BCD support data (main branch, Dec 2026):
  - **Chrome:** unprefixed `SpeechRecognition`, `processLocally`, `available()` and `install()` in 139 (2025-08-05). `webkitSpeechRecognition` since 33. `phrases` since 142. `unspokenPunctuation` since 151 (2026-07-28). Edge and Chrome Android are marked "mirror" (same as Chrome).
  - **Firefox:** unprefixed and `webkit`-prefixed in 160. `speechstart` and `speechend` are "never fired". `phrases` "can be set but do not affect recognition".
  - **Safari:** `webkit` prefix only, since 14.1. No `processLocally`, `available()`, `install()` or `phrases`. `continuous` was a partial implementation until Safari 17. iOS Safari mirrors desktop Safari.

  — [BCD api/SpeechRecognition.json](https://github.com/mdn/browser-compat-data/blob/main/api/SpeechRecognition.json)
- Firefox 160 release notes (released 2026-11-10): "On-device speech recognition using the Web Speech API is now available on desktop, enabling on-device real-time speech-to-text conversion in 40 languages. Recognition is not supported on Android, and neither is remote (cloud) recognition." (Firefox bug 2080908) — [MDN Firefox 160 for developers](https://developer.mozilla.org/en-US/Firefox/Releases/160)
- Mozilla's intent-to-ship describes the implementation as "strictly on device". — [Mozilla dev-platform: Intent to prototype and ship Web Speech SpeechRecognition (on device)](https://groups.google.com/a/mozilla.org/g/dev-platform/c/6f4l8P9hO6o)
- Chrome's on-device Web Speech went through blink-dev "Intent to Ship: On-device Web Speech API". A May 2026 follow-up "Intent to Ship: Web Speech API: On-Device Recognition Quality" adds a quality hint, because today all on-device models are treated as equivalent. Its W3C TAG review (#1189) opened 2026-02-02. — [blink-dev Intent to Ship: On-device Web Speech API](https://groups.google.com/a/chromium.org/g/blink-dev/c/VNOok2dbmHM), [blink-dev Intent to Ship: On-Device Recognition Quality](https://groups.google.com/a/chromium.org/g/blink-dev/c/P8P-x7AnC6I), [W3C TAG review #1189](https://tag-github-bot.w3.org/gh/w3ctag/design-reviews/1189)
- In a Chrome AI developer-preview thread (2025), a Chrome developer said each on-device language pack is about 60 MB on Windows, Mac and Linux. Packs are visible as "SODA" in `chrome://components`. The thread also reports that on-device Web Speech was disabled on ChromeOS because the implementation was incomplete. These are developer-forum statements, not official documentation. — [chrome-ai-dev-preview-discuss thread](https://groups.google.com/a/chromium.org/g/chrome-ai-dev-preview-discuss/c/Rlyc2uAsFCY)
- Microsoft Edge documents the same `processLocally` on-device API. Its listed on-device languages, as of Edge 150, are English, German, Italian, Portuguese, Spanish and Korean. **Japanese is not listed.** — [Microsoft Learn: Speech recognition API in Edge](https://learn.microsoft.com/en-us/microsoft-edge/web-platform/speech-recognition-api)

### Inferences
- The plan should say: "Chrome/Edge use a cloud engine by default but can be forced on-device with `processLocally = true` (Chrome 139+) if the language pack is available. Firefox desktop 160+ is on-device only. Safari offers only `webkitSpeechRecognition` with no on-device control. Firefox Android has none."
- To detect ja-JP at runtime, call `await SpeechRecognition.available({ langs: ['ja-JP'], processLocally: true })`. Treat `"unavailable"` as no local pack and fall back to the cloud path or skip speaking exercises. For privacy-first behaviour, never silently fall back to cloud recognition. Ask the user first, because the server path sends audio off-device.
- Because the API surface differs between browsers (for example, events that never fire in Firefox), build speaking features as progressive enhancement with a non-ASR fallback such as self-grading or recording-and-compare.

### Gaps
- I found no official list of Chrome on-device languages, and no source that confirms or denies **ja-JP on-device in Chrome**. The Edge list excludes Japanese. Firefox's 40-language list was not shown in the release notes. Only a runtime `available()` check will tell for sure.
- I did not verify which backend Safari uses for `webkitSpeechRecognition` (Apple's servers or on-device), or how reliably it works in iOS home-screen web apps. "Inconsistent on iOS" could not be confirmed or refuted from a primary source.
- I did not confirm whether `processLocally` works on Chrome for Android (BCD shows "mirror" only).

## Q2. Safari/WebKit storage: "Safari may delete script-writable storage after 7 days without user interaction; home-screen web apps are exempt." Does `navigator.storage.persist()` change this?

### Takeaway
**Correct.** WebKit's tracking-prevention page still states the 7-day cap. It covers IndexedDB, localStorage, sessionStorage, Media keys, service worker registrations and caches, and JS-set cookies. It also still states that the first-party domain of home-screen web apps is exempt. MDN says this proactive eviction is Safari-only, applies while cross-site tracking prevention is on, and spares server-set cookies. **`persist()`'s effect on the 7-day rule is undocumented.** Safari has supported `persist()` since 15.2. WebKit grants it by heuristics, with "opened as a Home Screen Web App" given as an example. Persistent mode exempts an origin from quota and storage-pressure eviction, but no primary source says it exempts the ITP 7-day deletion.

### Cited Findings
- "ITP deletes all cookies created in JavaScript and all other script-writeable storage after 7 days of no user interaction with the website." The deleted storage covers IndexedDB, LocalStorage, Media keys, SessionStorage, and "Service Worker registrations and cache". "The first-party domain of home screen web applications is exempt from ITP's 7-day cap on all script-writeable storage." — [WebKit: Tracking Prevention in WebKit](https://webkit.org/tracking-prevention/)
- MDN: "Safari proactively evicts data when cross-site tracking prevention is turned on. If an origin has no user interaction, such as click or tap, in the last seven days of browser use, its data created from script will be deleted. Cookies set by server are exempt from this eviction." — [MDN: Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- WebKit's "Updates to Storage Policy" (2023-08-10, Safari 17 / iOS 17 / macOS Sonoma):
  - Origins default to best-effort mode.
  - Origins "can request persistent mode", granted by heuristics, with "whether the website is opened as a Home Screen Web App" as an example.
  - An origin in persistent mode (or with an active page) may be excluded from eviction.
  - Eviction can be triggered by exceeding quota, by storage pressure, or by a site not being used for some time (tied to ITP).

  — [WebKit blog: Updates to Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/)
- `StorageManager.persist()` support: Chrome 55, Firefox 57, Safari 15.2 (iOS mirrors). — [BCD api/StorageManager.json](https://github.com/mdn/browser-compat-data/blob/main/api/StorageManager.json)
- MDN: Safari and most Chromium browsers "automatically approve or deny the request based on the user's history of interaction with the site and do not show any prompts". Firefox shows a permission prompt. Storage-pressure LRU eviction "skips over origins that have been granted data persistence". — [MDN: Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- Historical context: WebKit bug 237350 (2022) reported home-screen web-app cookies lost after 7 days. A WebKit engineer explained that script-written cookies have their *expiry capped* at 7 days, which is a different mechanism from ITP data removal. — [WebKit Bugzilla 237350](https://bugs.webkit.org/show_bug.cgi?id=237350)

### Inferences
- The claim is correct. Add: (a) the cap also wipes service worker registrations and Cache Storage, so in a Safari tab the "offline" PWA shell can vanish too; (b) `document.cookie` cookies are capped at 7-day expiry regardless; (c) `persist()` is worth calling (and is more likely granted in a home-screen app), but it should not be described as defeating ITP in a Safari tab.
- Keep an export/backup path (JSON file download, or an optional sync) for SRS history. Encourage iOS users to "Add to Home Screen" for durability.

### Gaps
- No WebKit primary source states whether a persisted origin is exempt from the ITP 7-day deletion when used in a normal Safari tab.
- The tracking-prevention page shows no last-updated date. I found no 2025–2026 WebKit announcement changing the 7-day policy, which suggests it is unchanged, but I did not prove that.

## Q3. "localStorage is about 5 MB and synchronous"; IndexedDB quotas per browser

### Takeaway
**Correct.** MDN gives 5 MiB of localStorage plus 5 MiB of sessionStorage per origin (10 MiB total Web Storage). Exceeding it throws `QuotaExceededError`. The Web Storage API is synchronous. IndexedDB, Cache API and OPFS share a much larger origin quota whose size depends on the browser and the disk.

### Cited Findings
- "Browsers can store up to 5 MiB of local storage, and 5 MiB of session storage per origin." "Web Storage... is limited to 10 MiB of data maximum on all browsers." On overflow, browsers throw `QuotaExceededError`. — [MDN: Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
- Quotas for IndexedDB, Cache API and File System API: — [MDN: Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
  - **Firefox:**
    - Best-effort: the smaller of 10% of disk or 10 GiB. The 10 GiB is a "group limit" per site (eTLD+1).
    - Persistent: up to 50% of disk, capped at 8 TiB.
  - **Chrome / Chromium / Edge:** up to 60% of total disk per origin, in both modes. The browser total is capped at 80% of disk.
  - **Safari 17+ / iOS 17+:**
    - Browser apps: about 60% of disk per origin, with 80% of disk for all origins combined.
    - Apps embedding WKWebView: about 15% per origin and 20% overall.
    - Home Screen / Dock web apps get the browser-app quota.
    - Cross-origin frames get about 1/10 of the parent's quota.
    - Earlier Safari versions started at 1 GiB and then prompted the user.
- The Safari 17 figures were announced 2023-08-10. — [WebKit blog: Updates to Storage Policy](https://webkit.org/blog/14403/updates-to-storage-policy/)
- On iOS 17.4+ in the EU, alternative browser engines may apply their own storage policies. — [MDN: Storage quotas and eviction criteria](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

### Inferences
- Use localStorage only for small settings. Keep SRS cards, review logs and audio caches in IndexedDB (or OPFS). Call `navigator.storage.estimate()` to show usage.

### Gaps
- I did not fetch the Web Storage section of the HTML spec to cite "synchronous" directly. It is well established (the `Storage` interface methods return values synchronously), but this note has no direct citation for it.

## Q4. Autoplay: "mobile browsers block audio without a user gesture; AudioContext must be resumed after a gesture"

### Takeaway
**Correct** (and true on desktop too, with exceptions). Chrome allows autoplay with sound only after user interaction with the domain, or when the desktop Media Engagement Index (MEI) threshold has been crossed. An installed PWA on desktop, or a site added to the home screen on mobile, also qualifies. An `AudioContext` created before a gesture starts `"suspended"` and must be `resume()`d, or have a node `start()`ed, after a gesture. iOS Safari has required a user gesture for media with sound since iOS 10 (2016). Muted video may autoplay.

### Cited Findings
- Chrome autoplay policy (changed April 2018; Web Audio policy since Chrome 71): autoplay with sound is allowed if:
  - "The user has interacted with the domain (click, tap, etc.)";
  - on desktop, the MEI threshold has been crossed;
  - the user "installed the PWA on desktop", or on mobile added the site to the home screen.

  An `AudioContext` created before a gesture is "suspended". Call `resume()` after a gesture. — [Chrome for Developers: Autoplay policy in Chrome](https://developer.chrome.com/blog/autoplay)
- WebKit (2016-07-25, iOS 10): `<video>` with sound needs a user gesture. "`<video muted>` elements will also be allowed to autoplay without a user gesture." — [WebKit blog: New video policies for iOS](https://webkit.org/blog/6784/new-video-policies-for-ios/)

### Inferences
- Create or unlock a single shared `AudioContext` (or warm up `HTMLAudioElement` / `speechSynthesis`) inside the first tap handler, such as a "Start lesson" button. Check `ctx.state === 'suspended'` before each playback.

### Gaps
- I did not fetch the current MDN autoplay guide or Firefox's policy page. Firefox and current Safari specifics, including `navigator.getAutoplayPolicy()` support, are not verified here.

## Q5. ts-fsrs and FSRS definitions

### Takeaway
**Mostly correct, but the version facts have changed.**
- ts-fsrs is the official TypeScript package of the `open-spaced-repetition` GitHub organization (MIT).
- Latest stable on npm is **6.0.1** (2026-11-22). 6.0.0 shipped 2026-10-28.
- v6 introduced `DefaultScheduler()`, which **defaults to FSRS-7**. Older models (FSRS-3/4/4.5/5/6) are still supported. v6 requires **Node.js ≥ 24** for tooling.
- Definitions: stability S is the interval at which R falls from 100% to 90%, which is correct. D ∈ [1, 10], also kept in FSRS-7 bounds, which is correct. Default desired retention is 0.9 in both the v6 `DefaultScheduler` and the legacy API, which is correct.
- FSRS-6 has 21 parameters. FSRS-7 has 34.

### Cited Findings
- npm registry for `ts-fsrs`: `dist-tags.latest = 6.0.1` (published 2026-11-22T12:44Z), `6.0.0` (2026-10-28), beta `6.0.0-beta.15`. License MIT. Repository `github.com/open-spaced-repetition/ts-fsrs`, directory `packages/fsrs`. — [npm: ts-fsrs](https://www.npmjs.com/package/ts-fsrs) (data from `registry.npmjs.org/ts-fsrs`)
- GitHub repo `open-spaced-repetition/ts-fsrs`: license MIT, actively pushed (2026-12-10). — [GitHub: open-spaced-repetition/ts-fsrs](https://github.com/open-spaced-repetition/ts-fsrs)
- README: the monorepo has `ts-fsrs` (scheduler; supports FSRS 3, 4, 4.5, 5, 6, 7) and `@open-spaced-repetition/binding` (optimizer, FSRS 6 and 7). "`ts-fsrs` v6 and `@open-spaced-repetition/binding` require Node.js `>=24.0.0`." "Use `DefaultScheduler()` ... It defaults to FSRS-7; the library version and the FSRS model version are independent." — [ts-fsrs README](https://github.com/open-spaced-repetition/ts-fsrs/blob/main/README.md)
- Source code:
  - `desiredRetention = 0.9` default in `scheduler/default-scheduler.ts`.
  - `default_request_retention = 0.9` and `default_maximum_interval = 36500` in `legacy/constant.ts`.
  - FSRS-7 model bounds `dMin: 1, dMax: 10`, `sMax: 36500` in `models/fsrs-7/constants.ts`.
  - The legacy API accepts 17/19/21 parameters for FSRS v4/5/6.

  — [default-scheduler.ts](https://github.com/open-spaced-repetition/ts-fsrs/blob/main/packages/fsrs/src/scheduler/default-scheduler.ts), [legacy/constant.ts](https://github.com/open-spaced-repetition/ts-fsrs/blob/main/packages/fsrs/src/legacy/constant.ts), [models/fsrs-7/constants.ts](https://github.com/open-spaced-repetition/ts-fsrs/blob/main/packages/fsrs/src/models/fsrs-7/constants.ts)
- Algorithm wiki: "Stability (interval when R=90%)", i.e. "the amount of time needed for R to drop from 100% to 90%". D ∈ [1, 10]. FSRS-6 uses 21 parameters. FSRS-7 (latest) uses 34. FSRS-6 forgetting curve: R(t,S) = (1 + factor·t/S)^(−w₂₀), with factor = 0.9^(−1/w₂₀) − 1, so R = 0.9 at t = S. — [awesome-fsrs wiki: The Algorithm](https://github.com/open-spaced-repetition/awesome-fsrs/wiki/The-Algorithm) (the old fsrs4anki wiki page now redirects there)

### Inferences
- The plan should pin `ts-fsrs@^6` and say "FSRS-7 by default (or explicitly FSRS-6 for Anki-parity)". If the plan referenced the v5 `fsrs()` / `createEmptyCard()` API, note that `createEmptyCard` is marked `@deprecated` in favor of `scheduler.newCard()`. The Node ≥ 24 requirement affects the Vite build environment and the GitHub Actions runner image.
- If the plan stores FSRS state, store the model version alongside it, because FSRS-6 and FSRS-7 parameters and state are not interchangeable.

### Gaps
- No official changelog or blog post describing FSRS-7 benchmark gains was fetched. I did not verify the browser bundle size of `ts-fsrs@6`.

## Q6. In-browser Whisper / ASR for Japanese

### Takeaway
**Feasible but heavy, and accuracy is poor at small sizes.**
- Transformers.js (`@huggingface/transformers`, latest 4.3.2, 2026-10-27) runs Whisper ONNX models on WebGPU or WASM.
- Quantized Whisper download sizes (encoder + merged decoder, onnx-community builds) are roughly 40 MB for tiny, 77 MB for base and about 250 MB for small (int8). large-v3-turbo is about 560 MB (q4f16).
- Japanese accuracy of tiny is very weak (CER 47.2 on FLEURS-ja, per the Moonshine-ja card).
- Moonshine tiny-ja (27M params) has ONNX builds of about 30–60 MB and far better reported Japanese CER (17.9 on FLEURS). Its license is "other" (Moonshine community license), which must be checked.
- Kotoba-Whisper v2.0 (Apache-2.0) is a distilled Japanese model, but I found no official Transformers.js ONNX build.

### Cited Findings
- npm `@huggingface/transformers`: latest 4.3.2 (published 2026-10-27). A `next` tag points to 4.4.0-next.1. — [npm: @huggingface/transformers](https://www.npmjs.com/package/@huggingface/transformers) (registry data)
- ONNX file sizes from the Hugging Face model API (`/tree/main/onnx`), `onnx-community/whisper-*`:
  - **tiny:** encoder int8/quantized 10.1 MB, q4 9.0 MB, fp16 16.5 MB. Merged decoder int8 30.7 MB, fp16 59.6 MB. So about 41 MB int8 total.
  - **base:** encoder int8 23.2 MB, fp16 41.3 MB. Merged decoder int8 53.7 MB, fp16 104.7 MB. So about 77 MB int8.
  - **small:** encoder int8 92.3 MB, q4 66.2 MB, fp16 176.6 MB. Merged decoder int8 156.8 MB, q4 233.1 MB, fp16 308.6 MB. So about 249 MB int8.
  - **large-v3-turbo:** encoder q4f16 370.0 MB, int8 644.8 MB, fp16 1274.3 MB. Merged decoder q4f16 193.5 MB. So about 560 MB q4f16.

  — [HF: onnx-community/whisper-tiny](https://huggingface.co/onnx-community/whisper-tiny), [whisper-base](https://huggingface.co/onnx-community/whisper-base), [whisper-small](https://huggingface.co/onnx-community/whisper-small), [whisper-large-v3-turbo](https://huggingface.co/onnx-community/whisper-large-v3-turbo)
- `onnx-community/moonshine-tiny-ja-ONNX`: encoder q4f16 7.0 MB, quantized 8.0 MB, fp16 15.5 MB. Decoder q4f16 24.8 MB, quantized 20.0 MB, fp16 39.1 MB. — [HF: onnx-community/moonshine-tiny-ja-ONNX](https://huggingface.co/onnx-community/moonshine-tiny-ja-ONNX)
- Moonshine tiny-ja model card (paper arXiv:2509.02523, "Flavors of Moonshine"):

  | Model | Params | FLEURS CER | Common Voice 17 CER |
  |---|---|---|---|
  | Whisper tiny | 39M | 47.2 | 96.11 |
  | Whisper medium | 769M | 11.5 | 29.09 |
  | Moonshine tiny-ja | 27M | 17.87 | 18.3 |

  License field: "other". — [HF: moonshine-ai/moonshine-tiny-ja](https://huggingface.co/moonshine-ai/moonshine-tiny-ja)
- Kotoba-Whisper is "a collection of distilled Whisper models for Japanese ASR". v2.0 exists, licensed Apache-2.0, and is distributed as safetensors for Python Transformers (4.39+). — [HF: kotoba-tech/kotoba-whisper-v1.0](https://huggingface.co/kotoba-tech/kotoba-whisper-v1.0), [HF API: kotoba-tech/kotoba-whisper-v2.0](https://huggingface.co/kotoba-tech/kotoba-whisper-v2.0)
- Community Japanese Whisper ONNX conversions exist (for example `willopcbeta/whisper-small-jp-ONNX` and `whisper-ja-760M-ONNX`). One recommends q4f16 for the encoder and q4 for the merged decoder, to avoid nonsensical decoder output. — [HF: willopcbeta/whisper-small-jp-ONNX](https://huggingface.co/willopcbeta/whisper-small-jp-ONNX), [HF: willopcbeta/whisper-ja-760M-ONNX](https://huggingface.co/willopcbeta/whisper-ja-760M-ONNX)

### Inferences
- For a pronunciation or shadowing feature, Whisper tiny or base in Japanese is too inaccurate to grade learners. Small (~250 MB) is the realistic minimum for Whisper, and turbo (~560 MB) is better but too heavy for a casual mobile PWA. Moonshine tiny-ja is the most attractive download-to-accuracy option, if its license allows the intended use.
- ASR transcripts measure intelligibility, not pitch accent or mora timing. Score with care (for example, compare kana after normalization) and make the feature optional, behind an explicit "download model (xx MB)" step that caches in Cache Storage or OPFS. Note that the Safari 7-day ITP rule can wipe that cache in a non-home-screen tab.
- On GitHub Pages, models should be fetched from the Hugging Face CDN rather than committed, because of the 1 GB site limit (see Q8).

### Gaps
- I did not verify current WebGPU availability per browser (Safari 26+ and Firefox status) or measure real-time factors on mobile.
- I found no official Transformers.js ONNX build of Kotoba-Whisper v2.x (the `onnx-community/kotoba-whisper-v2.0-ONNX` lookup returned an auth error, i.e. likely nonexistent).
- I did not fetch the exact text of the Moonshine community license.

## Q7. HTML ruby: is `<rb>` obsolete? Recommended markup; can CSS stop `<rt>` from being copied?

### Takeaway
**Correct.** WHATWG HTML lists `rb` and `rtc` as entirely obsolete, non-conforming elements: "Providing the ruby base directly inside the `ruby` element or using nested `ruby` elements is sufficient." The recommended markup is `<ruby>漢<rp>（</rp><rt>かん</rt><rp>）</rp>字<rp>（</rp><rt>じ</rt><rp>）</rp></ruby>`. `user-select: none` is widely supported, but in Safari and iOS it still needs the `-webkit-` prefix. Whether it reliably keeps `<rt>` text out of copied text in every browser is not confirmed by a primary source.

### Cited Findings
- WHATWG HTML §16.2 Non-conforming features lists `rb` and `rtc` as obsolete elements. Alternative: "Providing the ruby base directly inside the `ruby` element or using nested `ruby` elements is sufficient." — [HTML Standard: Obsolete features](https://html.spec.whatwg.org/multipage/obsolete.html)
- The `ruby` content model allows `rt` elements, optionally wrapped by `rp`. `rp` provides fallback parentheses shown only by user agents without ruby support. Spec example: `<ruby>漢<rp>（</rp><rt>かん</rt><rp>）</rp>字<rp>（</rp><rt>じ</rt><rp>）</rp></ruby>`. — [HTML Standard: the ruby element](https://html.spec.whatwg.org/multipage/text-level-semantics.html#the-ruby-element)
- BCD marks `<rb>` deprecated. Chrome and Safari parse `rb` but do not render it as expected (partial implementation). Firefox has supported it since 38. — [BCD html/elements/rb.json](https://github.com/mdn/browser-compat-data/blob/main/html/elements/rb.json)
- `user-select` support: Chrome unprefixed since 54. Firefox unprefixed since 69. Safari unprefixed listed at 27.3 (newer than the current 27.2, so effectively not yet shipped), `-webkit-user-select` since Safari 3. iOS Safari is listed with `-webkit-` prefix only. — [BCD css/properties/user-select.json](https://github.com/mdn/browser-compat-data/blob/main/css/properties/user-select.json)

### Inferences
- Use `rt { -webkit-user-select: none; user-select: none; }`, but treat it as best-effort. If clean copy matters, a more robust approach is to render the reading via CSS generated content (for example `rt::before { content: attr(data-rt) }`), since generated content is not part of the DOM selection. It could also be a "hide furigana" toggle. This needs testing per browser.

### Gaps
- I found no primary source specifying clipboard serialization of `user-select: none` descendants inside a selection (Chrome, Firefox and Safari behaviour differs historically). This needs a hands-on test.

## Q8. GitHub Pages: hash routing on subpaths; service worker scope on /repo/; limits

### Takeaway
**Correct.**
- **Hash routing:** works on any subpath because the fragment is never sent to the server.
- **Service worker scope:** defaults to the directory of the SW script, so `/repo/sw.js` gets scope `/repo/`. It cannot be broadened above that without the `Service-Worker-Allowed` header, which GitHub Pages cannot set.
- **Limits:** published site ≤ 1 GB, recommended source repo ≤ 1 GB, soft bandwidth limit 100 GB/month, soft 10 builds/hour (not applied to custom Actions workflows), 10-minute deploy timeout, HTTP 429 rate limiting.

### Cited Findings
- "GitHub Pages source repositories have a recommended limit of 1 GB." "Published GitHub Pages sites may be no larger than 1 GB." "GitHub Pages deployments will timeout if they take longer than 10 minutes." "GitHub Pages sites have a *soft* bandwidth limit of 100 GB per month." Soft limit of 10 builds per hour, which "does not apply if you build and publish your site with a custom GitHub Actions workflow." Rate limiting returns HTTP 429. If a site exceeds its quotas, GitHub may stop serving it or suggest a CDN or other hosting. — [GitHub Docs: GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits)
- "The default `scope` for a service worker registration is the directory where the service worker script is located." "A service worker can't have a scope broader than its own location, unless the server specifies a broader maximum scope in a `Service-Worker-Allowed` header." — [MDN: ServiceWorkerContainer.register()](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register)

### Inferences
- In Vite set `base: '/<repo>/'`. Keep the manifest `start_url` and `scope` as `/<repo>/` (or relative `./`). Serve the service worker from the built root (`/<repo>/sw.js`). A `HashRouter` (or a `404.html` fallback for history routing) avoids GitHub Pages' lack of SPA rewrites.

### Gaps
- I did not cite a spec line for "fragment not sent to server" (standard URL/HTTP behaviour). GitHub Docs is silent on SPA routing and service workers, and on whether custom response headers can be set (no such feature is documented).

## Q9. WCAG 2.2 is the current W3C Recommendation; is WCAG 3 out?

### Takeaway
**Correct.** WCAG 2.2 is the current W3C Recommendation. The version on /TR is dated **12 December 2024**, a republication with errata. WCAG 2.2 was first published as a Recommendation on 5 October 2023, but this note did not verify that date (see Gaps). **WCAG 3.0 is not out.** It is still a Working Draft (latest 10 September 2026, after a 3 March 2026 draft). W3C says it is a few years from completion and that WCAG 2 will not be deprecated for several years after WCAG 3 is finalized.

### Cited Findings
- WCAG 2.2 status: W3C Recommendation. "This version" is REC-WCAG22-20241212 (12 December 2024). Errata exist. WCAG 3 is described as a separate multi-year effort. — [W3C: WCAG 2.2](https://www.w3.org/TR/WCAG22/)
- WCAG 3.0 Working Drafts: 2026-03-03 and a September 2026 update with Core Requirements, Supplemental Requirements, Assertions and Recommended practices. "WCAG 3 will not supersede WCAG 2 and WCAG 2 will not be deprecated for several years after WCAG 3 is finalized." It is not expected to be a completed standard for "a few more years". — [W3C WAI: WCAG 3 Introduction](https://www.w3.org/WAI/WCAG3), [W3C WAI news: WCAG 3 Working Draft March 2026](https://www.w3.org/WAI/news/2026-03-03/wcag3), [W3C: WCAG 3.0 publication history](https://www.w3.org/standards/history/wcag-3.0), [WCAG 3.0 Explainer (Draft Note, 2026-09-10)](https://www.w3.org/TR/2026/DNOTE-wcag-3.0-explainer-20260910/)
- A secondary source (AbilityNet) reported a Candidate Recommendation target of Q4 2027. This is not confirmed by W3C here. — [AbilityNet: WCAG 3.0 overview 2026](https://abilitynet.org.uk/resources/digital-accessibility/what-expect-wcag-30-web-content-accessibility-guidelines)

### Inferences
- The plan should target WCAG 2.2 AA (this also satisfies 2.1 and 2.0) and mention WCAG 3 only as a future draft.

### Gaps
- I did not fetch the WCAG 2.2 history page to confirm the original 2023-10-05 Recommendation date. I also did not check ISO/IEC adoption of WCAG 2.2.
