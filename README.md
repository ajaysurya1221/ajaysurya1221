<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/hero-dark.svg">
  <img src="assets/hero-light.svg" alt="Ajay Surya Senthilrajan, applied AI engineer in Bengaluru. I build tests that tell you whether a change made an AI agent worse. Beside the name, a real ARCI run: the evidence that the new version is worse rises round by round, crosses its bar of 40 at round 11, and ARCI answers BLOCK, exit 1." width="100%">
</picture>

I build AI systems that connect language models to data and tools, and the tests that tell you when a change made them worse. At work that means agentic retrieval; in the open it means **ARCI**, where every gating verdict comes with the rule it was judged by and the files to recount it.

**Open to senior individual contributor roles across applied AI, generative AI and machine learning.** Bengaluru first, Chennai second. Available immediately.

**[LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/) · [Email](mailto:ajaysuryasenthilrajan@gmail.com) · [Engineering evidence (PDF)](showcase/Ajay_Surya_Engineering_Evidence.pdf)**

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/proof-dark.svg">
  <img src="assets/proof-light.svg" alt="ARCI 3.0.0 on PyPI with signed builds. Over 6,800 automated tests. 12 studies and runs, each registered before it ran. A wrong PASS and a wrong BLOCK each at most 1 in 40, under stated conditions. Inspect AI lists ARCI in its extensions." width="100%">
</picture>

## Selected work

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://github.com/ajaysurya1221/agent-reliability-ci">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/work-arci-dark.svg">
          <img src="assets/work-arci-light.svg" alt="ARCI: did a change make the agent worse? Old and new results paired round by round, leading to PASS, BLOCK or INCONCLUSIVE. Version 3.0.0, Python, on PyPI." width="100%">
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
          <img src="assets/work-dorian-light.svg" alt="Dorian: does this claim about the code still hold? Illustration: a claim passes its check and earns a warrant; after the code changes, a warrant is revoked. Python, no model calls to verify." width="100%">
        </picture>
      </a>
    </td>
    <td width="50%" valign="top">
      <a href="https://github.com/ajaysurya1221/frontier-scout">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/work-scout-dark.svg">
          <img src="assets/work-scout-light.svg" alt="Frontier Scout: did the agent's pull request stay in scope? Illustration: two files in scope, one workflow file out of scope, and an approval reported as UNVERIFIED. Python, research preview." width="100%">
        </picture>
      </a>
    </td>
  </tr>
</table>

Try ARCI in 30 seconds, with no account and no API keys: `uvx --from agent-reliability-ci arci demo`

## How I work

**01 · Decide the rule before seeing the data.** ARCI's gating verdicts and every study are judged by a rule written down before either side was scored.

**02 · Publish the misses.** When a study does not come out as hoped, the result goes on the record anyway, next to its registration.

**03 · Make every number recountable.** Results ship with the files and the code to count them again.

## Experience

**Redica Systems** · Data Engineer II (MLE)<br>
Agentic retrieval: GraphRAG, text-to-SQL, retrieval exposed as MCP tools, and memory across interactions. OCR engineering end to end, from model choice to retries and quality checks. Employer implementation and customer material remain private.

**Zolvit (formerly Vakilsearch)** · Software Engineer, ML<br>
Legal-document search, summarisation and extraction. Open-source language models adapted with continued pre-training and parameter-efficient fine-tuning.

`Python` · `FastAPI` · `AWS` · `PyTorch` · `Docker` · `MCP` · `sequential testing`

## Writing

- [What teams need to test a harness change](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/research/2026-11-29-harness-change-needs.md) · research, 29 Nov 2026
- [Twelve studies and runs, each registered before it ran](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/STUDIES.md) · results, Nov 2026
- [What neighbouring evaluation tools do, with dated links](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/docs/NEIGHBOURS.md) · notes, Nov 2026

<sub>These projects give bounded tests and evidence; they do not establish production safety or customer adoption. I use AI coding assistants as pair-programmers. Also: [Evalopt Graph](https://github.com/ajaysurya1221/evalopt-graph), an acceptance-policy engine whose feature work has ended. Older recorded demonstrations: [showcase](showcase/README.md).</sub>
