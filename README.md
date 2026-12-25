<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme:dark)" srcset="assets/still-dark.svg">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/still-light.svg">
  <source media="(max-width: 900px) and (prefers-color-scheme:dark)" srcset="assets/poster-phone-dark.gif">
  <source media="(max-width: 900px)" srcset="assets/poster-phone-light.gif">
  <source media="(prefers-color-scheme: dark)" srcset="assets/poster-dark.gif">
  <img src="assets/poster-light.gif" alt="Ajay Surya Senthilrajan. Applied AI engineer, Bengaluru. I build AI agents, and the tools that tell you when they got worse. Under the name runs a line of evidence from a real test." width="100%">
</picture>

<sub>The line under my name is a real ARCI test: 480 checks of a smaller model, still undecided at the end.</sub>

**[Email](mailto:ajaysuryasenthilrajan@gmail.com)** · **[LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/)** · **[One-page PDF](showcase/Ajay_Surya_Engineering_Evidence.pdf)** · **[arcievals.com](https://arcievals.com/)**<br>
LangGraph, retrieval, agent evaluation, Mistral&nbsp;7B. Open to senior applied AI roles in Bengaluru.

## ARCI checks whether a new version of an agent got worse

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/arci-dark.svg">
  <img src="assets/arci-light.svg" alt="One real test, drawn as a line of evidence. The bigger model, Gemma 4 12B, passed 96 of 96 checks. The smaller model, Qwen 3.5 4B, passed 70 of 96. The line crosses into stop after one round." width="100%">
</picture>

I built ARCI to run the old and new version of an AI agent on the same tasks and give one of three answers: **ship**, **stop** or **can’t tell yet** (PASS, BLOCK or INCONCLUSIVE in the tool). It is open source: Python, Apache-2.0, on PyPI and as a GitHub Action.

The picture is a real result. Each red dot is a check that the smaller model lost. On one laptop I replaced a bigger model with a smaller one in an example order-support agent with made-up orders: 24 tasks, each under four conditions, such as a tool timing out. **ARCI said stop after one round.** 24 of the 26 failures were in jobs that check stock and add a note.

In that round, one wrong tool call ended the task. In a follow-up, both models could see their own tool errors, and after five rounds the answer was “can’t tell yet”. That is the line at the top of this page.

**[Read the study](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/results/order-desk-study.md)** · [Get the code](https://github.com/ajaysurya1221/agent-reliability-ci) · [Run it in CI](https://arcievals.com/guides/ai-agent-regression-testing/)

## What I built at work

**Redica Systems** · Data Engineer II (MLE)

- **[Regulatory assistant](showcase/EVIDENCE.md#a-regulatory-assistant-that-uses-documents-a-graph-and-sql).** A live LangGraph assistant on Claude that answers questions across documents, a Neo4j graph and SQL. I built its memory between questions, and the MCP tools it uses to search documents and turn questions into Cypher or SQL.
- **Checks on queries and answers.** Each generated query is parsed and given a row limit before it runs. A Claude verifier then checks the answer against its evidence. If evidence is missing, the assistant declines to answer.
- **Hybrid retrieval.** I combined Pinecone and BM25 results, then reranked them with a cross-encoder.
- **OCR on AWS.** I owned the OCR engineering and served PaddleOCR-VL-1.6 with vLLM.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/memory-dark.svg">
  <img src="assets/memory-light.svg" alt="A question to a regulatory assistant: which of those sites had earlier findings? Its last answer names some sites, its memory keeps which ones, and its lookup reads their past. The dots are an illustration." width="100%">
</picture>

<sub>What the assistant has to remember between two questions. The dots are only an illustration.</sub>

**Zolvit (formerly Vakilsearch)** · Software Engineer, ML

- **[Mistral 7B](showcase/EVIDENCE.md#mistral-7b-for-customer-questions).** I continued its pre-training on Indian legal text, then fine-tuned it with LoRA to answer live customer questions on GST, trademarks and other IP.
- **[Legal search](showcase/EVIDENCE.md#search-over-indian-court-judgments).** I combined keyword search with embeddings to search Indian court judgments. Layout models could not split the judgments into paragraphs reliably, so I converted the PDFs to HTML and took the paragraphs from there.
- **[Chatbots and document models](showcase/EVIDENCE.md#chatbots-and-document-models).** A question-answering chatbot cut backend staff’s workload by about 60%. I also built LLM support bots for six services.

## OpenHands resolved 37 more issues. Where did they come from?

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/openhands-dark.svg">
  <img src="assets/openhands-light.svg" alt="Two rows of 500 dots, one dot for each issue. April resolved 371 and June 408. On the 452 issues submitted in both runs, each resolved 371. The other 48 had no April submission, and June resolved 37 of them." width="100%">
</picture>

**353 resolved in both runs, 18 gained, 18 lost, 37 extra.** Each dot is one issue. Each run is sorted on its own, so a column is not the same issue. The faint dots were not resolved. I matched two public runs of this coding agent on SWE-bench Verified, issue by issue. On the 452 issues submitted in both, each resolved 371. **All 37 extra came from the 48 issues April never submitted.** The dates and agent versions differed, so this shows where the score changed, not why.

**[Count them yourself](showcase/EVIDENCE.md#where-did-37-more-resolved-issues-come-from)** · [Read the analysis](https://arcievals.com/case-studies/evaluation-coverage/)

## My work in other projects

- **Pydantic AI, merged.** I [traced a weighting bug](https://github.com/pydantic/pydantic-ai/issues/18979) that made the same evaluation show 50% in its summary and 25% in a self-comparison. The [merged fix](https://github.com/pydantic/pydantic-ai/pull/19279) credits my diagnosis.
- **τ²-Bench, open.** I [tested a weaker scoring rule](https://github.com/sierra-research/tau2-bench/pull/893#issuecomment-7952899074) that let an agent pass after buying too much data. The author [reproduced the result and added the test](https://github.com/sierra-research/tau2-bench/pull/893#issuecomment-7958198107) to the pull request, which is still open.
- **Microsoft Waza, open.** I [proposed release-policy tests](https://github.com/microsoft/waza/pull/1577) that tell an exact tie at the allowed loss from a result just outside it. The pull request is open.

## More open source

| Tool | What it does |
|---|---|
| **[Actseal](https://github.com/ajaysurya1221/actseal)** | Measures how often a policy accepts actions, and how often those actions disagree with the labels. |
| **[Dorian](https://github.com/ajaysurya1221/dorian)** | Turns claims about code into checks and runs them again after a change. |
| **[Frontier Scout](https://github.com/ajaysurya1221/frontier-scout)** | Checks whether an agent’s pull request stayed within the scope declared on its base branch. |
| **[Evalopt Graph](https://github.com/ajaysurya1221/evalopt-graph)** | Evaluates supplied evidence against an acceptance policy. |

[Recorded demos and diagrams](showcase/README.md)

<sub>I use AI coding assistants. Employer code and customer data stay private.</sub>
