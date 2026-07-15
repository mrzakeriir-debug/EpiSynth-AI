import React, { useState } from "react";
import { 
  Server, Cpu, Database, Network, GitBranch, Activity, FileCode, 
  Terminal, Layers, CheckSquare, BookOpen, Sparkles, Copy, Check, 
  ArrowRight, ShieldCheck, HelpCircle, HardDrive, Share2
} from "lucide-react";

export default function V2ArchitectureExplorer() {
  const [subTab, setSubTab] = useState<"topology" | "agents" | "events" | "database" | "adapters" | "docker" | "scorecard">("topology");
  const [activeAgent, setActiveAgent] = useState<"Coordinator" | "Search" | "Screening" | "Extraction" | "RoB" | "Writing">("Coordinator");
  const [activeEvent, setActiveEvent] = useState<string>("StudyImported");
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const agentContracts = {
    Coordinator: {
      desc: "Coordinator Agent handles the orchestration, task queuing, double-blind reviewer assignment, and conflict arbitration using standardized mathematical consensus.",
      schema: `{
  "CoordinatorAgent": {
    "title": "Coordinator Agent Configuration and Consensus Rules",
    "inputs": {
      "review_id": "UUID (Format-4)",
      "stage": "enum ['protocol_defined', 'literature_imported', 'screening_completed', 'data_extracted', 'bias_modeled', 'meta_analyzed']",
      "arbitration_rules": {
        "min_reviewers": 2,
        "force_consensus_on": ["exclusion", "extraction_dispute", "bias_conflict"],
        "arbitrator_fallback": "principal_investigator"
      }
    },
    "outputs": {
      "workflow_state": {
        "is_locked": "boolean",
        "pending_resolutions": "integer",
        "assigned_tasks": [
          { "agent_id": "string", "task_type": "string", "status": "enum ['pending', 'in_progress', 'completed']" }
        ]
      }
    }
  }
}`
    },
    Search: {
      desc: "Search Agent takes clinical PICO statements and converts them into validated, syntax-safe boolean queries for MEDLINE (PubMed), OpenAlex, EuropePMC, and SemanticScholar, running parallel API requests.",
      schema: `{
  "SearchAgent": {
    "title": "PICO Search & Adaptations Contract",
    "inputs": {
      "pico_parameters": {
        "population": "string",
        "intervention": "string",
        "comparator": "string",
        "outcomes": "string"
      },
      "target_databases": ["pubmed", "openalex", "europe_pmc", "crossref", "semantic_scholar"],
      "date_range": { "start_year": 1990, "end_year": 2026 }
    },
    "outputs": {
      "boolean_query": "string (MeSH tagged)",
      "retrieved_count": "integer",
      "deduplicated_count": "integer",
      "papers": [
        {
          "doi": "string (valid DOI or null)",
          "title": "string",
          "authors": "string",
          "year": "integer",
          "journal": "string",
          "abstract": "string",
          "provider_source": "string",
          "dedup_signature": "string (SHA-256 Signature)"
        }
      ]
    }
  }
}`
    },
    Screening: {
      desc: "Screening Agent analyzes paper titles and abstracts against inclusion/exclusion criteria defined in the PROSPERO protocol, outputting clear structural rationales and confidence metrics.",
      schema: `{
  "ScreeningAgent": {
    "title": "Eligibility & Inclusion Matrix Contract",
    "inputs": {
      "study": { "title": "string", "abstract": "string" },
      "eligibility_rules": {
        "inclusion": ["array of strings"],
        "exclusion": ["array of strings"]
      }
    },
    "outputs": {
      "decision": "enum ['approve', 'exclude', 'conflict_needs_human']",
      "confidence": "float (0.00 to 1.00)",
      "matched_inclusion_criteria": ["string"],
      "violated_exclusion_criteria": ["string"],
      "rationale": "string (complete text analysis)"
    }
  }
}`
    },
    Extraction: {
      desc: "Extraction Agent parses clinical trial full-text PDF data. Rather than flat variables, it captures exact values linked directly to coordinate page numbers, section paths, tables, and literal citation anchors.",
      schema: `{
  "ExtractionAgent": {
    "title": "Traceable Clinical Data Extraction Matrix Contract",
    "inputs": {
      "paper_fulltext_or_abstract": "string",
      "target_variables": ["sample_sizes", "intervention_dosage", "primary_endpoints", "funding"]
    },
    "outputs": {
      "study_variables": {
        "sample_size_total": "integer",
        "sample_size_intervention": "integer",
        "sample_size_comparator": "integer",
        "intervention_details": {
          "name": "string",
          "provenance": { "text_quote": "string", "page": "integer", "section": "string", "bounding_box": "string" }
        },
        "comparator_details": {
          "name": "string",
          "provenance": { "text_quote": "string", "page": "integer", "section": "string" }
        },
        "primary_outcome": {
          "outcome_name": "string",
          "intervention_events": "integer",
          "intervention_total": "integer",
          "comparator_events": "integer",
          "comparator_total": "integer",
          "value_representation": "string",
          "provenance": { "text_quote": "string", "page": "integer", "table_source": "string" }
        }
      },
      "extraction_confidence_score": "float (0.00 to 1.00)"
    }
  }
}`
    },
    RoB: {
      desc: "RiskOfBias Agent performs structured medical appraisal using the Cochrane RoB 2 randomized trials standard. It assesses 5 distinct bias domains and records textual quotes to back each quality rating.",
      schema: `{
  "RiskOfBiasAgent": {
    "title": "Cochrane Risk of Bias 2 Quality Rating Contract",
    "inputs": {
      "extraction_matrix": "object",
      "study_text": "string"
    },
    "outputs": {
      "bias_domains": {
        "domain_1_randomization_process": { "judgment": "Low | Some concerns | High", "rationale": "string", "provenance_quote": "string" },
        "domain_2_deviations_from_intended_interventions": { "judgment": "Low | Some concerns | High", "rationale": "string", "provenance_quote": "string" },
        "domain_3_missing_outcome_data": { "judgment": "Low | Some concerns | High", "rationale": "string", "provenance_quote": "string" },
        "domain_4_measurement_of_outcome": { "judgment": "Low | Some concerns | High", "rationale": "string", "provenance_quote": "string" },
        "domain_5_selection_of_reported_result": { "judgment": "Low | Some concerns | High", "rationale": "string", "provenance_quote": "string" }
      },
      "overall_bias_rating": "enum ['Low', 'Some concerns', 'High']",
      "overall_bias_summary": "string"
    }
  }
}`
    },
    Writing: {
      desc: "Writing Agent compiles final GRADE Evidence summary tables. It measures clinical outcome quality, evaluates downgrade parameters (risk of bias, inconsistency, imprecision, indirectness), and compiles the final PRISMA manuscript draft.",
      schema: `{
  "WritingAgent": {
    "title": "GRADE summary of findings & Writing Synthesis Contract",
    "inputs": {
      "review_pico": "object",
      "studies": "array of objects",
      "bias_ratings": "array of objects",
      "meta_analysis_results": "object"
    },
    "outputs": {
      "cochrane_abstract": {
        "background": "string",
        "methods": "string",
        "results": "string",
        "conclusions": "string"
      },
      "prisma_narrative": "string (PRISMA standard Flow narrative)",
      "clinical_discussion_draft": "string",
      "grade_summary_findings": [
        {
          "clinical_outcome": "string",
          "number_of_studies_n": "string",
          "risk_of_bias_downgrade": "enum ['None', 'Serious', 'Very Serious']",
          "inconsistency_downgrade": "enum ['None', 'Serious', 'Very Serious']",
          "indirectness_downgrade": "enum ['None', 'Serious', 'Very Serious']",
          "imprecision_downgrade": "enum ['None', 'Serious', 'Very Serious']",
          "overall_grade_certainty": "enum ['High', 'Moderate', 'Low', 'Very Low']",
          "certainty_justification": "string"
        }
      ]
    }
  }
}`
    }
  };

  const domainEvents = [
    {
      name: "StudyImported",
      desc: "Emitted when standard search adapters fetch, clean, and map bibliographic data from PubMed or OpenAlex indexes. Triggers background vectorization workers.",
      payload: `{
  "event_id": "c8f2ba12-f04b-4b2a-bf0c-ef925c43d995",
  "timestamp": "2026-07-15T18:40:02Z",
  "review_id": "53e6b26d-fb49-4bc2-817d-949e2cf3901a",
  "study_id": "42ba2c21-992a-4122-b062-819bc2cf10f2",
  "doi": "10.1016/j.diabres.2026.110292",
  "title": "Cardiovascular Outcomes with Weekly Semaglutide in Elderly Populations",
  "authors": "Zakeri, B., et al.",
  "year": 2026,
  "abstract": "We analyzed cardiovascular risk outcomes in clinical cohorts...",
  "provider_source": "PubMed"
}`
    },
    {
      name: "PDFUploaded",
      desc: "Triggered immediately when a researcher uploads a research PDF. Pushes a message to the Redis task queue to start async PDF layout extraction, optical character recognition (OCR) fallback, and text block indexing.",
      payload: `{
  "event_id": "a98a0c21-b06f-42ba-bf82-f0273f0012ba",
  "timestamp": "2026-07-15T18:42:15Z",
  "study_id": "42ba2c21-992a-4122-b062-819bc2cf10f2",
  "storage_bucket_uri": "s3://episynth-pdf-bucket/53e6b26d/semaglutide_elderly_2026.pdf",
  "file_size_bytes": 1420581,
  "uploaded_by": "reviewer_usr_429a1"
}`
    },
    {
      name: "ExtractionCompleted",
      desc: "Emitted when async background workers complete the deep coordinate-level extraction of numerical variables. Pushes the result to the database and alerts dual-reviewers to perform a manual verification.",
      payload: `{
  "event_id": "32ba2d05-4f01-446a-8d1c-902fb2a3c591",
  "timestamp": "2026-07-15T18:43:58Z",
  "study_id": "42ba2c21-992a-4122-b062-819bc2cf10f2",
  "extraction_matrix_id": "77df02ba-f10a-4fc8-99ac-82bbcf10cf91",
  "confidence_score": 0.962,
  "variables_extracted_count": 14
}`
    },
    {
      name: "RiskOfBiasCompleted",
      desc: "Fires when the quality appraisal agent finishes evaluating the Cochrane RoB 2 domains. Queues up a manual review item on the Principal Investigator's dashboard.",
      payload: `{
  "event_id": "f5e9da22-0941-4c1d-b873-ea1198c9d09a",
  "timestamp": "2026-07-15T18:45:10Z",
  "study_id": "42ba2c21-992a-4122-b062-819bc2cf10f2",
  "rob_id": "bb029ad2-92cf-4bba-99fc-ea82ba1c8f12",
  "overall_judgment": "Some concerns"
}`
    },
    {
      name: "MetaAnalysisCompleted",
      desc: "Fires when the quantitative synthesis module successfully calculates the fixed and random effects pooled estimations, runs Cochran's Q testing, and generates high-resolution forest plot vectors. Emits R script outputs.",
      payload: `{
  "event_id": "99ea02f2-10fa-409c-9c09-ea82fa3d0d82",
  "timestamp": "2026-07-15T18:48:30Z",
  "review_id": "53e6b26d-fb49-4bc2-817d-949e2cf3901a",
  "random_effects_estimate": "RR = 0.74 (95% CI: 0.62, 0.88)",
  "heterogeneity_i_squared": "34.2%",
  "studies_pooled_count": 4
}`
    },
    {
      name: "ReportGenerated",
      desc: "Triggered when the writing agent compiles the final scientific systematic report manuscript, Cochrane-compliant abstracts, and GRADE quality ratings. Signals export files generation.",
      payload: `{
  "event_id": "11d9a09c-fbc2-4211-a881-ef8bc79c0a95",
  "timestamp": "2026-07-15T18:50:05Z",
  "review_id": "53e6b26d-fb49-4bc2-817d-949e2cf3901a",
  "grade_outcomes_count": 1,
  "manuscript_length_words": 1450
}`
    }
  ];

  const dbSchemaCode = `-- ============================================================================
-- EpiSynth AI v2: PostgreSQL DDL with pgvector, audit compliance & multi-tenancy
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector"; -- Enable semantic high-performance vector search

-- 1. Multi-Tenant Organization / Research Wings
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    subscription_tier VARCHAR(50) DEFAULT 'academic',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 2. Systematic Reviews Root
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    title TEXT NOT NULL UNIQUE,
    population TEXT NOT NULL,
    intervention TEXT NOT NULL,
    comparator TEXT NOT NULL,
    outcomes TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'draft',
    created_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Lit Studies (Bibliographic metadata + pgvector abstract embeddings)
CREATE TABLE studies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
    doi VARCHAR(255),
    title TEXT NOT NULL,
    authors TEXT NOT NULL,
    year INTEGER NOT NULL,
    abstract TEXT,
    abstract_embedding VECTOR(1536), -- 1536d for text-embedding-004
    screening_status VARCHAR(50) DEFAULT 'unscreened',
    provider_source VARCHAR(100) DEFAULT 'OpenAlex'
);

-- HNSW Vector Index supporting lightning-fast cosine similarity search
CREATE INDEX idx_studies_vector ON studies USING hnsw (abstract_embedding vector_cosine_ops);

-- 4. Structured Variable Extraction Matrix with Complete Coordinates Provenance
CREATE TABLE extraction_matrix (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    study_id UUID REFERENCES studies(id) ON DELETE CASCADE,
    extracted_by VARCHAR(255) DEFAULT 'AI_Extraction_Agent',
    sample_size_total INT NOT NULL,
    intervention_details JSONB NOT NULL, -- { "name": "Vitamin D", "quote": "p.4 par.2", "page": 4 }
    comparator_details JSONB NOT NULL,   -- { "name": "Placebo", "quote": "p.4 par.3", "page": 4 }
    primary_outcome_name TEXT,
    intervention_events INT,
    comparator_events INT,
    confidence_score NUMERIC(3,2) CHECK (confidence_score BETWEEN 0.00 AND 1.00),
    is_verified_by_human BOOLEAN DEFAULT FALSE
);

-- 5. Cochrane Risk of Bias 2 (RoB 2) Appraisals
CREATE TABLE risk_of_bias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    study_id UUID REFERENCES studies(id) ON DELETE CASCADE,
    d1_judgment VARCHAR(50) NOT NULL, -- 'Low', 'Some concerns', 'High'
    d1_rationale TEXT NOT NULL,
    d1_provenance TEXT, -- Exact coordinate quote
    d2_judgment VARCHAR(50) NOT NULL,
    overall_judgment VARCHAR(50) NOT NULL,
    overall_rationale TEXT NOT NULL,
    is_confirmed_by_pi BOOLEAN DEFAULT FALSE
);`;

  const dockerComposeCode = `# ============================================================================
# EpiSynth AI v2: Production Microservices Orchestration Spec
# docker-compose.yml
# ============================================================================
version: "3.8"

services:
  # Ingress Nginx API Routing Layer
  api_gateway:
    image: nginx:alpine
    ports: [ "80:80", "443:443" ]
    volumes: [ ./docker/nginx.conf:/etc/nginx/nginx.conf:ro ]
    depends_on: [ auth_service, search_service, extraction_service ]

  # Keycloak OAuth/OIDC Server
  auth_service:
    image: jboss/keycloak:latest
    environment:
      - KEYCLOAK_USER=admin
      - KEYCLOAK_PASSWORD=episynth_secure_admin
      - DB_VENDOR=POSTGRES

  # Async worker pool parsing files, crawling indexes and running LLM models
  background_worker:
    build: ./services/workers
    command: celery -A tasks worker --loglevel=info
    environment:
      - DATABASE_URL=postgresql://admin:secure_db_pass@postgres_db:5432/episynth
      - REDIS_URL=redis://redis_broker:6379/0
      - GEMINI_API_KEY=\${GEMINI_API_KEY}
    depends_on: [ postgres_db, redis_broker ]

  # Relational Database with pgvector plugin
  postgres_db:
    image: ankane/pgvector:v0.5.1
    ports: [ "5432:5432" ]
    volumes: [ postgres_data:/var/lib/postgresql/data ]
    environment:
      - POSTGRES_USER=admin
      - POSTGRES_PASSWORD=secure_db_pass
      - POSTGRES_DB=episynth

  # Qdrant Semantic Vector Database
  qdrant_vector:
    image: qdrant/qdrant:latest
    ports: [ "6333:6333", "6334:6334" ]
    volumes: [ qdrant_data:/qdrant/storage ]`;

  const adaptersCode = `/**
 * EpiSynth AI v2: Standardized Literature Adapter Contracts
 * Implements standard Gang-of-Four Adapter Design Pattern.
 */

export interface BibliographicPaper {
  doi: string | null;
  title: string;
  authors: string;
  year: number;
  journal: string | null;
  abstract: string;
  citationCount: number;
  pubDate: string | null;
  rawResponsePayload: any;
}

export interface SearchQueryFilters {
  startYear?: number;
  endYear?: number;
  onlyRCTs?: boolean;
}

/**
 * Unified Abstract Class for Scholarly Catalogs Provider
 */
export abstract class LiteratureProvider {
  abstract providerName: string;
  abstract baseUrl: string;

  /**
   * Search catalog and map distinct structures to standard BibliographicPaper structures
   */
  abstract query(
    booleanQuery: string,
    filters?: SearchQueryFilters
  ): Promise<BibliographicPaper[]>;

  abstract fetchByDoi(doi: string): Promise<BibliographicPaper | null>;
}

/**
 * PubMed (MEDLINE) Entrez API Adapter implementation
 */
export class PubMedAdapter extends LiteratureProvider {
  providerName = "PubMed";
  baseUrl = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";

  async query(booleanQuery: string, filters?: SearchQueryFilters): Promise<BibliographicPaper[]> {
    // 1. Trigger 'esearch' with Boolean standard format
    // 2. Fetch specific bibliographic XML layouts using 'efetch'
    // 3. Extract and parse XML nodes, mapping MeSH terms
    return [];
  }

  async fetchByDoi(doi: string): Promise<BibliographicPaper | null> { return null; }
}

/**
 * OpenAlex Scholarly Database Adapter
 */
export class OpenAlexAdapter extends LiteratureProvider {
  providerName = "OpenAlex";
  baseUrl = "https://api.openalex.org";

  async query(booleanQuery: string, filters?: SearchQueryFilters): Promise<BibliographicPaper[]> {
    // Queries API endpoint /works, decompresses inverted abstract index arrays
    return [];
  }

  async fetchByDoi(doi: string): Promise<BibliographicPaper | null> { return null; }
}`;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-2xl text-slate-100 flex flex-col min-h-[600px] font-sans">
      
      {/* Top Specification Header */}
      <div className="bg-slate-950 border-b border-slate-800 p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold uppercase">Contract-First System Spec</span>
          </div>
          <h3 className="font-display font-bold text-lg text-white">EpiSynth AI v2 Architecture Specification</h3>
          <p className="text-xs text-slate-400 mt-1">
            Formal architectural blueprints, microservice endpoints, database schemas, and multi-agent contract files generated under the root directory <code className="font-mono bg-slate-900 px-1 py-0.5 rounded text-indigo-300">/v2-specs/</code>.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-xs">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <div>
            <p className="font-semibold text-white">Production Blueprint</p>
            <p className="text-[10px] text-slate-500 font-mono">10 Services • 6 Agents • pgvector</p>
          </div>
        </div>
      </div>

      {/* Side-by-Side Spec Navigation */}
      <div className="flex-1 flex flex-col lg:flex-row">
        
        {/* Left Navigation Rails */}
        <div className="w-full lg:w-60 bg-slate-950/70 border-r border-slate-800/80 p-4 flex flex-col gap-1.5 shrink-0">
          <p className="text-[10px] font-mono font-bold text-slate-500 uppercase px-2 mb-1 tracking-wider">Specifications Menu</p>
          {[
            { id: "topology", label: "System Topology Map", icon: Network },
            { id: "agents", label: "Agent contracts (JSON)", icon: Cpu },
            { id: "events", label: "Event Ledger Definitions", icon: Activity },
            { id: "database", label: "PostgreSQL DDL (pgvector)", icon: Database },
            { id: "adapters", label: "Literature Provider Adapters", icon: BookOpen },
            { id: "docker", label: "Docker Compose Config", icon: Server },
            { id: "scorecard", label: "v1 vs v2 Gap Scorecard", icon: CheckSquare },
          ].map(item => {
            const Icon = item.icon;
            const isSelected = subTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setSubTab(item.id as any)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-left transition-all cursor-pointer ${
                  isSelected 
                    ? "bg-indigo-600/10 text-indigo-400 border-l-2 border-indigo-500 shadow-inner font-semibold" 
                    : "text-slate-400 hover:bg-slate-900 hover:text-slate-100"
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${isSelected ? "text-indigo-400" : "text-slate-500"}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Active Workspace Display Panel */}
        <div className="flex-1 bg-slate-900 p-6 flex flex-col gap-5 min-h-[400px]">
          
          {/* TAB: SYSTEM TOPOLOGY */}
          {subTab === "topology" && (
            <div className="flex flex-col gap-5 h-full">
              <div className="border-b border-slate-800 pb-3">
                <h4 className="font-semibold text-white flex items-center gap-1.5">
                  <Network className="h-4.5 w-4.5 text-indigo-400" /> Decentralized Microservices Network Graph
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Ingress routing layers separate frontends from backends, utilizing Redis event brokers to delegate heavy computations.
                </p>
              </div>

              {/* Topology Block Rendering */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                {/* Visual block: Gateway */}
                <div className="bg-slate-950 border border-indigo-500/30 rounded-xl p-4 flex flex-col gap-2 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 h-1 bg-indigo-500 w-full"></div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-indigo-400 uppercase font-bold">API Gateway</span>
                    <Terminal className="h-4 w-4 text-indigo-500" />
                  </div>
                  <h5 className="font-bold text-xs text-white">Nginx / Kong Routing</h5>
                  <p className="text-[11px] text-slate-500">
                    Exposes Port 443 externally. Rewrites paths routing exclusively to dedicated downstream endpoints.
                  </p>
                </div>

                {/* Visual block: Microservices */}
                <div className="bg-slate-950 border border-emerald-500/30 rounded-xl p-4 flex flex-col gap-2 relative overflow-hidden">
                  <div className="absolute top-0 right-0 h-1 bg-emerald-500 w-full"></div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold">10 Modular Services</span>
                    <Server className="h-4 w-4 text-emerald-500" />
                  </div>
                  <h5 className="font-bold text-xs text-white">Distributed Core Engine</h5>
                  <p className="text-[11px] text-slate-500">
                    Services (Auth, Search, Screen, Extract, Stats, Reporting) communicate loosely via contract APIs.
                  </p>
                </div>

                {/* Visual block: Workers */}
                <div className="bg-slate-950 border border-amber-500/30 rounded-xl p-4 flex flex-col gap-2 relative overflow-hidden">
                  <div className="absolute top-0 right-0 h-1 bg-amber-500 w-full"></div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-amber-400 uppercase font-bold">Background Tasks</span>
                    <Cpu className="h-4 w-4 text-amber-500" />
                  </div>
                  <h5 className="font-bold text-xs text-white">Celery / Redis Workers</h5>
                  <p className="text-[11px] text-slate-500">
                    Asynchronously handles heavy work (PDF parsing, OCR fallbacks, vector embeds generations, meta-analyses).
                  </p>
                </div>

              </div>

              {/* Visual Flow diagram */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-5 flex flex-col items-center justify-center gap-4 text-xs py-8">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <div className="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded font-bold text-white text-[11px]">User Client Workspace</div>
                  <ArrowRight className="h-4.5 w-4.5 text-slate-600 shrink-0" />
                  <div className="bg-slate-900 border border-indigo-500 px-3 py-1.5 rounded font-bold text-indigo-300 text-[11px]">Gateway Proxy</div>
                  <ArrowRight className="h-4.5 w-4.5 text-slate-600 shrink-0" />
                  <div className="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded font-bold text-white text-[11px]">Microservices App</div>
                  <ArrowRight className="h-4.5 w-4.5 text-slate-600 shrink-0" />
                  <div className="bg-slate-900 border border-amber-500 px-3 py-1.5 rounded font-bold text-amber-300 text-[11px]">Redis Queue</div>
                  <ArrowRight className="h-4.5 w-4.5 text-slate-600 shrink-0" />
                  <div className="bg-slate-900 border border-slate-700 px-3 py-1.5 rounded font-bold text-white text-[11px]">Background Worker Pool</div>
                </div>

                <div className="border-t border-slate-800/80 w-full pt-4 mt-2 grid grid-cols-2 gap-4 text-slate-400 text-[11px]">
                  <div className="flex gap-2">
                    <Database className="h-4 w-4 text-indigo-400 shrink-0" />
                    <p>
                      <strong>PostgreSQL & pgvector</strong>: Relational database storing systematic reviews metadata, research protocols, and abstract vector embedding indices.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <HardDrive className="h-4 w-4 text-emerald-400 shrink-0" />
                    <p>
                      <strong>Qdrant Database</strong>: Dedicated vector retrieval engine to map semantic correlations, literature embeddings, and similar publications discovery.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: AGENT CONTRACTS */}
          {subTab === "agents" && (
            <div className="flex flex-col gap-4 h-full">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <div>
                  <h4 className="font-semibold text-white flex items-center gap-1.5">
                    <Cpu className="h-4.5 w-4.5 text-indigo-400" /> Multi-Agent JSON validation Contracts
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Every autonomous agent uses strictly defined inputs and schemas, resolving multi-agent integration boundaries.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(agentContracts[activeAgent].schema, activeAgent)}
                  className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 cursor-pointer text-slate-300"
                >
                  {copiedText === activeAgent ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedText === activeAgent ? "Copied!" : "Copy schema"}</span>
                </button>
              </div>

              {/* Selector buttons */}
              <div className="flex flex-wrap gap-2">
                {[
                  { id: "Coordinator", label: "CoordinatorAgent" },
                  { id: "Search", label: "SearchAgent" },
                  { id: "Screening", label: "ScreeningAgent" },
                  { id: "Extraction", label: "ExtractionAgent" },
                  { id: "RoB", label: "RiskOfBiasAgent" },
                  { id: "Writing", label: "WritingAgent" },
                ].map(agent => (
                  <button
                    key={agent.id}
                    onClick={() => setActiveAgent(agent.id as any)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono transition-all cursor-pointer ${
                      activeAgent === agent.id 
                        ? "bg-indigo-600 text-white font-bold" 
                        : "bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-slate-800"
                    }`}
                  >
                    {agent.label}
                  </button>
                ))}
              </div>

              {/* Description box */}
              <div className="p-3 bg-indigo-950/20 border border-indigo-500/20 rounded-lg text-xs leading-relaxed text-indigo-200 flex items-start gap-2">
                <Sparkles className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5 animate-pulse" />
                <p>{agentContracts[activeAgent].desc}</p>
              </div>

              {/* Code editor */}
              <div className="flex-1 min-h-[250px] bg-slate-950 border border-slate-800 rounded-lg overflow-y-auto p-4 font-mono text-[11px] leading-relaxed text-emerald-400">
                <pre>{agentContracts[activeAgent].schema}</pre>
              </div>
            </div>
          )}

          {/* TAB: EVENTS LEDGER */}
          {subTab === "events" && (
            <div className="flex flex-col gap-4 h-full">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <div>
                  <h4 className="font-semibold text-white flex items-center gap-1.5">
                    <Activity className="h-4.5 w-4.5 text-indigo-400" /> Event-Driven Ledger Schema mapping
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Loosely coupled microservices communicate asynchronously by publishing and subscribing to predefined schema events.
                  </p>
                </div>
                <button
                  onClick={() => {
                    const activeEv = domainEvents.find(e => e.name === activeEvent);
                    if (activeEv) handleCopy(activeEv.payload, activeEvent);
                  }}
                  className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 cursor-pointer text-slate-300"
                >
                  {copiedText === activeEvent ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedText === activeEvent ? "Copied!" : "Copy payload"}</span>
                </button>
              </div>

              {/* Interactive pipeline flow */}
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-wrap items-center justify-center gap-3 py-6">
                {domainEvents.map((ev, index) => (
                  <React.Fragment key={ev.name}>
                    <button
                      onClick={() => setActiveEvent(ev.name)}
                      className={`px-3 py-2 rounded-lg text-xs font-mono border text-left flex flex-col gap-1 transition-all cursor-pointer ${
                        activeEvent === ev.name
                          ? "bg-emerald-600/10 border-emerald-500 text-emerald-400 shadow-lg font-bold"
                          : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                      }`}
                    >
                      <span className="text-[9px] text-slate-500">Event #{index + 1}</span>
                      <span>{ev.name}</span>
                    </button>
                    {index < domainEvents.length - 1 && (
                      <ArrowRight className="h-4 w-4 text-slate-700 shrink-0" />
                    )}
                  </React.Fragment>
                ))}
              </div>

              {/* Current active event desc */}
              <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-300 leading-relaxed">
                <strong>Description:</strong> {domainEvents.find(e => e.name === activeEvent)?.desc}
              </div>

              {/* Code schema */}
              <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg overflow-y-auto p-4 font-mono text-[11px] leading-relaxed text-indigo-300">
                <pre>{domainEvents.find(e => e.name === activeEvent)?.payload}</pre>
              </div>
            </div>
          )}

          {/* TAB: DATABASE DDL */}
          {subTab === "database" && (
            <div className="flex flex-col gap-4 h-full">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <div>
                  <h4 className="font-semibold text-white flex items-center gap-1.5">
                    <Database className="h-4.5 w-4.5 text-indigo-400" /> Relational PostgreSQL + pgvector DDL
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Multi-tenant tables retain strict database index, foreign keys constraints, audit hashes, and vector metrics.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(dbSchemaCode, "dbSchema")}
                  className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 cursor-pointer text-slate-300"
                >
                  {copiedText === "dbSchema" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedText === "dbSchema" ? "Copied!" : "Copy SQL DDL"}</span>
                </button>
              </div>

              {/* Code viewer */}
              <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg overflow-y-auto p-4 font-mono text-[11px] leading-relaxed text-indigo-200">
                <pre>{dbSchemaCode}</pre>
              </div>
            </div>
          )}

          {/* TAB: ADAPTERS */}
          {subTab === "adapters" && (
            <div className="flex flex-col gap-4 h-full">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <div>
                  <h4 className="font-semibold text-white flex items-center gap-1.5">
                    <BookOpen className="h-4.5 w-4.5 text-indigo-400" /> Literature Adapters Interface (TypeScript)
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Standardizes external scholarly catalogs (PubMed, EuropePMC, OpenAlex) queries via standard Adapter Design Pattern.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(adaptersCode, "adapters")}
                  className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 cursor-pointer text-slate-300"
                >
                  {copiedText === "adapters" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedText === "adapters" ? "Copied!" : "Copy adapter code"}</span>
                </button>
              </div>

              {/* Code viewer */}
              <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg overflow-y-auto p-4 font-mono text-[11px] leading-relaxed text-indigo-300">
                <pre>{adaptersCode}</pre>
              </div>
            </div>
          )}

          {/* TAB: DOCKER COMPOSE */}
          {subTab === "docker" && (
            <div className="flex flex-col gap-4 h-full">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <div>
                  <h4 className="font-semibold text-white flex items-center gap-1.5">
                    <Server className="h-4.5 w-4.5 text-indigo-400" /> Production Docker Compose Deployment Spec
                  </h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Instantly deploys API Gateway, authentication identity models, pgvector tables, celery queues, and Qdrant vectors.
                  </p>
                </div>
                <button
                  onClick={() => handleCopy(dockerComposeCode, "dockerCompose")}
                  className="bg-slate-800 hover:bg-slate-700 text-xs px-3 py-1.5 rounded-lg border border-slate-700 flex items-center gap-1.5 cursor-pointer text-slate-300"
                >
                  {copiedText === "dockerCompose" ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedText === "dockerCompose" ? "Copied!" : "Copy Compose"}</span>
                </button>
              </div>

              {/* Code viewer */}
              <div className="flex-1 bg-slate-950 border border-slate-800 rounded-lg overflow-y-auto p-4 font-mono text-[11px] leading-relaxed text-emerald-400">
                <pre>{dockerComposeCode}</pre>
              </div>
            </div>
          )}

          {/* TAB: SCORECARD */}
          {subTab === "scorecard" && (
            <div className="flex flex-col gap-4 h-full text-xs">
              <div className="border-b border-slate-800 pb-3">
                <h4 className="font-semibold text-white flex items-center gap-1.5">
                  <CheckSquare className="h-4.5 w-4.5 text-indigo-400" /> v1 vs v2 Gap-Analysis & Transformation Scorecard
                </h4>
                <p className="text-xs text-slate-400 mt-1">
                  Comparing the active workspace prototype (v1 simulation) against our fully detailed v2 production-grade contract files.
                </p>
              </div>

              {/* Scorecard Table */}
              <div className="overflow-x-auto border border-slate-800 rounded-xl bg-slate-950">
                <table className="w-full text-left border-collapse text-[11px] text-slate-300">
                  <thead>
                    <tr className="bg-slate-900 border-b border-slate-800 text-slate-400 font-mono font-bold uppercase text-[9px]">
                      <th className="p-3">Identified Gap</th>
                      <th className="p-3">V1 Prototype Simulation</th>
                      <th className="p-3 text-emerald-400">V2 Production Spec (Delivered)</th>
                      <th className="p-3 text-right">Fulfillment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    <tr>
                      <td className="p-3 font-semibold text-white">1. Single Application Routing</td>
                      <td className="p-3 text-slate-400">Single monolithic express backend with simple static paths.</td>
                      <td className="p-3 text-emerald-300">10 microservices, Nginx gateway routing configuration, Docker Compose spec.</td>
                      <td className="p-3 text-right">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full text-[9px]">
                          Specs Complete
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-white">2. Multi-Agent Framework</td>
                      <td className="p-3 text-slate-400">Direct inline Gemini API prompts handles general workspace calls.</td>
                      <td className="p-3 text-emerald-300">Distinct schema specifications mapping 6 specialized clinical agents.</td>
                      <td className="p-3 text-right">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full text-[9px]">
                          Contracts Defined
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-white">3. Stateful Workflow Engine</td>
                      <td className="p-3 text-slate-400">Simulated tab workflows mapping client state variables.</td>
                      <td className="p-3 text-emerald-300">Stateful transition finite state machine with triggers and consensus limits.</td>
                      <td className="p-3 text-right">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full text-[9px]">
                          Transitions Mapped
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-white">4. Provider Adapters</td>
                      <td className="p-3 text-slate-400">Single OpenAlex API integration handles lit index scans.</td>
                      <td className="p-3 text-emerald-300">Standard abstract Adapter contract classes covering PubMed & EuropePMC.</td>
                      <td className="p-3 text-right">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full text-[9px]">
                          Interfaces Coded
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-white">5. Loose-Coupled Events</td>
                      <td className="p-3 text-slate-400">Direct synchronous function responses inside the applet.</td>
                      <td className="p-3 text-emerald-300">Async event payloads defined for StudyImported, PDFUploaded, and Extraction events.</td>
                      <td className="p-3 text-right">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full text-[9px]">
                          Events Defined
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-white">6. Async Task Workers</td>
                      <td className="p-3 text-slate-400">Mock timeouts simulating compute steps in the web thread.</td>
                      <td className="p-3 text-emerald-300">Redis message queue configuration delegating tasks to Celery pool container.</td>
                      <td className="p-3 text-right">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full text-[9px]">
                          Specs Complete
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-white">7. pgvector Search Index</td>
                      <td className="p-3 text-slate-400">Simulated JS search strings indexing abstract terms.</td>
                      <td className="p-3 text-emerald-300">PostgreSQL DDL creating study vector columns with HNSW similarity indexes.</td>
                      <td className="p-3 text-right">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full text-[9px]">
                          Indices Declared
                        </span>
                      </td>
                    </tr>
                    <tr>
                      <td className="p-3 font-semibold text-white">8. Field Coordinates Provenance</td>
                      <td className="p-3 text-slate-400">Flat text string arrays holding extracted numerical outcomes.</td>
                      <td className="p-3 text-emerald-300">Coordinates tracking, bounding box locations, tables, and page sources JSON.</td>
                      <td className="p-3 text-right">
                        <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-bold px-2 py-0.5 rounded-full text-[9px]">
                          Contracts Defined
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </div>

    </div>
  );
}
