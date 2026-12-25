<picture>
  <source media="(prefers-reduced-motion: reduce) and (max-width: 900px) and (prefers-color-scheme:dark)" srcset="assets/poster-phone-dark.svg">
  <source media="(prefers-reduced-motion: reduce) and (max-width: 900px)" srcset="assets/poster-phone-light.svg">
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme:dark)" srcset="assets/poster-dark.svg">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/poster-light.svg">
  <source media="(max-width: 900px) and (prefers-color-scheme:dark)" srcset="assets/poster-phone-dark.gif">
  <source media="(max-width: 900px)" srcset="assets/poster-phone-light.gif">
  <source media="(prefers-color-scheme: dark)" srcset="assets/poster-dark.gif">
  <img src="assets/poster-light.gif" alt="Ajay Surya Senthilrajan. Applied AI engineer, Bengaluru. I build AI agents, and the tools that tell you when they get worse. Two real tests start from one point. Nothing changed: ship after 6 rounds. 3 of 16 tasks broken: stop after 10 rounds." width="100%">
</picture>

<sub>Two real tests of one small agent, with [ARCI](#arci-checks-whether-a-new-version-of-an-agent-got-worse), my open-source tool. I broke 3 of its 16 tasks: ARCI said stop. I changed nothing: ship. [See both tests](showcase/EVIDENCE.md#arci-on-small-local-agents)</sub>

**[Email](mailto:ajaysuryasenthilrajan@gmail.com)** · **[LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/)** · **[One-page summary](showcase/Ajay_Surya_Engineering_Evidence.pdf)** · **[arcievals.com](https://arcievals.com/)**

Open to senior applied AI roles in Bengaluru. ML since 2020, GenAI since 2023.<br>
LangGraph, retrieval (RAG), agent evaluation, Mistral&nbsp;7B fine-tuning, Python, AWS.

## Redica Systems

Data Engineer II (MLE)

### Our assistant cut the customer questions reaching staff by 75–80%

The assistant is live, and it answers customers’ regulatory questions inside each user’s own dashboard. Built with LangGraph and Claude, it finds the answers in documents, a Neo4j graph and SQL data. This was a team project. My part was its data tools, its memory and its checks:

- **Data tools.** MCP tools search the documents, or turn a question into SQL or Cypher. The search merges Pinecone and BM25 results, then reranks them with a cross-encoder.
- **Memory.** A follow-up question can say “those sites”, and the assistant still knows which ones.
- **Checks.** Every generated query is parsed and given a row limit before it runs. A Claude verifier compares the answer with its evidence. If evidence is missing, the assistant declines to answer.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/memory-dark.svg">
  <img src="assets/memory-light.svg" alt="A question to a regulatory assistant: which of those sites had earlier findings? Its last answer named four sites, its memory keeps those four, and its lookup finds their history. The dots are an illustration." width="100%">
</picture>

<sub>What the assistant has to remember between two questions. The dots are only an illustration. [How it works](showcase/EVIDENCE.md#a-regulatory-assistant-that-uses-documents-a-graph-and-sql)</sub>

### A new OCR model, kept to one GPU server

I owned this work on AWS, from the choice of model to the limits on memory. PaddleOCR-VL-1.6 took over from Tesseract. It needs a GPU, and a second GPU server was too expensive, so I made the work fit on one. Only the model runs on the GPU, behind vLLM, and everything else runs on CPU. In a side-by-side test on 500 documents, the new service finished every document the old one did. That counts finished documents, not how well they were read.

**Then I had to find where each word sits.** Tesseract had told us that. PaddleOCR-VL doesn’t, and tables and searchable PDFs use those positions. So I took the text from PaddleOCR-VL and the positions from small detection models, and matched the two word by word. A word missed between two matched words gets the gap between them. If any word in a line still has no clear place, the whole line gets one box and says so.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/boxes-dark.svg">
  <img src="assets/boxes-light.svg" alt="The same sentence twice. The model gives one box for the whole text. I added a box for each word. One word that was not detected is placed in the gap between its neighbours." width="100%">
</picture>

<sub>The sentence is an example. [How the matching works](showcase/EVIDENCE.md#ocr-on-one-gpu-server-and-finding-where-the-words-sit)</sub>

## Zolvit (formerly Vakilsearch)

Software Engineer, ML

- **[Mistral 7B](showcase/EVIDENCE.md#mistral-7b-for-customer-questions).** With LoRA, I continued its pre-training on Indian legal text, then fine-tuned it to answer live customer questions on GST, trademarks and other IP.
- **[Chatbots](showcase/EVIDENCE.md#chatbots-and-document-models).** I built a question-answering chatbot that cut backend staff’s workload by about 60%, and LLM support bots for six services.
- **[Legal search](showcase/EVIDENCE.md#search-over-indian-court-judgments).** I combined keyword search with embeddings over Indian court judgments. Layout models couldn’t split the judgments into paragraphs well enough, so I converted the PDFs to HTML and took the paragraphs from there.

## ARCI checks whether a new version of an agent got worse

One run often can’t tell you. In 28 tests I compared an agent with an identical copy of itself. After one run, the two scores were already 10 points or more apart in 15 of them:

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/gaps-dark.svg">
  <img src="assets/gaps-light.svg" alt="Nothing had changed in 28 tests. After one run, 7 looked worse by 10 points or more, 8 looked better and 13 stayed within 10 points." width="100%">
</picture>

**ARCI called none of the copies worse.** It said ship in 10 tests and can’t tell yet in 17. It stopped the other one for a different reason: both copies scored far below a minimum I had set.

ARCI runs both versions again and again until the evidence is strong enough to say **ship** (any loss is smaller than a limit you set) or **stop** (the loss is bigger). If the rounds run out first, it says **can’t tell yet** and doesn’t guess.

A clear loss does show. In the test at the top of this page, I broke 3 of 16 tasks, and ARCI said stop after ten rounds, as [my published plan](https://github.com/ajaysurya1221/agent-reliability-ci/blob/fc7625c/plan/exec/v2/study/PREREGISTRATION-live-2.md) had predicted.

In [another test](showcase/EVIDENCE.md#arci-on-small-local-agents), a 4B model took over from a 12B one. It passed 70 of 96 checks where the bigger model passed all 96, and ARCI said stop after one round. There, a wrong tool call ended the task. In a follow-up where both models saw the error and could go on, ARCI said can’t tell yet.

It is free and open source: Python, Apache-2.0, on PyPI and as a GitHub Action.

**[Get the code](https://github.com/ajaysurya1221/agent-reliability-ci)** · [See all 28 tests](https://github.com/ajaysurya1221/agent-reliability-ci/blob/4ff5281/plan/exec/v2/study/RESULT-shortcut-0.md) · [Run it in CI](https://arcievals.com/guides/ai-agent-regression-testing/)

## Open-source work in other projects

- **Pydantic AI, fixed.** I [traced a weighting bug](https://github.com/pydantic/pydantic-ai/issues/18979) that made the same evaluation show 50% in its summary and 25% in a self-comparison. A maintainer’s [merged fix](https://github.com/pydantic/pydantic-ai/pull/19279) credits my diagnosis.
- **OpenHands, analysed.** This coding agent resolved 37 more SWE-bench issues in June than in April. On the 452 issues submitted in both runs, the totals were equal. [All 37 extra came from the other 48](showcase/EVIDENCE.md#where-did-37-more-resolved-issues-come-from), which April never submitted.
- **τ²-Bench, open.** In an open pull request, I [found a case its new scoring tests missed](https://github.com/sierra-research/tau2-bench/pull/893#issuecomment-7952899074): an agent that buys too much data. The pull request’s author [reproduced it and added the test](https://github.com/sierra-research/tau2-bench/pull/893#issuecomment-7958198107).

<sub>[More open source](showcase/EVIDENCE.md#more-engineering-work) · [Recorded demos](showcase/README.md)<br>
I use AI coding assistants. Employer code and customer data stay private.</sub>
