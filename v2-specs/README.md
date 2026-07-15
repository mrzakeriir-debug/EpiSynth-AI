# EpiSynth AI v2: Contract-First Enterprise Architecture Spec

Welcome to the **EpiSynth AI v2 Blueprint and Specifications Repository**.

This directory contains the production-grade, contract-first specifications designed to migrate EpiSynth from a highly functional single-server workspace prototype to a distributed, multi-agent, event-driven, microservices architecture.

---

## 1. Modular Directory Structure

```
episynth-ai/
├── frontend/                     # React + Vite Client Workspace
│   ├── src/
│   │   ├── components/           # Modular UI widgets
│   │   ├── hooks/                # Custom React hooks (WS, Query)
│   │   └── types/                # Strict client domain models
│   └── Dockerfile
│
├── gateway/                      # API Gateway (Nginx / Kong)
│   └── nginx.conf                # Ingress path-routing guidelines
│
├── services/                     # Independent Microservices
│   ├── auth/                     # RBAC & Keycloak integrations
│   ├── projects/                 # Systematic review workspace metadata
│   ├── protocol/                 # PRISMA-P protocol generator service
│   ├── search/                   # Literature index retrieval adapters
│   ├── screening/                # Double-blind screen decision handlers
│   ├── pdf/                      # Async PDF ingestion & OCR service
│   ├── extraction/               # Variable extraction provenance mapping
│   ├── rob/                      # Cochrane Risk of Bias domains rater
│   ├── statistics/               # R server container executing metafor
│   └── reporting/                # GRADE Summary table writer
│
├── agents/                       # Decentralized Agent Core Engines
│   ├── coordinator/              # Consensus resolver & queue dispatcher
│   ├── search/                   # PICO to boolean conversion agent
│   ├── screening/                # Inclusion criteria evaluator agent
│   ├── extraction/               # Structural PDF clinical variable parser
│   ├── rob/                      # Cochrane risk rating reviewer
│   └── writing/                  # GRADE-certainty rating compiler
│
├── shared/                       # Shared packages (TS types, Event schemas)
├── database/                     # PostgreSQL DDL migrations & indexes
├── docker/                       # Deploy configurations (Docker Compose, K8s)
└── tests/                        # Integration and compliance test suites
```

---

## 2. File Directory Specs In This Folder

You can inspect the complete v2 specs in this folder:
- **`agent-contracts.json`**: Strict JSON schemas defining input/output boundaries for all specialized agents.
- **`database-schema.sql`**: Full PostgreSQL DDL supporting multi-tenancy, dual-reviewer screenings, extraction provenance, and pgvector embeddings.
- **`service-apis.json`**: OpenAPI (Swagger) specifications for the modular microservices endpoints.
- **`domain-events.json`**: JSON payloads detailing loosely coupled domain events (e.g., `StudyImported`, `PDFUploaded`).
- **`literature-adapters.ts`**: TypeScript interface and abstract model declarations for standard unified `LiteratureProvider` integration.
- **`workflow-engine.json`**: Stateful finite state machine transitions managing systematic review lifecycles.
- **`docker-compose.yml`**: Production compose script building and connecting services, pgvector, Redis queues, and Qdrant database.
