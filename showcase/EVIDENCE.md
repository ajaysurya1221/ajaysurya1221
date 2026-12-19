# Ajay Surya Senthilrajan

**Agentic AI & LLM engineering** · Bengaluru · ML since 2020 · GenAI since 2023

[One-page PDF](Ajay_Surya_Engineering_Evidence.pdf) · [GitHub](https://github.com/ajaysurya1221) · [LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/) · [Email](mailto:ajaysuryasenthilrajan@gmail.com)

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

## A comparison you can reproduce in a browser

I built [ARCI Compare](https://arcievals.com/) to inspect two saved runs by task without uploading them. The demo uses two public ForgeCode submissions on Terminal-Bench 2.0. Both passed 364 of 445 trials. Relative to Claude Opus 4.6, GPT-5.4 scored lower on 13 tasks, higher on 11 and the same on 65.

[Download all 89 scores](https://arcievals.com/case-studies/terminal-bench/task-scores.csv) and sort by the difference in passes. The Windows installation task fell from 3/5 to 0/5 while a chess puzzle rose from 0/5 to 5/5. The submissions show where to look. To test what caused a change, I would fix the tasks and tolerance first and collect fresh paired trials.

[Case study](https://arcievals.com/case-studies/terminal-bench/) · [Public inputs and replay instructions](https://github.com/ajaysurya1221/agent-reliability-ci/tree/v3.10.0/examples/terminal_bench) · [Regression testing guide](https://arcievals.com/guides/ai-agent-regression-testing/)

## More engineering work

- [ARCI](https://github.com/ajaysurya1221/agent-reliability-ci) compares two agent versions on the same tasks and saves traces for offline replay. [See the registered studies and results](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/STUDIES.md).
- [Actseal](https://github.com/ajaysurya1221/actseal) measures how often a policy accepts actions and how often those actions disagree with labels.
- [Dorian](https://github.com/ajaysurya1221/dorian) rechecks claims about code after changes. [Frontier Scout](https://github.com/ajaysurya1221/frontier-scout) checks pull requests against their declared scope. [Evalopt Graph](https://github.com/ajaysurya1221/evalopt-graph) evaluates supplied evidence against an acceptance policy.

[Recorded ARCI and Actseal demos](README.md) use separate simulated examples. Employer code and customer data stay private.

Updated 19 December 2026. The one-page PDF is the 14 December edition.
