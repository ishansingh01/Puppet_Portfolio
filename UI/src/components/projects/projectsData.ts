export type VisualKind = 'rag' | 'mesh' | 'ledger' | 'threads';

export interface Project {
  id: string;
  title: string;
  category: string;
  summary: string;
  stack: string[];
  codeUrl: string;
  /** Optional second (solid) action. Omit to show only "View Code". */
  primaryAction?: { label: string; url: string };
  visual: VisualKind;
}

// Replace the URLs with your real repositories / demos.
export const projects: Project[] = [
  {
    id: 'devpilot',
    title: 'DevPilot',
    category: 'Spring AI • RAG',
    summary:
      'AI-powered code indexing and real-time chat backend. Repos are embedded into pgvector via GitHub OAuth, and answers stream back to the client over SSE.',
    stack: ['Java 21', 'Spring AI', 'PostgreSQL', 'pgvector', 'SSE', 'OAuth2'],
    codeUrl: 'https://github.com/',
    primaryAction: { label: 'Live Demo', url: '#' },
    visual: 'rag',
  },
  {
    id: 'airline',
    title: 'Distributed Airline Reservation System',
    category: 'Distributed Systems',
    summary:
      'Event-driven microservices behind Spring Cloud Gateway. Redis seat caching, Kafka event streaming, and Resilience4j circuit breakers.',
    stack: ['Spring Cloud', 'Eureka', 'Kafka', 'Redis', 'Resilience4j'],
    codeUrl: 'https://github.com/',
    primaryAction: { label: 'Architecture', url: '#' },
    visual: 'mesh',
  },
  {
    id: 'ledger',
    title: 'Idempotent Payment Ledger',
    category: 'Financial Backend',
    summary:
      'High-integrity payment engine with JPA pessimistic locking, Kafka message queues, and idempotent deduplication.',
    stack: ['Java 21', 'Spring Boot', 'Kafka', 'Redis', 'PostgreSQL'],
    codeUrl: 'https://github.com/',
    visual: 'ledger',
  },
  {
    id: 'http-server',
    title: 'Multithreaded HTTP Server',
    category: 'Concurrency',
    summary:
      'Custom Java ServerSocket & ThreadPoolExecutor HTTP server benchmarked with Apache JMeter under high concurrent loads.',
    stack: ['Java Core', 'Sockets', 'Concurrency', 'ThreadPool', 'JMeter'],
    codeUrl: 'https://github.com/',
    primaryAction: { label: 'Benchmarks', url: '#' },
    visual: 'threads',
  },
];
