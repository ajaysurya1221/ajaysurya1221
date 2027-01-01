<picture>
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px) and (prefers-color-scheme:dark), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 900px) and (prefers-color-scheme:dark)" srcset="assets/poster-phone-dark.svg">
  <source media="(prefers-reduced-motion: reduce) and (max-width: 600px), (prefers-reduced-motion: reduce) and (min-width: 768px) and (max-width: 900px)" srcset="assets/poster-phone-light.svg">
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme:dark)" srcset="assets/poster-dark.svg">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/poster-light.svg">
  <source media="(max-width: 600px) and (prefers-color-scheme:dark), (min-width: 768px) and (max-width: 900px) and (prefers-color-scheme:dark)" srcset="assets/poster-phone-dark.gif">
  <source media="(max-width: 600px), (min-width: 768px) and (max-width: 900px)" srcset="assets/poster-phone-light.gif">
  <source media="(prefers-color-scheme: dark)" srcset="assets/poster-dark.gif">
  <img src="assets/poster-light.gif" alt="I build AI agents, and the tools that tell you when they get worse. Two real tests start from one point. Nothing changed: ship after 6 rounds. 3 of 16 tasks broken: stop after 10 rounds." width="100%">
</picture>

<sub>Two real tests of one small agent with ARCI, my open-source tool. I broke 3 of its 16 tasks: stop. I changed nothing: ship. [See both tests](showcase/EVIDENCE.md#arci-on-small-local-agents)</sub>

I’m an applied AI engineer, open to senior roles in Bengaluru. I’ve worked in machine learning since 2020 and on GenAI since 2023. My work covers LangGraph, retrieval (RAG), agent evaluation, Mistral&nbsp;7B fine-tuning, Python and AWS.

**[Email](mailto:ajaysuryasenthilrajan@gmail.com)** &emsp; **[LinkedIn](https://www.linkedin.com/in/ajay-surya-senthilrajan/)** &emsp; **[One-page&nbsp;PDF](showcase/Ajay_Surya_Engineering_Evidence.pdf)**

On this page: [ARCI](#arci-my-tool-for-testing-ai-agents), my jobs at [Redica Systems](#redica-systems) and [Zolvit](#zolvit-formerly-vakilsearch), and my [work in other people’s projects](#work-in-other-peoples-projects).

## ARCI, my tool for testing AI agents

You changed the prompt or the model. Did your agent get worse? ARCI runs the old and the new version on the same tasks, round after round, until the evidence is strong enough for an answer. **Ship** says that any loss is smaller than a limit you set. **Stop** says that the loss is bigger. If the rounds run out first, ARCI says **can’t tell yet** and doesn’t guess. An answer can still be wrong, but that should be rare.

### Why one run is not enough

In 28 tests with small local models, I compared an agent with an identical copy of itself. After one run of 8 or 16 tasks, 15 of the 28 copies already scored 10 points or more above or below the original.

<p><picture>
  <source media="(max-width: 600px) and (prefers-color-scheme:dark), (min-width: 768px) and (max-width: 900px) and (prefers-color-scheme:dark)" srcset="assets/gaps-phone-dark.svg">
  <source media="(max-width: 600px), (min-width: 768px) and (max-width: 900px)" srcset="assets/gaps-phone-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/gaps-dark.svg">
  <img src="assets/gaps-light.svg" alt="28 tests in which nothing had changed, one dot for each. After one run, 7 copies looked worse by 10 points or more, 8 looked better and 13 stayed within 10 points." width="100%">
</picture></p>

How many copies did ARCI call worse? None in these 28. It said ship in 10 tests and can’t tell yet in 17. It stopped the last one for another reason: both copies scored far below a minimum I had set. [See all 28 tests](https://github.com/ajaysurya1221/agent-reliability-ci/blob/4ff5281/plan/exec/v2/study/RESULT-shortcut-0.md)

### Was it right about real changes?

I checked ARCI on 51 comparisons of another project’s agent, with real changes of its prompt and switches of its model. It gave an answer in 39. Then both versions did every task 30 more times, and none of the 39 was wrong. The 33 ship answers were easy cases, and the 6 stop answers come from a group that I added after the first plan. So this is a good sign and not a proof.

It doesn’t catch all harm. In 12 of the model switches, the agent lost 5 points or more, and the limit was 5. ARCI stopped 6 of them and couldn’t tell about the other 6. [Read the study](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/bench/decafclaw_history/README.md)

### When the model service has a bad minute: Random Launch Order

In each round, the two versions run one after the other. If the model service has a bad minute during one of them, many tasks fail at once, and that version looks worse than it is. With Random Launch Order, chance decides in each round which version runs first, and the maths uses that draw. ARCI’s other rules mix the order too, but their maths doesn’t use it. The tasks themselves are not shuffled.

<p><picture>
  <source media="(max-width: 600px) and (prefers-color-scheme:dark), (min-width: 768px) and (max-width: 900px) and (prefers-color-scheme:dark)" srcset="assets/order-phone-dark.svg">
  <source media="(max-width: 600px), (min-width: 768px) and (max-width: 900px)" srcset="assets/order-phone-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/order-dark.svg">
  <img src="assets/order-light.svg" alt="The same 40 recorded rounds twice. The new version is an identical copy of the old one, and the second run of each round had a bad moment. If the old version always went first, it would pass 93% and the copy 56%, and ARCI’s default rule would say stop after 4 rounds, which is wrong. If chance decides, the old version goes first in 26 of the 40 rounds, so it passes 80% and the copy 69%. Random Launch Order says ship after 35 rounds, which is right." width="100%">
</picture></p>

Nothing changed here, so ship is right. By chance, the old version went first in 26 of the 40 rounds, so it still looks more than 11 points better, and the limit is 10. Random Launch Order takes that into account. With this order, the default rule can’t tell. The upper half is a what-if, because no rule of ARCI always puts the old version first. I caused the bad moments myself, and I made the picture after the live test.

**The live test.** I collected 14,880 fresh answers of one model and switched between good and bad moments on purpose. With the limit set exactly at the real loss, Random Launch Order said ship wrongly in 0.86% of 20,000 replays and stop wrongly in 0.74%. It promises at most 2.5% for each. ARCI’s default rule makes no promise for such moments, and it was wrong in 35.64%.

**The price and the limits.** This rule needs more rounds and has no answer more often. With a loss 10 points away from the limit, it was right in 75.9% of the replays, and the default rule in 91.7%. The tasks must not influence each other, and an outage can still hide a real loss. No outside specialist has checked the proof yet. Read [how it works](https://arcievals.com/research/random-launch-order/), [the live test](https://github.com/ajaysurya1221/agent-reliability-ci/blob/main/bench/random_order/live/README.md) or [all numbers and limits](showcase/EVIDENCE.md#random-launch-order).

### The newest part: Random Case Draw

Many tasks of an agent pass every time or fail every time, and running them again teaches little. Random Case Draw doesn’t run the whole list again and again. It draws one task at a time, runs it with both versions, and stops when it knows enough. Tasks that sometimes pass and sometimes fail are drawn more often.

I replayed recorded answers of two real projects. With the real loss 10 points away from the limit, it was right every time, and so was ARCI’s default rule. On average, it needed 3.9 runs of the whole list, and the default rule 5.2. In the other project it was 7.1 against 8.3.

Near the limit, another rule is right more often. There has been no live test yet. The program Lean has checked the proof behind the 2.5% limit, and no outside specialist has. Read [how it works, with a picture](https://arcievals.com/research/random-case-draw/).

ARCI is a Python package on PyPI and a GitHub Action, under the Apache-2.0 licence. Both rules are options of its command line: `--rule random-order` since version 3.16.0, and `--rule random-cases` since 3.17.0.

**[Website](https://arcievals.com/)** &emsp; **[Code](https://github.com/ajaysurya1221/agent-reliability-ci)** &emsp; **[Run it in CI](https://arcievals.com/guides/ai-agent-regression-testing/)**

## Where I’ve worked

### Redica Systems

Data Engineer II (MLE)

**A live assistant for customers’ regulatory questions.** I contributed to it. When a customer follows up with “Which of those sites had earlier findings?”, it still knows which sites they mean. If evidence is missing, it declines to answer.

It is built with LangGraph and Claude. Its MCP tools search the documents with Pinecone and BM25, or turn the question into a SQL or Neo4j query. Every generated query is checked and given a row limit before it runs, and a Claude verifier compares the answer with its evidence. [How the assistant works](showcase/EVIDENCE.md#a-regulatory-assistant-that-uses-documents-a-graph-and-sql)

**A new OCR model on one GPU server.** I moved our OCR on AWS from Tesseract to PaddleOCR-VL-1.6. The new model needs a GPU, and a second GPU server was too expensive, so I made the work fit on one. Unlike Tesseract, the new model doesn’t say where each word sits. Tables and searchable PDFs use those positions, so I added them:

<p><picture>
  <source media="(max-width: 600px) and (prefers-color-scheme:dark), (min-width: 768px) and (max-width: 900px) and (prefers-color-scheme:dark)" srcset="assets/boxes-phone-dark.svg">
  <source media="(max-width: 600px), (min-width: 768px) and (max-width: 900px)" srcset="assets/boxes-phone-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/boxes-dark.svg">
  <img src="assets/boxes-light.svg" alt="An example sentence twice: “Room 4 was cleaned on Monday at noon.” The model gives one grey box around the whole sentence. I added a green box around each word. The box around the word “at” is dashed." width="100%">
</picture></p>

The dashed box is an estimate, because that word wasn’t detected. A line that doesn’t match clearly keeps one box. [How the matching works](showcase/EVIDENCE.md#ocr-on-one-gpu-server-and-finding-where-the-words-sit)

### Zolvit (formerly Vakilsearch)

Software Engineer, ML

- **Chatbots.** I built a [question-answering chatbot](showcase/EVIDENCE.md#chatbots-and-document-models) that cut backend staff’s workload by about 60%, and LLM support bots for six services.
- **Customer questions.** With LoRA, I continued [Mistral 7B’s](showcase/EVIDENCE.md#mistral-7b-for-customer-questions) pre-training on Indian legal text, then fine-tuned it to answer live customer questions on GST, trademarks and other IP.
- **Legal search.** I combined keyword search with embeddings to [search Indian court judgments](showcase/EVIDENCE.md#search-over-indian-court-judgments). Layout models couldn’t split the judgments into paragraphs well enough, so I converted the PDFs to HTML and took the paragraphs from there.

## Work in other people’s projects

| Project | What I did |
| :--- | :--- |
| **Pydantic AI**<br>Fixed | The same evaluation showed 50% in its summary and 25% when compared with itself. I [traced it to a weighting bug](https://github.com/pydantic/pydantic-ai/issues/18979). The project’s [merged fix](https://github.com/pydantic/pydantic-ai/pull/19279) credits my diagnosis. |
| **Microsoft Waza**<br>Merged | I proposed tests for its release rule, and the project [accepted the issue](https://github.com/microsoft/waza/issues/1568). My [pull request](https://github.com/microsoft/waza/pull/1577) checks that an exact tie at the allowed loss passes and a result just outside it does not. It was merged on 30 December 2026. |
| **Inspect AI**<br>Merged | I added ARCI to its [list of extensions](https://github.com/UKGovernmentBEIS/inspect_ai/pull/6564). It was merged on 17 November 2026. |
| **τ²-Bench**<br>Test added, pull request open | In someone else’s pull request, I found [a case the new scoring tests missed](https://github.com/sierra-research/tau2-bench/pull/893#issuecomment-7952899074): an agent that buys too much mobile data. The author [reproduced it and added the test](https://github.com/sierra-research/tau2-bench/pull/893#issuecomment-7958198107). |
| **Ragas**<br>Pull request open | If one row has no score for a metric, the results can lose that metric or crash. My [fix with tests](https://github.com/vibrantlabsai/ragas/pull/3294) has been open since 21 December 2026. |
| **OpenHands**<br>My own comparison | This coding agent resolved 37 more SWE-bench issues in June than in April. I found that [all 37 came from 48 issues](showcase/EVIDENCE.md#where-did-37-more-resolved-issues-come-from) that the April run never submitted. On the other 452, the totals were equal. |

## Smaller tools of mine

- [Actseal](https://github.com/ajaysurya1221/actseal) measures how often a policy lets a model act, and how often those actions disagree with the right labels.
- [Dorian](https://github.com/ajaysurya1221/dorian) rechecks claims about code after the code changes.
- [Frontier Scout](https://github.com/ajaysurya1221/frontier-scout) checks whether an agent’s pull request stays inside the scope that the main branch declares.

More detail is in my [engineering notes](showcase/EVIDENCE.md). There are also two [recorded demos](showcase/README.md) from November 2026.

<sub>I use AI coding assistants. Employer code and customer data stay private.</sub>
