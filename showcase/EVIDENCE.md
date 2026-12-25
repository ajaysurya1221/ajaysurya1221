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

This is a live LangGraph assistant on Claude that answers regulatory questions. I built its retrieval tools, its memory, and the checks on its queries and answers, in Python and FastAPI.

**One tool for each source.** The assistant reaches its data through Model Context Protocol (MCP) tools.

| What the question needs | What the tool does |
| --- | --- |
| The wording of a finding | Filters documents by metadata, merges Pinecone and BM25 results with reciprocal rank fusion, then reranks them with a cross-encoder |
| Connections between entities | Turns the question into Cypher and queries the Neo4j graph |
| Facts in structured records | Turns the question into SQL |

**Memory between questions.** A follow-up like “Which of those sites had earlier findings?” depends on the sites mentioned in the previous answer. LangGraph keeps that state in a Postgres checkpointer.

**Checks before a query runs.** Each generated SQL or Cypher query is parsed and given a row limit. If a query fails, the assistant can correct it and try again, up to a fixed limit.

**Checks before an answer goes out.** A Claude verifier checks each claim against the IDs of the evidence it rests on. If evidence is missing, the assistant declines to answer.

I also researched model gateways for the team. The design sends Claude calls through Bifrost, with one OpenTelemetry trace for each request, from LangGraph to every tool.

I owned OCR engineering on AWS too. I served PaddleOCR-VL-1.6 with vLLM, kept large files within memory limits and flagged unreliable pages for review.

<a id="mistral-7b-for-legal-search-and-question-answering"></a>

## Mistral 7B for customer questions

**Zolvit (formerly Vakilsearch) · Software Engineer, ML**

I adapted Mistral 7B in two steps, both with LoRA. First came continued pre-training on Indian legal text, then supervised fine-tuning on questions and answers. It went live, answering customer questions on GST, trademarks and other IP.

## Search over Indian court judgments

**Zolvit (formerly Vakilsearch) · Software Engineer, ML**

I combined Elasticsearch keyword matches with Sentence-Transformers embeddings in Pinecone, to find relevant cases even when the wording differed.

The hard part was splitting judgments into paragraphs, because their layout changes by state and by year. I tried LayoutLM, merged Tesseract boxes and a Longformer trained to tag paragraph boundaries. None was accurate enough. Converting the PDFs to HTML gave clean paragraph tags, so I automated the conversion and took the paragraphs from there.

## Chatbots and document models

**Zolvit (formerly Vakilsearch) · Software Engineer, ML**

| What I built | What it did |
| --- | --- |
| Question-answering chatbot | Cut backend staff’s workload by about 60% |
| LLM support bots | Went live for six services |
| Field extraction | Read details such as the petitioner and respondent from the first page of a judgment, using RoBERTa |
| Summaries | Condensed judgments of up to 30 pages, in chunks, using Longformer |
| Address-proof classifier | Reached 90% accuracy |
| Text recognition, during my internship | Read text in more than 15 types of image at 95–97% accuracy, using CNN and LSTM models served with FastAPI |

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

Updated 25 December 2026.
