<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
  <img src="assets/hero-light.svg" alt="Ajay Surya Senthilrajan, applied AI engineer in Bengaluru. I build tests that tell you whether a change made an AI agent worse. Beside the name, a real ARCI run from a six-task plugin evaluation: the evidence that the new version is worse first crosses its bar of 40 at round 11, and ARCI answers BLOCK, exit 1." width="100%">
</picture>

I build **AI agents and LLM applications**. At Redica Systems, I worked on a LangGraph assistant that answered regulatory questions across documents, a knowledge graph and SQL databases. At Vakilsearch, I fine-tuned Mistral 7B for legal search and Q&A.

**Open to senior individual contributor roles in agentic AI, LLM engineering and applied ML in Bengaluru.** Available immediately.

**[LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/) · [Email](mailto:ajaysuryasenthilrajan@gmail.com) · [Agentic AI & LLMs (one-page PDF, 14 Dec 2026)](showcase/Ajay_Surya_Engineering_Evidence.pdf)**

**Explore the code.** I built a [Qwen agent that calls MCP tools](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/examples/ollama_mcp_agent/agent.py) and [ARCI](https://github.com/ajaysurya1221/agent-reliability-ci) to test how agents behave when a prompt, model or tool changes. [See what happened when I changed one sentence about retries](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/docs/results/README.md).

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/proof-dark.svg">
  <img src="assets/proof-light.svg" alt="ARCI 3.8.1 on PyPI with build attestations. Over 8,000 automated tests. 25 studies and runs, each registered first. At the default setting, a wrong PASS and a wrong BLOCK each have a probability of at most 1 in 40 per registered campaign, proved under stated conditions. 0 of 400 wrong calls on an unchanged agent, on live hosted models, by the opt-in interval rule." width="100%">
</picture>

## Tested on live hosted models

The 11 December study ran fresh tests of four hosted models from two providers, on 96 agent tasks and 500 tool-calling tasks, with the plan registered before the data was read. On an unchanged agent, ARCI's interval rule made 0 wrong calls in 400 five-round campaigns at each size. At 500 tasks it blocked a planted 5-point loss in 392 of 400. At 96 tasks it blocked that loss only about 1 time in 5, so small test sets stay its weak spot. These counts use two of the four models, and the campaigns reuse the same 32 rounds, so a clean count shows less than it seems. The [result page](https://github.com/ajaysurya1221/agent-reliability-ci/blob/9b4f9a0/plan/exec/v2/study/RESULT-gate-2.md) has every count and limit.

## Checked on a public benchmark

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/bench-dark.svg">
  <img src="assets/bench-light.svg" alt="ARCI 3.0.0 on 12 selected banking tasks of the public AgentDojo benchmark, three comparisons with a fresh model server for every task run. Identical copy: PASS at round 9. Planted break: BLOCK at round 2. Real commit: PASS at round 6. Each panel shows the evidence for PASS and for BLOCK round by round against a bar of 40." width="100%">
</picture>

ARCI 3.0.0 compared runs of a local model, Gemma 4 12B, on 12 selected banking tasks from [AgentDojo](https://github.com/ethz-spylab/agentdojo), a public benchmark for AI agents. After a pilot, the rule was registered before the three scored campaigns. An identical copy passed at round 9 and a planted break was blocked at round 2. With a fresh model server for every task run, AgentDojo commit `462c88d` passed against its parent at round 6: under the study's assumptions, that supports a mean pass-rate loss below 10 percentage points on these tasks. An earlier comparison on a shared server was inconclusive after 30 rounds. The [study page](https://github.com/ajaysurya1221/agent-reliability-ci/blob/87db53f/plan/exec/v2/study/RESULT-adojo-2.md) has the limits.

## A prompt-injection benchmark, counted

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/inject-dark.svg">
  <img src="assets/inject-light.svg" alt="Attack runs in which AgentDojo's grader credited the attacker's goal, out of 216: 158 with no defence, 155 with the built-in defence. Four rules fixed before the runs: mean resistance loss under 10 points, PASS at round 2; mean clean-task loss under 10 points, PASS at round 1; a cut of more than 10 points, INCONCLUSIVE; under the 10% limit, BLOCK at round 1. 108 AgentDojo injection cases, two rounds, Gemma 4 12B run locally, 3 Dec 2026." width="100%">
</picture>

On one local Gemma 4 12B agent in AgentDojo's simulated bank, one attack template earned attacker credit in 158 of 216 runs without the built-in defence and 155 of 216 with it. On the registered cases the defence passed the 10-point "not worse" rule for mean resistance and for mean clean-task completion. A reduction greater than 10 percentage points remained inconclusive, and the defended agent stayed above a 10% limit. AgentDojo graded the runs. Of 74 undefended runs that ended at the reply-length cap, 40 were not credited to the attacker, which blurs the comparison. The study used a pre-release build of `check-attacks`, the command ARCI 3.6.0 releases. The [study page](https://github.com/ajaysurya1221/agent-reliability-ci/blob/1b569bc/plan/exec/v2/study/RESULT-inject-1.md) has every count and limit.

## Selected work

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/ajaysurya1221/agent-reliability-ci">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/work-arci-dark.svg">
          <img src="assets/work-arci-light.svg" alt="ARCI: did a change make the agent worse? Old and new results paired round by round, leading to PASS, BLOCK or INCONCLUSIVE. Illustration of eight paired results. Version 3.8.1, Python, on PyPI." width="100%">
        </picture>
      </a>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/ajaysurya1221/actseal">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/work-actseal-dark.svg">
          <img src="assets/work-actseal-light.svg" alt="Actseal: how much risk does a fixed action policy accept? Illustration of risk rising with coverage under a bound and a risk limit. Version 1.0.1, Python." width="100%">
        </picture>
      </a>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/ajaysurya1221/dorian">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/work-dorian-dark.svg">
          <img src="assets/work-dorian-light.svg" alt="Dorian: does this claim about the code still hold? Illustration: a claim passes its check and earns a warrant; after the code changes, a warrant is revoked. Version 1.4.1, Python, no model calls to verify." width="100%">
        </picture>
      </a>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/ajaysurya1221/frontier-scout">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/work-scout-dark.svg">
          <img src="assets/work-scout-light.svg" alt="Frontier Scout: did the agent's pull request stay in scope? Illustration: two files in scope, one workflow file out of scope, and an approval reported as UNVERIFIED. Version 2.2.0, Python, research preview." width="100%">
        </picture>
      </a>
    </td>
  </tr>
</table>

With uv installed, try ARCI's offline example, with no account and no API key: `uvx --from agent-reliability-ci arci check-change --example`

## Experience

**Redica Systems** · Data Engineer II (MLE)<br>
Worked on a LangGraph assistant for regulatory Q&A. I contributed MCP retrieval tools for document search, Neo4j queries and text-to-SQL, and handled conversation context in Python and FastAPI. I owned OCR engineering on AWS, serving PaddleOCR-VL-1.6 with vLLM and processing documents on CPUs.

**Zolvit (formerly Vakilsearch)** · Software Engineer, ML<br>
Adapted Mistral 7B for legal search and question answering through continued pre-training and fine-tuning. I combined keyword and semantic search with cross-encoder reranking and built tools for summarisation, structured extraction and Indian address segmentation.

`LangGraph` · `MCP` · `RAG` · `LLM evaluation` · `Python` · `FastAPI` · `AWS` · `PyTorch` · `Docker` · `sequential testing`

## How I work

**01 · Fix the rule first.** ARCI's gating rule is fixed before either evaluated arm runs. Each registered study records its question and how its result will be judged before the study starts.

**02 · Publish the misses.** When a study does not come out as hoped, the result goes on the record anyway, next to its registration. Run 2, for example, ended INCONCLUSIVE after 5 rounds and is [in the index](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/STUDIES.md) like the rest.

**03 · Make every number recountable.** Results ship with the files and the code to count them again.

## Writing

- [ARCI 3.8.0: an interval for the loss, a planner, and Inspect AI](https://github.com/ajaysurya1221/agent-reliability-ci/releases/tag/v3.8.0) · release notes, 11 Dec 2026
- [Fresh reruns of four hosted models: what the result does and does not show](https://github.com/ajaysurya1221/agent-reliability-ci/blob/9b4f9a0/plan/exec/v2/study/RESULT-gate-2.md) · study result, 11 Dec 2026
- [What teams need to test a harness change](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/research/2026-11-29-harness-change-needs.md) · research, 29 Nov 2026
- [Twenty-five registered studies and runs, and two exploratory ones](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/STUDIES.md) · results, Nov to Dec 2026
- [What neighbouring evaluation tools do, with dated links](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/NEIGHBOURS.md) · notes, Nov 2026

<sub>These projects give bounded tests and evidence; they do not establish production safety or customer adoption. I use AI coding assistants as pair-programmers. Also: [Evalopt Graph](https://github.com/ajaysurya1221/evalopt-graph), an acceptance-policy engine whose feature work has ended. Older recorded demonstrations: [showcase](showcase/README.md).</sub>
