# Ajay Surya Senthilrajan

**Agentic AI & LLM engineering** · Bengaluru · ML since 2020 · GenAI since 2023

[Email](mailto:ajaysuryasenthilrajan@gmail.com) · [LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/) · [One-page PDF](Ajay_Surya_Engineering_Evidence.pdf) · [GitHub](https://github.com/ajaysurya1221)

## A regulatory assistant that uses documents, a graph and SQL

**Redica Systems · Data Engineer II (MLE)**

I contributed to a live LangGraph assistant on Claude that answers customers’ regulatory questions. It is written in Python and FastAPI. It works inside each user’s own dashboard, where their data is stored under a unique customer ID.

**One tool for each source.** The assistant reaches its data through Model Context Protocol (MCP) tools.

| What the question needs | What the tool does |
| --- | --- |
| The wording of a finding | Filters documents by metadata, merges Pinecone and BM25 results with reciprocal rank fusion, then reranks them with a cross-encoder |
| Connections between entities | Turns the question into Cypher and queries the Neo4j graph |
| Facts in structured records | Turns the question into SQL |

**Memory between questions.** A follow-up like “Which of those sites had earlier findings?” depends on the sites named in the previous answer, four of them in this example. LangGraph keeps that state in a Postgres checkpointer.

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/memory-dark.svg">
  <img src="../assets/memory-light.svg" alt="The question “Which of those sites had earlier findings?” The words “those sites” are in a green box with four dots, one for each site that the assistant remembers." width="351">
</picture></p>

**Checks on every query.** Each generated SQL or Cypher query is parsed and given a row limit. If a query fails, the assistant can correct it and try again, up to a fixed limit. If the database itself fails for a moment, the SQL tool waits a little longer before each new try.

**Checks before an answer goes out.** A Claude verifier checks each claim against the IDs of the evidence it rests on. If evidence is missing, the assistant declines to answer.

I also researched model gateways for the team. Claude calls go through Bifrost, with one OpenTelemetry trace for each request, from LangGraph to every tool.

## OCR on one GPU server, and finding where the words sit

**Redica Systems · Data Engineer II (MLE)**

I moved our OCR on AWS from Tesseract to PaddleOCR-VL-1.6, a vision-language model.

**Fitting the work on one server.** Tesseract ran without a GPU. The new model needs one, and a second GPU server was too expensive.

| What I changed | What it does |
| --- | --- |
| Split the service in two | The model runs on the GPU behind vLLM. Everything else runs on CPU |
| Grouped the pages | Short documents go through in batches, and long ones a few pages at a time |
| Set limits | One page can produce only so much text. A page that comes back with repeated text is tried again, but only a few times |
| Added logs | They show the time for each stage, the memory and the GPU use |

In development, I ran the old and the new service side by side on 500 documents. The new one finished every document the old one did. That counts finished documents, not how well each service read them, and it was before the word matching below. I didn’t time the service before and after each change, so I don’t claim a speed-up or a saving.

I had done similar work on the Tesseract service. Long PDFs went through a few pages at a time, with the results kept on disk, so that it could run on a small server.

**Finding each word.** Tesseract gives a box for every word. PaddleOCR-VL gives one for a line or a whole region. Tables and searchable PDFs use those positions.

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/boxes-dark.svg">
  <img src="../assets/boxes-light.svg" alt="An example sentence: “Room 4 was cleaned on Monday at noon.” The grey box around all of it is what the model gives. The green box around each word is what I added. The box around the word “at” is dashed." width="371">
</picture></p>

An example. The model gives the text and the grey box. I added the green ones. The dashed box is an estimate, as in step 4 below.

My first version spread the words over each line by their letter counts. The boxes drifted into white space, so I replaced it:

1. PaddleOCR-VL reads the page. Its text is final. If adding the positions changes a word, the code stops with an error.
2. Small detection models, RapidOCR and PP-OCRv5, find where the words and lines are.
3. The two results are matched word by word. A word that matches exactly takes the detector’s box.
4. A word that was missed between two exact matches gets the gap between them. That box is an estimate.
5. The line keeps its word boxes only if every word has a place, in order, without overlaps and on ink. If not, the whole line is marked as a line, or as a region if the line wasn’t found either.

In my tests, many lines kept only a line box. That says “somewhere in this line”, which is better than pointing at the wrong place.

## ARCI on small local agents

[ARCI](https://github.com/ajaysurya1221/agent-reliability-ci) runs the old and the new version of an agent on the same tasks, round after round. It says ship when any loss is smaller than a limit you set, and stop when the loss is bigger. If the rounds run out before the evidence is strong enough, it says can’t tell yet. In the tool these are PASS, BLOCK and INCONCLUSIVE. These tests used small test agents and local models on one machine, so they say nothing about hosted models or real products.

**A clear loss, and no change at all.** These are the two lines at the top of my profile. One agent on Gemma 4 12B did 16 made-up lookup tasks in each round. To break three tasks, I took away the notes it keeps while it works on them.

| Change | Old version | New version | ARCI’s answer | Study |
| --- | ---: | ---: | --- | --- |
| Notes removed on 3 of the 16 tasks | 150 of 160 | 120 of 160 | Stop, after 10 rounds | [Live-2](https://github.com/ajaysurya1221/agent-reliability-ci/blob/4ff5281/plan/exec/v2/study/RESULT-live-2.md) |
| Nothing, an identical copy | 90 of 96 | 90 of 96 | Ship, after 6 rounds | [Live-1](https://github.com/ajaysurya1221/agent-reliability-ci/blob/64c5a9b/plan/exec/v2/study/RESULT-live-1.md) |

I published each plan before its test ran. The [plan for the broken version](https://github.com/ajaysurya1221/agent-reliability-ci/blob/fc7625c/plan/exec/v2/study/PREREGISTRATION-live-2.md) predicted a stop at round 10. The loss was built to be clear: the same three tasks failed in every round, and ARCI’s default limit is a loss of 10 points. A loss close to that limit is much harder. In Live-1, a change that cost two tasks in every round, 12.5 points, was still “can’t tell yet” after 50 rounds. When I took the notes away on [all 16 tasks](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/plan/exec/v2/study/RESULT-note-0.md), it said stop after one round.

**28 tests where nothing had changed.** Each compared an agent with an identical copy of itself. One run had 8 or 16 tasks, so one or two tasks can make a 10-point gap. After the first run, 7 copies looked worse by 10 points or more and 8 looked better. How much a score moves depends on the model. Gemma 4 12B, the model in the tests above, showed no gap that big in its three tests.

ARCI called none of the copies worse. It said ship in 10 and couldn’t tell in 17. It stopped the last one for another reason: each copy passed only 1 of 80 checks, below the minimum set for that test. [See all 28 tests](https://github.com/ajaysurya1221/agent-reliability-ci/blob/4ff5281/plan/exec/v2/study/RESULT-shortcut-0.md).

**A smaller model.** I replaced a bigger model with a smaller one in an example order-support agent with made-up orders: 24 tasks, each under four conditions, such as a tool timing out.

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/arci-dark.svg">
  <img src="../assets/arci-light.svg" alt="One real test, drawn as a line of evidence. The bigger model, Gemma 4 12B, passed 96 of 96 checks. The smaller model, Qwen 3.5 4B, passed 70 of 96. The line crosses into stop after one round." width="680">
</picture></p>

Each red dot is a check that the smaller model lost. ARCI said stop after one round. In that test, any tool call with a wrong argument ended the task. In a follow-up, both models could see their own tool errors, and after five rounds the answer was “can’t tell yet”. [Read the study](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/results/order-desk-study.md).

## Where did 37 more resolved issues come from?

I compared two OpenHands runs on the same 500 SWE-bench Verified issues, both using Claude Opus 4.7. The [April run](https://github.com/OpenHands/openhands-index-results/pull/900) used agent version 1.17.0. The [June run](https://github.com/OpenHands/openhands-index-results/pull/1164) used 1.24.0. The total resolved rose from 371 to 408.

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="../assets/openhands-dark.svg">
  <img src="../assets/openhands-light.svg" alt="Two rows of 500 dots, one dot for each issue. April resolved 371 and June 408. On the 452 issues submitted in both runs, each resolved 371. The other 48 had no April submission, and June resolved 37 of them." width="680">
</picture></p>

Dots are sorted by result in each row, so a column is not one issue.

**Check the count.** Download the [April JSON](https://results.eval.all-hands.dev/swebench/litellm_proxy-anthropic-claude-opus-4-7/24583721908/output.report.json) and the [June JSON](https://results.eval.all-hands.dev/swebench/litellm_proxy-anthropic-claude-opus-4-7/26818006424/output.report.json). Match issue IDs, ignoring row order.

1. Intersect the two `submitted_ids` lists. This leaves 452 issues. Count how many appear in each run’s `resolved_ids`. Both counts are 371, even though the sets of resolved issues differ: 353 were resolved in both runs, 18 only in April, 18 only in June and 63 in neither.
2. For example, `django__django-11265` was resolved only in April, while `django__django-10097` was resolved only in June. Both had submissions in both runs.
3. Take the 48 IDs in June’s `submitted_ids` that are absent from April’s. Of these, 37 appear in June’s `resolved_ids`, including `django__django-7530`.

Submission and completion are different fields. A submitted patch can be empty. We can’t infer how the agent would have performed on a missing submission. Both the date and the agent version changed, so this comparison cannot isolate a cause.

I built [ARCI Compare](https://arcievals.com/compare/) to inspect saved results locally in a browser. To test a change prospectively, I’d choose the tasks, grading rules and loss limit before collecting [fresh paired runs](https://arcievals.com/guides/ai-agent-regression-testing/).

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
| Text recognition, during my internship | Read text in more than 15 types of image at 95–97% accuracy, using CNN models served with FastAPI |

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
- I proposed [release-policy tests for Microsoft Waza](https://github.com/microsoft/waza/pull/1577) that tell an exact tie at the allowed loss from a result just outside it. The pull request is open.
- [Dorian](https://github.com/ajaysurya1221/dorian) rechecks claims about code after changes. [Frontier Scout](https://github.com/ajaysurya1221/frontier-scout) checks agent pull requests against the scope declared on the base branch. [Evalopt Graph](https://github.com/ajaysurya1221/evalopt-graph) evaluates supplied evidence against an acceptance policy.

[Recorded ARCI and Actseal demos](README.md) use separate simulated examples. I use AI coding assistants. Employer code and customer data stay private.

Updated 25 December 2026.
