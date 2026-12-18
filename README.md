<div align="center">

# ⚖️ LegalCase-AI

**Turn a legal dispute into a timeline, a set of evidence and a draft you can review.**

A workspace for citizens and advocates working with selected Indian laws and judgments.

![React](https://img.shields.io/badge/React-TypeScript-164E88?style=flat-square&logo=react)
![FastAPI](https://img.shields.io/badge/Python-FastAPI-075E62?style=flat-square&logo=fastapi&logoColor=white)
![SQLite](https://img.shields.io/badge/Storage-SQLite-183754?style=flat-square&logo=sqlite)
![MiniLM](https://img.shields.io/badge/Explainable_AI-MiniLM-2454CD?style=flat-square)

[Example case](#example-case) · [Portals](#portals) · [Screenshots](#walkthrough) · [How it works](#how-it-works) · [Tech stack](#tech-stack) · [Quick start](#quick-start) · [Contribute](#contribute)

</div>

## 🏠 A ₹30,000 deposit and two different dates
<a name="example-case"></a>

> “I moved out of my Pune flat on 26 June. I returned the keys on 30 June, but my landlord says it was 10 July. I still haven’t received my ₹30,000 deposit.”

A tenant may have a rental agreement, a payment receipt and a long message thread. Which records support the tenant’s account? Where do they disagree? What should the tenant ask for next?

Here’s how LegalCase-AI handles this fictional example.

| What the records say | What the app shows |
| --- | --- |
| Monthly rent is ₹18,000. The deposit is ₹30,000. | Two amounts with separate purposes. |
| The tenant moved out on 26 June. | A move-out event, separate from returning the keys. |
| Two accounts give 30 June and 10 July for key return. | A **disputed date** with links to both accounts. |
| The tenant wants the deposit back. | A suggested next step and a rental-specific draft for review. |

The tenant can share selected records with an advocate. The advocate can inspect both dates, request a handover receipt and review what changes when it arrives.

<a name="portals"></a>
## 👥 Two ways to work on a case

| 🧑 Citizen portal | 💼 Advocate portal |
| --- | --- |
| **Describe the issue** in everyday language and review the extracted facts. | **Open a shared case** or start an independent matter from a description or document. |
| **Prepare evidence** with a checklist that distinguishes missing, partial and available records. | **Review each issue** against supporting evidence, conflicting records and gaps. |
| **Inspect documents** and jump from a finding to the original page or passage. | **Explore a mind map** of claims, documents and the relationships between them. |
| **Ask Legal Aid** a question and select relevant statements to start a case. | **Research a provision or judgment** and inspect the cited text. |
| **Choose a preferred outcome**, track next steps and review a draft. | **Prepare a notice, case brief or report** in Drafting Studio and export approved revisions. |

**Shared workspace** · A citizen chooses what to share. Once the advocate accepts, both can exchange messages, send files and track evidence requests. Adding a chat attachment to the case and sharing the resulting case document are separate actions.

<a name="walkthrough"></a>
## 📸 Website walkthrough

Follow the public entry point into either workspace. The pages below are presented in sidebar order; users can navigate between them freely.

```mermaid
flowchart TD
    H[Homepage] --> C[Citizen dashboard]
    H --> A[Advocate dashboard]
    C --> C1[My Cases / New Case]
    C --> C2[Legal Aid]
    C --> C3[Find an Advocate]
    C --> C4[Messages / Settings]
    A --> A1[My Cases / New Case]
    A --> A2[Client Requests]
    A --> A3[Messages]
    A --> A4[Legal Research / Drafting Studio]
    A --> A5[Settings]
    C3 -. Case sharing .-> A2
    C4 -. Communication .-> A3
```

<!-- Maintainer: place the 16 PNG files in docs/images/. Each image is initially commented out to avoid broken links. Remove the comment markers around each image as you add it. Use fictional data only. -->

### 🌐 Public Website

#### 01. Homepage

Discover the platform and choose a citizen or advocate workspace.

<!--
![Homepage — LegalCase-AI](docs/images/homepage.png)
-->

---

### 👤 Citizen Portal

#### 01. Dashboard

View case progress, recent activity and suggested next actions.

<!--
![Dashboard — LegalCase-AI](docs/images/citizen-dashboard.png)
-->

#### 02. My Cases

Review case facts, documents, evidence and progress.

<!--
![My Cases — LegalCase-AI](docs/images/citizen-my-cases.png)
-->

#### 03. New Case

Describe a dispute and begin intelligent case preparation.

<!--
![New Case — LegalCase-AI](docs/images/citizen-new-case.png)
-->

#### 04. Legal Aid

Ask legal questions and inspect source-linked guidance.

<!--
![Legal Aid — LegalCase-AI](docs/images/citizen-legal-aid.png)
-->

#### 05. Find an Advocate

Explore expertise-based advocate recommendations.

<!--
![Find an Advocate — LegalCase-AI](docs/images/citizen-find-advocate.png)
-->

#### 06. Messages

Communicate and exchange permitted case records.

<!--
![Messages — LegalCase-AI](docs/images/citizen-messages.png)
-->

#### 07. Settings

Manage profile and account preferences.

<!--
![Settings — LegalCase-AI](docs/images/citizen-settings.png)
-->

---

### ⚖️ Advocate Portal

#### 01. Dashboard

Review cases, client requests and professional tools.

<!--
![Dashboard — LegalCase-AI](docs/images/advocate-dashboard.png)
-->

#### 02. My Cases

Explore evidence analysis, investigation and interactive knowledge graphs.

<!--
![My Cases — LegalCase-AI](docs/images/advocate-my-cases.png)
-->

#### 03. New Case

Start an independent matter from a description or documents.

<!--
![New Case — LegalCase-AI](docs/images/advocate-new-case.png)
-->

#### 04. Client Requests

Review incoming requests and manage scoped case sharing.

<!--
![Client Requests — LegalCase-AI](docs/images/advocate-client-requests.png)
-->

#### 05. Messages

Communicate with clients and exchange authorized documents.

<!--
![Messages — LegalCase-AI](docs/images/advocate-messages.png)
-->

#### 06. Legal Research

Research registered legal sources with Hybrid RAG and explainable retrieval.

<!--
![Legal Research — LegalCase-AI](docs/images/advocate-legal-research.png)
-->

#### 07. Drafting Studio

Prepare, edit and review legal drafts for PDF or DOCX export.

<!--
![Drafting Studio — LegalCase-AI](docs/images/advocate-drafting-studio.png)
-->

#### 08. Settings

Manage professional profile, expertise and account preferences.

<!--
![Settings — LegalCase-AI](docs/images/advocate-settings.png)
-->

---

<a name="how-it-works"></a>
## 🔎 How it works

```mermaid
graph TD
    A[Case description and documents] --> B[Extract facts and dates]
    B --> C[Compare claims with evidence]
    C --> D[Timeline and evidence gaps]
    C --> E[Issue matrix and mind map]
    F[Legal question and case facts] --> G[Search legal knowledge base]
    G --> H[Answer with legal citations]
    D --> I[Review next steps and draft]
    E --> I
    H --> I
    I --> J[Approve and export documents]
```


**When a new document arrives**, the system checks which findings it affects. For example, a diagnostic report can change how a warranty denial is assessed. An earlier professional review stays available for reconsideration, and an affected report must be reviewed again before approved export.

### Why did the system show this result?

| Open this control | What you can check |
| --- | --- |
| **Overview → Why this classification?** | Which patterns matched the description and how removing a sentence affects the classification. |
| **Evidence Analysis → Why this finding?** | Which records support, contradict or qualify the claim, and what remains uncertain. |
| **Mind Map → Why are these connected?** | The relationship between a finding and its linked evidence. |
| **Investigation → What-if Analysis** | How changing one statement affects the category and extracted facts without editing the saved case. |
| **Legal Research → Explain this answer → Why this source?** | Which phrases increased or decreased the similarity between the question and a selected public passage. |

<details>
<summary><strong>🧠 Under the hood — search and explainable AI</strong></summary>

1. **BM25** ranks passages by keyword matches, useful for exact terms and section numbers.
2. **MiniLM** converts text into numerical vectors. Cosine similarity measures how closely a question matches a passage in meaning.
3. **Weighted reciprocal rank fusion** combines both ranked lists, giving semantic search twice the weight of keyword search.
4. **Permutation Shapley attribution** estimates each phrase’s contribution to one MiniLM similarity score by adding groups of words in different orders. It runs on demand.

A positive contribution means a phrase made that passage a closer semantic match. A negative contribution means it reduced the match. These values explain one similarity score. They do not measure legal correctness, explain the entire combined ranking or predict who will win.

</details>

<a name="tech-stack"></a>
## 🛠️ Tech stack

| Layer | Technologies | Role |
| --- | --- | --- |
| Web application | React, TypeScript, Vite, React Router, Tailwind CSS, Lucide | Citizen and advocate interfaces |
| Backend | Python, FastAPI, Uvicorn | Case workflows, permissions and APIs |
| Storage and access | SQLite, private file storage, JWT, Argon2id | Case records, documents, revocable sessions and password hashing |
| Legal search | BM25, MiniLM, ONNX Runtime, NumPy | Keyword and semantic retrieval over registered sources |
| Evidence graph | NetworkX, React Flow | Build and display relationships between claims and records |
| Explainability | Sampled Shapley values, sentence removal, what-if comparisons | Inspect source matches and classification changes |
| Document intake | PyMuPDF, Tesseract OCR, OOXML parsing | Extract text from PDFs, scans and Word files |
| Document exports | ReportLab, OOXML DOCX generation | PDF reports and editable Word documents |
| Optional AI service | Google Gemini | Order local guidance for approved fictional Legal Aid prompts with consent |
| Quality checks | pytest, ESLint, TypeScript, Chromium | Backend tests, code checks and browser workflows |

<a name="quick-start"></a>
## 🚀 Quick start

Clone the repository on **Windows**:

```powershell
git clone https://github.com/vijaygopale23/LegalCase-AI-new.git
cd LegalCase-AI-new
```

Then open PowerShell in the folder containing `setup.cmd` and `start.cmd`. Have Python, Node.js and npm available.

**1. Run the initial setup.**

```powershell
.\setup.cmd
```

**2. Start the application.**

```powershell
.\start.cmd
```

**3. Open [LegalCase-AI](http://127.0.0.1:5173)** and sign in. The frontend uses port `5173` and the API uses port `8000`. Keep the terminal open while using the app. Press `Ctrl+C` to stop it.

> [!TIP]
> **First demo** · Try the rental example above with fictional records. In Advocate Legal Research, ask “What does Section 39(1)(c) provide under the Consumer Protection Act, 2019?” Select a cited passage and choose **Calculate attribution**. This requires the registered legal collection and local MiniLM model files.

<details>
<summary><strong>🧪 Run the explainability tests</strong></summary>

From the repository root after setup, run

```powershell
.\.venv\Scripts\python.exe -m pytest backend/tests/test_xai.py -q
```

Model comparisons need the local corpus and MiniLM assets. See the [XAI evaluation guide](XAI_EVALUATION.md) for the method, sample results and limitations.

</details>

## 🔐 Privacy and scope

- **Legal coverage** comes from a selected local collection of Indian laws and judgments. Check the applicable version and any later developments before relying on a result.
- **Access** follows case ownership and sharing permissions. The academic advocate directory uses fictional profiles and is disabled in production.
- **AI processing** runs locally for advocate research and explainability. The optional Gemini workflow is restricted to explicitly confirmed fictional prompts.
- **Public demos** should use fictional records. Keep private documents, databases, credentials and API keys out of Git.

> [!IMPORTANT]
> LegalCase-AI is an academic project for case preparation and research. A qualified professional should review legal conclusions and drafts before use.

<a name="contribute"></a>
## 🤝 Open for contributions

Found a missed contradiction, a confusing explanation or a document that extracts incorrectly? Open an issue with a **fictional example**, the expected result and what happened.

To contribute code, fork the repository, create a feature branch and open a pull request. Include a focused test for logic changes or a before-and-after screenshot for interface changes.

Especially welcome are improvements to regional-language support, accessible navigation and legal source coverage with verifiable references.

---

<div align="center">

**Developed by Vijay Gopale**  
Full-stack developer · LegalCase-AI

</div>
