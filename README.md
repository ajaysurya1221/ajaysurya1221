<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
  <img src="assets/hero-light.svg" alt="Ajay Surya Senthilrajan, applied AI engineer in Bengaluru. OpenHands resolved 371 of 500 issues in April and 408 in June. Each run resolved 371 of the 452 issues with submissions in both." width="100%">
</picture>

**[Email](mailto:ajaysuryasenthilrajan@gmail.com) · [LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/) · [One-page portfolio (PDF)](showcase/Ajay_Surya_Engineering_Evidence.pdf) · [Engineering notes](showcase/EVIDENCE.md)**

I built retrieval tools for regulatory search at Redica Systems and adapted Mistral for legal search at Zolvit. I’m looking for an applied AI or ML engineering role in Bengaluru or remote from India.

## Where did 37 more resolved issues come from?

**[Read my OpenHands analysis](https://arcievals.com/case-studies/evaluation-coverage/)** · [Check the count here on GitHub](showcase/EVIDENCE.md#where-did-37-more-resolved-issues-come-from)

OpenHands resolved **371 out of 500 issues in April and 408 in June** on SWE-bench Verified. I matched the two public runs by issue ID and checked which issues had a submission.

- **452 issues had submissions in both runs.** Each run resolved 371. The June run resolved 18 that April didn’t, and vice versa.
- **48 had no April submission.** June resolved 37 of them. That accounts for the entire net increase.

The dates and agent versions differed. These reports show where the score changed. They can’t tell us how the April agent would have done on the missing submissions.

[April report](https://results.eval.all-hands.dev/swebench/litellm_proxy-anthropic-claude-opus-4-7/24583721908/output.report.json) · [June report](https://results.eval.all-hands.dev/swebench/litellm_proxy-anthropic-claude-opus-4-7/26818006424/output.report.json) · [Explore ARCI](https://arcievals.com/)

## Evaluation work in other projects

- **Pydantic AI** · I [traced a weighting bug](https://github.com/pydantic/pydantic-ai/issues/18979) that made the same evaluation show 50% in its summary and 25% in a self-comparison. The [merged fix](https://github.com/pydantic/pydantic-ai/pull/19279) credits my diagnosis.
- **τ²-Bench** · I [tested a weaker scoring rule](https://github.com/sierra-research/tau2-bench/pull/893#issuecomment-7952899074) that let an agent pass after buying too much data. The author [reproduced the result and added the test](https://github.com/sierra-research/tau2-bench/pull/893#issuecomment-7958198107) to the open pull request.
- **Microsoft Waza** · I [proposed release-policy tests](https://github.com/microsoft/waza/pull/1577) that distinguish an exact tie at the allowed loss from a result just outside it. The pull request is open.

## What I built at work

**Redica Systems · Data Engineer II (MLE)**

“Which of those sites had earlier findings?” To answer that follow-up, a regulatory assistant has to remember the sites from the previous turn and look up their histories. I worked on conversation state and MCP retrieval tools for a LangGraph assistant built with Python and FastAPI. It could search documents, query Neo4j with Cypher and translate questions into SQL.

I also owned OCR engineering on AWS. I served PaddleOCR-VL-1.6 with vLLM and kept large documents within memory limits by batching pages, writing intermediate results to disk and bounding concurrency.

**Zolvit · Software Engineer, ML**

I adapted Mistral 7B for legal search and question answering through continued pre-training and fine-tuning. I combined keyword search with Sentence-Transformers embeddings and used a cross-encoder to rerank the cases against each query.

## ARCI · Regression testing for AI agents

I built [ARCI](https://github.com/ajaysurya1221/agent-reliability-ci) to compare two versions of an agent on the same tasks. Teams can inspect saved runs in a browser or test a change in CI with a Python CLI and GitHub Action.

For a controlled check, I used a simulated inventory system and changed one instruction about retrying a timed-out tool. Inspecting the traces also exposed an error in my own setup. The tool definitions lacked their parameters. I fixed that and kept the invalid run in the record.

[Inspect the agent and its results](showcase/EVIDENCE.md#an-open-source-agent-you-can-inspect) · [Run a check in CI](https://arcievals.com/guides/ai-agent-regression-testing/)

## More open-source work

- **[Actseal](https://github.com/ajaysurya1221/actseal)** measures how often a decision policy accepts actions and how often those actions disagree with the labels. [Watch the demo](showcase/actseal-demo.mp4).
- **[Dorian](https://github.com/ajaysurya1221/dorian)** turns claims about code into executable checks and rechecks them after a change.
- **[Frontier Scout](https://github.com/ajaysurya1221/frontier-scout)** checks whether an agent’s pull request stayed within its declared scope.

## Selected writing and experiments

- [How I built retrieval tools, handled large documents and tested an agent](showcase/EVIDENCE.md)
- [Where ARCI’s research rule trails agentstats K10 in simulations](https://arcievals.com/evidence/low-disagreement/) · selection results, pending independent qualification
- [Fresh runs of hosted models and the limits of small test suites](https://github.com/ajaysurya1221/agent-reliability-ci/blob/9b4f9a0/plan/exec/v2/study/RESULT-gate-2.md)
- [Evaluating a prompt-injection defence on AgentDojo](https://github.com/ajaysurya1221/agent-reliability-ci/blob/1b569bc/plan/exec/v2/study/RESULT-inject-1.md)
- [Testing a real AgentDojo change with a fresh model server for each task](https://github.com/ajaysurya1221/agent-reliability-ci/blob/87db53f/plan/exec/v2/study/RESULT-adojo-2.md)

[Recorded demos and architecture diagrams](showcase/README.md) · [Registered studies and results](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/STUDIES.md)

<sub>I use AI coding assistants as pair programmers. My public examples use open-source or simulated workloads. Employer code and customer data stay private.</sub>
