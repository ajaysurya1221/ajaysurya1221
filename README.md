<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
  <img src="assets/hero-light.svg" alt="Ajay Surya Senthilrajan, applied AI engineer in Bengaluru. I build tests that tell you whether a change made an AI agent worse. Beside the name, a real ARCI run from a six-task plugin evaluation: the evidence that the new version is worse first crosses its bar of 40 at round 11, and ARCI answers BLOCK, exit 1." width="100%">
</picture>

**Open to senior individual contributor roles in applied AI, LLM engineering and machine learning in Bengaluru.** Available immediately.

**[LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/) · [Email](mailto:ajaysuryasenthilrajan@gmail.com) · [One-page portfolio (PDF)](showcase/Ajay_Surya_Engineering_Evidence.pdf) · [Engineering notes](showcase/EVIDENCE.md) · [Try ARCI in your browser](https://arcievals.com/)**

I build AI agents that retrieve information and use tools. I also build the tests that tell me when a change breaks them. I’ve worked on regulatory search at Redica Systems and legal language models at Zolvit, formerly Vakilsearch.

## What I built at work

**Redica Systems · Data Engineer II (MLE)**

“Which of those sites had earlier findings?” To answer that follow-up, a regulatory assistant has to remember the sites from the previous turn and look up their histories. I worked on conversation state and MCP retrieval tools for a LangGraph assistant built with Python and FastAPI. It could search documents, query Neo4j with Cypher and translate questions into SQL.

I also owned OCR engineering on AWS. I served PaddleOCR-VL-1.6 with vLLM and kept large documents within memory limits by batching pages, writing intermediate results to disk and bounding concurrency.

**Zolvit · Software Engineer, ML**

I adapted Mistral 7B for legal search and question answering through continued pre-training and fine-tuning. I combined keyword search with Sentence-Transformers embeddings and used a cross-encoder to rerank the cases against each query.

## ARCI · Regression testing for AI agents

I built [ARCI](https://github.com/ajaysurya1221/agent-reliability-ci) to compare two versions of an agent on the same tasks. Teams can inspect saved runs in a browser or test a change in CI with a Python CLI and GitHub Action.

**How can two runs score 81.8% and still behave differently?** In two public ForgeCode submissions to Terminal-Bench 2.0, Claude Opus 4.6 and GPT-5.4 each passed 364 of 445 trials. Their scores differed on 24 of 89 tasks. On Windows installation the counts were 3/5 and 0/5. The runs happened on different days, so the scores alone can’t tell us why.

[Explore the 89 tasks](https://arcievals.com/) · [Read the case study](https://arcievals.com/case-studies/terminal-bench/) · [Run a check in CI](https://arcievals.com/guides/ai-agent-regression-testing/)

**What happens if an agent can’t retry a timed-out tool call?** I built a local Qwen agent with MCP tools for inventory reservations. I injected a timeout and changed one sentence in the prompt. On this one task, successful orders fell from 376/400 to 308/400. ARCI returned **INCONCLUSIVE**. The loss interval of 9.21 to 24.45 percentage points included my 10-point limit. In an earlier run, the traces exposed a bug in my own test setup. The tool descriptions omitted their parameters, so I fixed them and kept the failed run in the report.

[Agent code](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/examples/ollama_mcp_agent/agent.py) · [Both prompts](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/examples/ollama_mcp_agent/prompts.py) · [Scored run and earlier failures](https://github.com/ajaysurya1221/agent-reliability-ci/blob/v3.10.0/docs/results/ollama-run4-n400.md)

## More open-source work

- **[Actseal](https://github.com/ajaysurya1221/actseal)** measures how often a decision policy accepts actions and how often those actions disagree with the labels. [Watch the demo](showcase/actseal-demo.mp4).
- **[Dorian](https://github.com/ajaysurya1221/dorian)** turns claims about code into executable checks and rechecks them after a change.
- **[Frontier Scout](https://github.com/ajaysurya1221/frontier-scout)** checks whether an agent’s pull request stayed within its declared scope.

## Selected writing and experiments

- [How I built retrieval tools, handled large documents and tested an agent](showcase/EVIDENCE.md)
- [Where ARCI’s research rule trails agentstats K10 in simulations](https://arcievals.com/evidence/low-disagreement/) · selection results, pending independent qualification
- [Fresh runs of four hosted models and the limits of small test suites](https://github.com/ajaysurya1221/agent-reliability-ci/blob/9b4f9a0/plan/exec/v2/study/RESULT-gate-2.md)
- [Evaluating a prompt-injection defence on AgentDojo](https://github.com/ajaysurya1221/agent-reliability-ci/blob/1b569bc/plan/exec/v2/study/RESULT-inject-1.md)
- [Testing a real AgentDojo change with a fresh model server for each task](https://github.com/ajaysurya1221/agent-reliability-ci/blob/87db53f/plan/exec/v2/study/RESULT-adojo-2.md)

[Recorded demos and architecture diagrams](showcase/README.md) · [Registered studies and results](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/STUDIES.md)

<sub>I use AI coding assistants as pair programmers. My public examples use open-source or simulated workloads. Employer code and customer data stay private.</sub>
