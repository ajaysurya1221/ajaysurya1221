# Ajay Surya Senthilrajan

**Agentic AI & LLM engineering** · Bengaluru · ML since 2020 · GenAI since 2023

[Email](mailto:ajaysuryasenthilrajan@gmail.com) · [LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/) · [One-page PDF](Ajay_Surya_Engineering_Evidence.pdf) · [GitHub](https://github.com/ajaysurya1221)

## Where did 37 more resolved issues come from?

I compared two OpenHands runs on the same 500 SWE-bench Verified issues, both using Claude Opus 4.7. The [April run](https://github.com/OpenHands/openhands-index-results/pull/900) used agent version 1.17.0. The [June run](https://github.com/OpenHands/openhands-index-results/pull/1164) used 1.24.0. The total resolved rose from 371 to 408.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/openhands-dark.svg">
  <img src="../assets/openhands-light.svg" alt="Two rows of 500 dots, one dot for each issue. April resolved 371 and June 408. On the 452 issues submitted in both runs, each resolved 371. The other 48 had no April submission, and June resolved 37 of them." width="100%">
</picture>

Dots are sorted by result in each row, so a column is not one issue.

**Check the count.** Download the [April JSON](https://results.eval.all-hands.dev/swebench/litellm_proxy-anthropic-claude-opus-4-7/24583721908/output.report.json) and the [June JSON](https://results.eval.all-hands.dev/swebench/litellm_proxy-anthropic-claude-opus-4-7/26818006424/output.report.json). Match issue IDs, ignoring row order.

1. Intersect the two `submitted_ids` lists. This leaves 452 issues. Count how many appear in each run’s `resolved_ids`. Both counts are 371, even though the sets of resolved issues differ: 353 were resolved in both runs, 18 only in April, 18 only in June and 63 in neither.
2. For example, `django__django-11265` was resolved only in April, while `django__django-10097` was resolved only in June. Both had submissions in both runs.
3. Take the 48 IDs in June’s `submitted_ids` that are absent from April’s. Of these, 37 appear in June’s `resolved_ids`, including `django__django-7530`.

Submission and completion are different fields. A submitted patch can be empty. We can’t infer how the agent would have performed on a missing submission. Both the date and the agent version changed, so this comparison cannot isolate a cause.

I built [ARCI Compare](https://arcievals.com/compare/) to inspect saved results locally in a browser. To test a change prospectively, I’d choose the tasks, grading rules and loss limit before collecting [fresh paired runs](https://arcievals.com/guides/ai-agent-regression-testing/).

## A regulatory assistant that uses documents, a graph and SQL

**Redica Systems · Data Engineer II (MLE)**

I helped build a LangGraph assistant for regulatory questions. A follow-up like “Which of those sites had earlier findings?” depends on the sites mentioned in the previous answer. I worked on keeping that context in Python and FastAPI and on making retrieval available through Model Context Protocol (MCP) tools.

| What the question needs | How the assistant retrieves it |
| --- | --- |
| The wording of a finding | Search regulatory documents for relevant passages |
| Connections between entities | Query the Neo4j graph with Cypher |
| Facts in structured records | Translate the question into SQL |

I also owned OCR engineering on AWS. I selected the model and sized the instances, served PaddleOCR-VL-1.6 with vLLM and processed documents on CPUs. To keep large files within memory limits, I batched pages, saved intermediate results to disk and limited concurrent work. Page checks, retries and review flags helped catch unreliable output.

## Mistral 7B for legal search and question answering

**Zolvit (formerly Vakilsearch) · Software Engineer, ML**

I adapted Mistral 7B through continued pre-training and fine-tuning. For legal search, I combined keyword matches with Sentence-Transformers embeddings to find cases even when the wording differed. A cross-encoder reranked the candidates against the query.

## An open-source agent you can inspect

**What happens when a tool times out and the prompt forbids retries?**

I built a local Qwen 3.5 4B agent with Ollama. It uses MCP tools to check an existing reservation, reserve stock if necessary and confirm the order. The agent adds each tool result to the conversation before the model chooses the next step. A step limit bounds the loop.

I used [ARCI](https://github.com/ajaysurya1221/agent-reliability-ci), my open-source agent evaluation tool, to simulate a timeout on the first reserve call. I changed one sentence in the prompt. The [scoring function](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/src/arci/demo/world.py) checks the final state of the simulated inventory system. A pass requires exactly one confirmation with the right order ID, item and quantity.

| Prompt instruction | Correctly confirmed orders | Success rate |
| --- | ---: | ---: |
| Allow up to three retries | 376 / 400 | 94% |
| Never repeat a tool call | 308 / 400 | 77% |

The observed drop was **17 percentage points** on this one task. The original verdict was **INCONCLUSIVE**. The test put the drop between 9.21 and 24.45 percentage points, which includes the 10-point threshold I set before testing.

The traces also caught a bug in the test setup. In an early run the tool definitions omitted their parameters, so the model called tools with empty arguments. I fixed the tool definitions and kept that run in the experiment notes.

[Agent code](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/examples/ollama_mcp_agent/agent.py) · [Both prompts](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/examples/ollama_mcp_agent/prompts.py) · [Experiment setup](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/examples/ollama_mcp_agent/experiment.py) · [Run report](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/docs/results/ollama-run4-n400.md) · [Notes on all four runs](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/docs/results/README.md)

## More engineering work

- [ARCI](https://github.com/ajaysurya1221/agent-reliability-ci) compares two agent versions on the same tasks and saves the results, so a verdict can be recomputed offline. [See the registered studies and results](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/STUDIES.md).
- [Actseal](https://github.com/ajaysurya1221/actseal) measures how often a policy accepts actions and how often those actions disagree with labels.
- [Dorian](https://github.com/ajaysurya1221/dorian) rechecks claims about code after changes. [Frontier Scout](https://github.com/ajaysurya1221/frontier-scout) checks agent pull requests against the scope declared on the base branch. [Evalopt Graph](https://github.com/ajaysurya1221/evalopt-graph) evaluates supplied evidence against an acceptance policy.

[Recorded ARCI and Actseal demos](README.md) use separate simulated examples. Employer code and customer data stay private.

Updated 24 December 2026.
