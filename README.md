<picture>
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px) and (prefers-color-scheme:dark)" srcset="assets/poster-phone-dark.svg">
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px)" srcset="assets/poster-phone-light.svg">
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme:dark)" srcset="assets/poster-dark.svg">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/poster-light.svg">
  <source media="(max-width: 600px) and (prefers-color-scheme:dark)" srcset="assets/poster-phone-dark.gif">
  <source media="(max-width: 600px)" srcset="assets/poster-phone-light.gif">
  <source media="(prefers-color-scheme: dark)" srcset="assets/poster-dark.gif">
  <img src="assets/poster-light.gif" alt="I build AI agents, and the tools that tell you when they get worse. Two real tests start from one point. Nothing changed: ship after 6 rounds. 3 of 16 tasks broken: stop after 10 rounds." width="100%">
</picture>

<sub>Two real tests of one small agent, run with [ARCI](https://arcievals.com/), my open-source tool. I broke 3 of its 16 tasks: ARCI said stop. I changed nothing: ship. [See both tests](showcase/EVIDENCE.md#arci-on-small-local-agents)</sub>

I’m an applied AI engineer, open to senior roles in Bengaluru. I’ve worked in machine learning since 2020 and on GenAI since 2023. My work covers LangGraph, retrieval (RAG), agent evaluation, Mistral&nbsp;7B fine-tuning, Python and AWS.

[Email](mailto:ajaysuryasenthilrajan@gmail.com) &emsp; [LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/) &emsp; [One-page summary (PDF)](showcase/Ajay_Surya_Engineering_Evidence.pdf)

### Redica Systems

Data Engineer II (MLE)

I contributed to a live assistant, built with LangGraph and Claude, that answers customers’ regulatory questions. When a customer follows up with “Which of those sites had earlier findings?”, it still knows which sites they mean.

Its MCP tools search the documents with Pinecone and BM25, or turn the question into a SQL or Neo4j query. Every generated query is checked and given a row limit before it runs. A Claude verifier compares the answer with its evidence, and if evidence is missing, the assistant declines to answer. [How it works](showcase/EVIDENCE.md#a-regulatory-assistant-that-uses-documents-a-graph-and-sql)

I also moved our OCR on AWS from Tesseract to PaddleOCR-VL-1.6. The new model needs a GPU, and a second GPU server was too expensive, so I made the work fit on one. Unlike Tesseract, the new model doesn’t say where each word sits. Tables and searchable PDFs use those positions, so I added them:

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/boxes-dark.svg">
  <img src="assets/boxes-light.svg" alt="An example sentence: “Room 4 was cleaned on Monday at noon.” One grey box surrounds the whole sentence. Inside it, every word has its own green box. The box around the word “at” is dashed." width="371">
</picture></p>

In this example, the model gives the text and the grey box, and I added the green ones. The dashed box is an estimate, because that word wasn’t detected. A line that doesn’t match clearly keeps one box. [How the matching works](showcase/EVIDENCE.md#ocr-on-one-gpu-server-and-finding-where-the-words-sit)

### Zolvit (formerly Vakilsearch)

Software Engineer, ML

- I built a [question-answering chatbot](showcase/EVIDENCE.md#chatbots-and-document-models) that cut backend staff’s workload by about 60%, and LLM support bots for six services.
- With LoRA, I continued [Mistral 7B’s](showcase/EVIDENCE.md#mistral-7b-for-customer-questions) pre-training on Indian legal text, then fine-tuned it to answer live customer questions on GST, trademarks and other IP.
- I combined keyword search with embeddings to [search Indian court judgments](showcase/EVIDENCE.md#search-over-indian-court-judgments). Layout models couldn’t split the judgments into paragraphs well enough, so I converted the PDFs to HTML and took the paragraphs from there.

### ARCI, my tool for testing AI agents

One run often can’t tell you whether a new version of an agent got worse. In 28 tests, I compared an agent with an identical copy of itself. After one run of 8 or 16 tasks, the two scores were already 10 points or more apart in 15 of the 28. One or two tasks are enough to make that gap.

<p><picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/gaps-dark.svg">
  <img src="assets/gaps-light.svg" alt="28 tests in which nothing had changed, one dot for each. After one run, 7 looked worse by 10 points or more, 8 looked better and 13 stayed within 10 points." width="480">
</picture></p>

ARCI runs both versions again and again until the evidence is strong enough to say “ship” (any loss is smaller than a limit you set) or “stop” (the loss is bigger). If the rounds run out first, it says “can’t tell yet” and doesn’t guess.

It called none of these 28 copies worse. It said “ship” in 10 tests and “can’t tell yet” in 17. It stopped the remaining one for another reason: both copies scored far below a minimum I had set. [See all 28 tests](https://github.com/ajaysurya1221/agent-reliability-ci/blob/4ff5281/plan/exec/v2/study/RESULT-shortcut-0.md)

It is a Python package on PyPI and a GitHub Action, under the Apache-2.0 licence. [Get the code](https://github.com/ajaysurya1221/agent-reliability-ci) or [run it in CI](https://arcievals.com/guides/ai-agent-regression-testing/).

### Other open source

- In Pydantic AI, I [traced a weighting bug](https://github.com/pydantic/pydantic-ai/issues/18979) that made the same evaluation show 50% in its summary and 25% in a self-comparison. A maintainer’s [merged fix](https://github.com/pydantic/pydantic-ai/pull/19279) credits my diagnosis.
- The coding agent OpenHands resolved 37 more SWE-bench issues in June than in April. I found that [all 37 came from 48 issues](showcase/EVIDENCE.md#where-did-37-more-resolved-issues-come-from) that the April run never submitted. On the other 452, the totals were equal.
- In someone else’s open τ²-Bench pull request, I [found a case the new scoring tests missed](https://github.com/sierra-research/tau2-bench/pull/893#issuecomment-7952899074): an agent that buys too much mobile data. The author [reproduced it and added the test](https://github.com/sierra-research/tau2-bench/pull/893#issuecomment-7958198107).

<sub>I use AI coding assistants. Employer code and customer data stay private. &emsp; [More open source](showcase/EVIDENCE.md#more-engineering-work) &emsp; [Recorded demos](showcase/README.md)</sub>
