# EpiSynth AI Platform: Professional Architecture Specification
**Enterprise-Grade AI-Powered Systematic Review Platform for Healthcare & Medical Research**

---

## 1. System Philosophy & Bounded Contexts

EpiSynth is designed using **Domain-Driven Design (DDD)** and **Clean Architecture** principles to support medical researchers, healthcare administrators, statisticians, and clinical evidence groups. It enforces strict compliance with international standards: **PRISMA 2020, Cochrane Handbook, GRADE, RoB 2, ROBINS-I, and QUADAS-2**.

### Bounded Contexts
```
               ┌──────────────────────────────────────────────────┐
               │              EPISYNTH COORDINATOR                │
               │         (Consensus, Workflow Engine)             │
               └───────┬───────────────────────────┬──────────────┘
                       │                           │
         ┌─────────────▼─────────────┐       ┌─────▼─────────────────────┐
         │     EVIDENCE RETRIEVAL    │       │     STUDY APPRAISAL       │
         │  (PubMed, OpenAlex, PMC)  │       │ (RoB 2, Extraction, GRADE)│
         └───────────────────────────┘       └───────────────────────────┘
```

1. **Protocol Context (PRISMA-P & PROSPERO)**: Formulates research objectives, registers PICO criteria (Population, Intervention, Comparator, Outcomes), and defines standard eligibility bounds.
2. **Evidence Retrieval Context**: Connects to medical catalogs (PubMed, Europe PMC, OpenAlex, Crossref) via unified abstract interfaces, performing boolean searches, deduplication, and initial title screening.
3. **Data Extraction & appraisal Context**: Processes clinical trials (including PDF structure detection, OCR fallbacks, table parses), extracts variable fields with traceability, and generates risk of bias judgments (Cochrane RoB 2).
4. **Statistical Synthesis Context**: Manages quantitative meta-analysis, calculates effect estimates, runs R (`metafor`, `meta`) scripts, and tracks funnel/forest plot outputs.
5. **Report Generation Context (GRADE & Writing)**: Synthesizes structured abstracts, PRISMA narratives, clinical discussions, and GRADE evidence summary profiles.

---

## 2. Relational Database Schema & PostgreSQL Domain Model
The database is structured in PostgreSQL (incorporating `pgvector` for semantic literature embeddings). Tables maintain auditability and data trace provenance.

```
┌─────────────────┐       ┌──────────────────┐       ┌─────────────────┐
│     reviews     ├──────►│    protocols     ├──────►│     studies     │
│ (ID, Title, PICO)│       │ (Objectives, RoB)│       │ (Title, Abstract│
└────────┬────────┘       └──────────────────┘       └────────┬────────┘
         │                                                    │
         ├────────────────────────────────────────────────────┼──────────────────┐
         ▼                                                    ▼                  ▼
┌──────────────────┐                                 ┌─────────────────┐┌─────────────────┐
│  extraction_data │                                 │  risk_of_bias   ││   audit_logs    │
│ (StudyID, PICO)  │                                 │ (RoB 2 Domains) ││ (Actions, Hash) │
└──────────────────┘                                 └─────────────────┘└─────────────────┘
```

### PostgreSQL Schemas (SQLAlchemy / Drizzle Models Represented)

#### 1. Reviews & Protocols
* **`reviews`**: Core entity containing the systematic review.
  * `id` (UUID, Primary Key)
  * `title` (VARCHAR, Unique)
  * `population` (TEXT), `intervention` (TEXT), `comparator` (TEXT), `outcomes` (TEXT)
  * `created_at` (TIMESTAMP), `updated_at` (TIMESTAMP)
