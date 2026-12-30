# Two recorded demos, by Ajay Surya Senthilrajan

**These two recordings are from November 2026. The first one shows ARCI 0.8.0, an early version.** ARCI has changed a lot since then. For what it does today, see [arcievals.com](https://arcievals.com/) or [my notes on it](EVIDENCE.md#arci-on-small-local-agents).

[Email](mailto:ajaysuryasenthilrajan@gmail.com) &emsp; [LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/) &emsp; [One-page&nbsp;PDF](Ajay_Surya_Engineering_Evidence.pdf) &emsp; [My profile](../README.md)

Both demos use small, made-up examples and no live model. Each one fixes a rule first, runs the test, keeps the evidence and then computes the answer again from it. I recorded them on **2 November 2026**. Each video is silent and takes **70 seconds**.

## ARCI 0.8.0: from a regression to a replayable failure

**What you will see:** two versions of an agent look the same in one clean run. When a tool times out, the new one fails much more often, and ARCI stops it. Then ARCI shows where a good and a bad run part ways, and replays the failure from the recording.

[![ARCI 0.8.0 fixture recording, animated preview](arci-preview.gif)](arci-demo.mp4)

**[Open the ARCI video](arci-demo.mp4)** &emsp; [Project and runnable demo](https://github.com/ajaysurya1221/agent-reliability-ci#try-it-in-one-minute)

In this made-up example, the old version passed 192 of 200 runs and the new one 132 of 200, and ARCI says **BLOCK**, which means stop. A second test with its own fixed plan has 192 of 200 on both sides, and ARCI says **PASS**, which means ship. ARCI also removes the built-in faults that the failure doesn’t need, before it replays it. **REPRODUCED means that the failure came up again in the same way. It does not mean that the agent succeeded.** The demo command itself ends with exit code 0 if everything came out as expected.

![ARCI simplified fixture architecture](arci-architecture.png)

[Download the interactive ARCI diagram](https://raw.githubusercontent.com/ajaysurya1221/ajaysurya1221/main/showcase/arci-architecture.html) and open the saved HTML file in your browser. GitHub’s file view displays its source.

The simplified path has five steps: a frozen experiment and schedule, separate runs with controlled tools, a check of each result with a store for the recorded runs, the statistical decision, and the offline replay. The store is sealed: a check shows if a recording was changed later. That does not prove who made the recording, and it is not a sandbox of the operating system.

## Actseal 1.0.1: explicit action decisions and retained evidence

**What you will see:** Actseal tests one rule for when a model may act, on two made-up sets of answers. It says stop to the set with 32 wrong answers among 128, and pass to the one with none. Then you see what it decides when the model service fails.

[![Actseal fixture recording, animated preview](actseal-preview.gif)](actseal-demo.mp4)

**[Open the Actseal video](actseal-demo.mp4)** &emsp; [Project and runnable demo](https://github.com/ajaysurya1221/actseal)

The two authored cases use the same policy and limits with different synthetic datasets and locks. One contains 32 wrong accepted answers out of 128 and replays as **BLOCK**; the other contains zero and replays as **PASS**. This is not a trained or repaired model. The recording also shows provider-fault decisions and an existing-output-directory rejection, with existing file bytes preserved.

![Actseal simplified fixture architecture](actseal-architecture.png)

[Download the interactive Actseal diagram](https://raw.githubusercontent.com/ajaysurya1221/ajaysurya1221/main/showcase/actseal-architecture.html) and open the saved HTML file in your browser. GitHub’s file view displays its source.

The simplified path has five steps: a frozen categorical policy, a local fixture model with labelled cases, checks of risk, coverage and faults, a verdict with its evidence bundle, and the offline replay. It does not establish label truth, universal calibration or deployment safety.

## Recording provenance and limits

These videos are **drawn from recorded terminal output. They are not films of a screen.** The output of the programs was recorded while they ran. Waits are compressed, reading holds and editorial titles are added, selected lines are omitted, and long paths are displayed as `$RUNTIME`, `$DEMO` and `$CAPTURE`. Editorial explanations are separate from CLI output. No program output was made up.

The inline GIF previews retain the full 70-second edited runtime at 4 frames per second and 1280-pixel width. The original MP4 files retain 20 frames per second and 1920-pixel width. GitHub’s MP4 file view may offer a raw-file link instead of an inline player; the animated previews and readable evidence page avoid depending on that preview service.

| Recording | Runtime | Source commit |
|---|---|---|
| ARCI | 0.8.0 | [`68cc861c222c180d1e2b2f103e141fc9047c4e9f`](https://github.com/ajaysurya1221/agent-reliability-ci/tree/68cc861c222c180d1e2b2f103e141fc9047c4e9f) |
| Actseal | 1.0.1 | [`12945e92f28d27a1984af7ee5bad1ae618f8c748`](https://github.com/ajaysurya1221/actseal/tree/12945e92f28d27a1984af7ee5bad1ae618f8c748) |

The local runtimes used wheels built from those source commits, rather than a fresh public-PyPI download. The installed-wheel SHA-256 values are `3bd3e7edebf578deaf9b00f06d964ae3165ab6015b18dc7fb0463845b294004a` (ARCI) and `37040fca09911b7c21f570be91addad54f67ee306b7d5814853a6e140d50fa46` (Actseal). The later Actseal Setuptools maintenance change is outside the recorded runtime.

The [capture manifest](MANIFEST.json) records the 2 November 2026 asset hashes. The current [one-page PDF](Ajay_Surya_Engineering_Evidence.pdf) and [evidence sheet](EVIDENCE.md) are newer than that capture, so their hashes differ. Full video decoding, recorded exit statuses and displayed-source-line checks passed locally. These finite fixtures do not establish production safety, customer adoption or a production benchmark. No live model calls were used in the recordings. Employer code and private evidence are excluded.

## More of my work

[Check my OpenHands comparison](EVIDENCE.md#where-did-37-more-resolved-issues-come-from). June resolved 37 more issues overall. The two runs resolved the same number on the 452 issues with submissions in both.

The [engineering notes](EVIDENCE.md) cover my work with LangGraph, OCR, ARCI and Mistral 7B. You can also inspect the [Qwen agent](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/examples/ollama_mcp_agent/agent.py), [compare the two prompts](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/examples/ollama_mcp_agent/prompts.py) and [read the results of the timeout experiment](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/docs/results/README.md).
