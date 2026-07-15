-- ============================================================================
-- EpiSynth AI v2 Database Schema Specification
-- Production PostgreSQL DDL with pgvector, audit compliance & multi-tenancy
-- ============================================================================

-- Enable modern PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "vector"; -- Support semantic literature embeddings

-- 1. Multi-Tenant Organization / Research Wings
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    subscription_tier VARCHAR(50) DEFAULT 'academic', -- 'academic', 'enterprise_clinical', 'gov_regulatory'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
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
    status VARCHAR(50) DEFAULT 'draft', -- 'draft', 'in_progress', 'completed', 'archived'
    created_by VARCHAR(255) NOT NULL, -- Keycloak / Firebase UUID matching Human User
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reviews_org ON reviews(org_id);
CREATE INDEX idx_reviews_status ON reviews(status);

-- 3. PRISMA-P & PROSPERO Pre-Registered Protocols
CREATE TABLE protocols (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
    registration_id VARCHAR(100) UNIQUE, -- e.g., PROSPERO CRD4202612345
    objectives TEXT NOT NULL,
    rationale TEXT NOT NULL,
    inclusion_criteria JSONB NOT NULL, -- Array of rules, validated by Coordinator
    exclusion_criteria JSONB NOT NULL, -- Array of rules, validated by Coordinator
    search_strategy_medline TEXT NOT NULL,
    screening_instructions TEXT NOT NULL,
    bias_methodology VARCHAR(100) DEFAULT 'Cochrane RoB 2',
    is_approved_by_pi BOOLEAN DEFAULT FALSE,
    approved_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_protocols_review ON protocols(review_id);

-- 4. Literature Repository (Bibliographic metadata & pgvector)
CREATE TABLE studies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
    doi VARCHAR(255),
    title TEXT NOT NULL,
    authors TEXT NOT NULL,
    year INTEGER NOT NULL,
    journal VARCHAR(255),
    abstract TEXT,
    abstract_embedding VECTOR(1536), -- 1536 dimensions for text-embedding-004 / text-embedding-ada-002
    screening_status VARCHAR(50) DEFAULT 'unscreened', -- 'unscreened', 'approved_dual', 'excluded_dual', 'conflict_arbitration'
    exclusion_reason VARCHAR(255),
    citation_count INTEGER DEFAULT 0,
    provider_source VARCHAR(100) DEFAULT 'OpenAlex', -- 'PubMed', 'EuropePMC', 'OpenAlex', 'Crossref'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_studies_review_screening ON studies(review_id, screening_status);
CREATE INDEX idx_studies_doi ON studies(doi);

-- Enable Cosine Distance index for 1536-dimensional vectors (HNSW or IVFFlat)
CREATE INDEX idx_studies_vector ON studies USING hnsw (abstract_embedding vector_cosine_ops);

-- 5. Human-in-the-Loop Dual Screening Decisions
CREATE TABLE screening_decisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    study_id UUID REFERENCES studies(id) ON DELETE CASCADE,
    reviewer_id VARCHAR(255) NOT NULL, -- User ID or 'AI_Screening_Agent'
    is_ai BOOLEAN DEFAULT FALSE,
    decision VARCHAR(50) NOT NULL, -- 'approve', 'exclude'
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE UNIQUE INDEX idx_screening_pair ON screening_decisions(study_id, reviewer_id);

-- 6. Structured Variable Extraction Matrix (with complete field provenance)
CREATE TABLE extraction_matrix (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    study_id UUID REFERENCES studies(id) ON DELETE CASCADE,
    extracted_by VARCHAR(255) DEFAULT 'AI_Extraction_Agent',
    
    -- Numerical cohorts
    sample_size_total INT NOT NULL,
    sample_size_intervention INT,
    sample_size_comparator INT,
    
    -- Extracted variables with full metadata tracking provenance
    intervention_details JSONB NOT NULL, -- { "name": "Vitamin D", "quote": "p.4 par.2", "page": 4 }
    comparator_details JSONB NOT NULL,   -- { "name": "Placebo", "quote": "p.4 par.3", "page": 4 }
    
    -- Outcome metrics
    primary_outcome_name TEXT,
    intervention_events INT,
    intervention_total_n INT,
    comparator_events INT,
    comparator_total_n INT,
    effect_estimate_reported JSONB, -- { "value": "HR 0.74", "provenance": "Table 2" }
    
    -- Verification metrics
    confidence_score NUMERIC(3,2) CHECK (confidence_score BETWEEN 0.00 AND 1.00),
    is_verified_by_human BOOLEAN DEFAULT FALSE,
    verified_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_extraction_study ON extraction_matrix(study_id);

-- 7. Cochrane Risk of Bias (RoB 2) Quality Appraisals
CREATE TABLE risk_of_bias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    study_id UUID REFERENCES studies(id) ON DELETE CASCADE,
    appraised_by VARCHAR(255) DEFAULT 'AI_RiskOfBias_Agent',
    
    -- Domain 1: Randomization process
    d1_judgment VARCHAR(50) NOT NULL, -- 'Low', 'Some concerns', 'High'
    d1_rationale TEXT NOT NULL,
    d1_provenance TEXT,
    
    -- Domain 2: Deviations from intended interventions
    d2_judgment VARCHAR(50) NOT NULL,
    d2_rationale TEXT NOT NULL,
    d2_provenance TEXT,
    
    -- Domain 3: Missing outcome data
    d3_judgment VARCHAR(50) NOT NULL,
    d3_rationale TEXT NOT NULL,
    d3_provenance TEXT,
    
    -- Domain 4: Measurement of outcome
    d4_judgment VARCHAR(50) NOT NULL,
    d4_rationale TEXT NOT NULL,
    d4_provenance TEXT,
    
    -- Domain 5: Selection of reported result
    d5_judgment VARCHAR(50) NOT NULL,
    d5_rationale TEXT NOT NULL,
    d5_provenance TEXT,
    
    -- Overall assessment
    overall_judgment VARCHAR(50) NOT NULL,
    overall_rationale TEXT NOT NULL,
    
    is_confirmed_by_pi BOOLEAN DEFAULT FALSE,
    confirmed_by VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_rob_study ON risk_of_bias(study_id);

-- 8. Event-Driven Audit Logs (Immutable Ledger)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    review_id UUID REFERENCES reviews(id) ON DELETE CASCADE,
    actor_id VARCHAR(255) NOT NULL, -- user_id or agent_id
    action_type VARCHAR(100) NOT NULL, -- e.g. 'SCREENING_DECISION', 'ROB_CONFIRMED'
    entity_name VARCHAR(100) NOT NULL, -- e.g. 'risk_of_bias'
    entity_id UUID NOT NULL,
    previous_state JSONB,
    current_state JSONB,
    state_sha256 CHAR(64) NOT NULL, -- SHA-256 hash verifying data integrity
    ip_address VARCHAR(45),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_review ON audit_logs(review_id);
CREATE INDEX idx_audit_timestamp ON audit_logs(timestamp);