* **`protocols`**: Register pre-planned review methodologies.
  * `id` (UUID, Primary Key)
  * `review_id` (UUID, Foreign Key -> `reviews.id`)
  * `registration_id` (VARCHAR, e.g., PROSPERO #)
  * `inclusion_criteria` (JSONB), `exclusion_criteria` (JSONB)
  * `search_strategy` (TEXT), `screening_rules` (TEXT)

#### 2. Lit Studies & Extraction Matrix
* **`studies`**: Retains bibliographic and abstract data.
  * `id` (UUID, Primary Key)
  * `review_id` (UUID, Foreign Key -> `reviews.id`)
  * `title` (TEXT), `authors` (TEXT), `year` (INTEGER), `journal` (VARCHAR), `doi` (VARCHAR)
  * `abstract` (TEXT), `study_design` (VARCHAR)
  * `abstract_vector` (VECTOR(1536)) - Support semantic search
  * `screening_status` (VARCHAR: 'undecided', 'approved', 'excluded')
* **`extraction_matrix`**: Traceable clinical variable extracts.
  * `id` (UUID, Primary Key)
  * `study_id` (UUID, Foreign Key -> `studies.id`)
  * `sample_size_total` (INTEGER), `sample_size_i` (INTEGER), `sample_size_c` (INTEGER)
  * `intervention_details` (JSONB: {name: "", quote: ""})
  * `comparator_details` (JSONB: {name: "", quote: ""})
  * `outcome_effect_size` (JSONB: {name: "", value: "", quote: ""})
  * `confidence_score` (NUMERIC)

#### 3. Cochrane Appraisal, Synthesis, & Audit Logging
* **`risk_of_bias`**: Evaluates study quality via Cochrane domains.
  * `id` (UUID, Primary Key)
  * `study_id` (UUID, Foreign Key -> `studies.id`)
  * `domain_1_judgment` (VARCHAR), `domain_1_rationale` (TEXT)
  * `domain_2_judgment` (VARCHAR), `domain_2_rationale` (TEXT)
  * `domain_3_judgment` (VARCHAR), `domain_3_rationale` (TEXT)
  * `domain_4_judgment` (VARCHAR), `domain_4_rationale` (TEXT)
  * `domain_5_judgment` (VARCHAR), `domain_5_rationale` (TEXT)
  * `overall_judgment` (VARCHAR), `overall_rationale` (TEXT)
  * `human_confirmed_by` (VARCHAR), `confirmed_at` (TIMESTAMP)
* **`meta_analyses`**: Tracks reproducible pooling parameters and outputs.
  * `id` (UUID, Primary Key)
  * `review_id` (UUID, Foreign Key -> `reviews.id`)
  * `fixed_effect_estimate` (VARCHAR), `random_effects_estimate` (VARCHAR)
  * `heterogeneity_metrics` (VARCHAR), `r_script` (TEXT)
* **`audit_logs`**: Immutable, append-only logs for tracking AI-assisted actions.
  * `id` (UUID, Primary Key)
  * `review_id` (UUID, Foreign Key -> `reviews.id`)
  * `agent_name` (VARCHAR), `action_type` (VARCHAR), `message` (TEXT)
  * `previous_state_hash` (VARCHAR), `current_state_hash` (VARCHAR)
  * `timestamp` (TIMESTAMP)

---

## 3. Multi-Agent Orchestration & JSON Contracts
EpiSynth's AI capabilities are powered by **11 Specialized agents**. Communication between agents uses strictly validated, structured JSON schemas.

### Core Contracts (JSON Schema Spec Examples)

#### 1. Protocol Agent Contract
* **Input**: Research Question, clinical PICO variables.
* **Output Schema**:
  ```json
  {
    "title": "string",
    "registrationID": "string",
    "rationale": "string",
    "objectives": "string",
    "eligibilityCriteria": {
      "inclusion": ["string"],
      "exclusion": ["string"]
    },
    "searchStrategy": "string",
    "screeningMethod": "string",
    "riskOfBiasAssessment": "string"
  }
  ```

#### 2. Data Extraction Agent Contract
* **Input**: Trial article Title, Abstract/Full-text PDF.
* **Output Schema**:
  ```json
  {
    "studyID": "string",
    "sampleSize": {
      "interventionGroup": "integer",
      "comparatorGroup": "integer",
      "total": "integer",
      "quote": "string"
    },
    "intervention": { "name": "string", "quote": "string" },
    "comparator": { "name": "string", "quote": "string" },
    "primaryOutcome": { "name": "string", "value": "string", "quote": "string" },
    "funding": { "source": "string", "quote": "string" },
    "confidenceScore": "number"
  }
  ```

#### 3. Risk of Bias Agent Contract (Cochrane RoB 2)
* **Input**: Study parameters and methodology abstract.
* **Output Schema**:
  ```json
  {
    "domain1": { "judgment": "Low | Some concerns | High", "rationale": "string" },
    "domain2": { "judgment": "Low | Some concerns | High", "rationale": "string" },
    "domain3": { "judgment": "Low | Some concerns | High", "rationale": "string" },
    "domain4": { "judgment": "Low | Some concerns | High", "rationale": "string" },
    "domain5": { "judgment": "Low | Some concerns | High", "rationale": "string" },
    "overallJudgment": "Low | Some concerns | High",
    "overallRationale": "string"
  }
  ```

#### 4. Meta-Analysis Agent Contract
* **Input**: Tabular trials event data and outcomes.
* **Output Schema**:
  ```json
  {
    "topic": "string",
    "fixedEffectEstimate": "string",
    "randomEffectsEstimate": "string",
    "heterogeneity": "string",
    "interpretation": "string",
    "forestPlotData": [
      { "studyID": "string", "effectSize": "number", "lowerCI": "number", "upperCI": "number" }
    ],
    "rScript": "string"
  }
  ```

---

## 4. Literature Source Adapters & Integration Architecture
Integration with diverse external catalogs uses a clean **Adapter Design Pattern**.

```
                           ┌───────────────────┐
                           │ Database Adapter  │
                           │    (Interface)    │
                           └─────────┬─────────┘
                                     │
           ┌─────────────────────────┼─────────────────────────┐
           ▼                         ▼                         ▼
  ┌─────────────────┐       ┌─────────────────┐       ┌─────────────────┐
  │ PubMed Adapter  │       │ OpenAlex Adapter│       │ Crossref Adapter│
  │  (HTTP / Entrez)│       │     (JSON)      │       │     (JSON)      │
  └─────────────────┘       └─────────────────┘       └─────────────────┘
```

* **PubMed Adapter**: Queries Entrez e-utilities API, performing term mappings and downloading XML bibliographic details.
* **OpenAlex Adapter**: Connects to the rich open scholarly index, retrieving metadata, inverted abstracts, citations, and journal rankings.
* **Europe PMC Adapter**: Integrates with PMC's web search endpoint, retrieving full open-access XMLs and PDFs for deeper data extraction.
* **Crossref Adapter**: Maps DOIs to register robust cross-citations.

---

## 5. Security & Human-in-the-Loop Workflow Rules

1. **Role-Based Access Control (RBAC)**:
   * **Administrator**: Platform administration, credentials configuration.
   * **Principal Investigator (PI)**: Authorizes protocols, signs off final reviews, confirms Risk of Bias judgments.
   * **Reviewer**: Performs dual-reviewer screening, resolves extracted variable disputes.
   * **Statistician**: Audits generated meta-analysis calculations and adjusts R models.
2. **AI Action Accountability**:
   * AI-generated judgments (e.g. Risk of Bias, extraction metrics) are flagged as **"Proposed by AI"** and require explicit human-reviewer verification or adjustment.
   * System records audit logs including timestamp, reviewer ID, action type, previous values, and SHA-256 state hashes.
3. **Data Security**:
   * Encrypt secrets (e.g. external catalog API tokens) in environment storage.
   * Run server-side proxy routes (`/api/*`) for all LLM operations to prevent API keys from leaking to client browsers.

---

## 6. Implementation Stages & Modules

To successfully deliver this system, we propose a modular, step-by-step implementation:

* **Module 1**: Core Cockpit Workspace, Environment Configurations, and Full-Stack Express Server (COMPLETE).
* **Module 2**: Domain Models, Relational Drizzle Schema, and PostgreSQL Migrations.
* **Module 3**: JWT authentication, Role-Based Access Control (RBAC) and Audit Logging.
* **Module 4**: Unified Literature Adapter APIs (PubMed, EuropePMC, OpenAlex integration).
* **Module 5**: PDF Extraction Pipeline with Section Segmentation and Provenance Tracing.
* **Module 6**: Multi-Agent Core Engine & JSON schemas validations (Coordinator, Protocol, Extraction, Bias, Meta-Analysis, Writing).
* **Module 7**: GRADE Summary Table Generator & Export pipeline (Structured PDF/Markdown).
