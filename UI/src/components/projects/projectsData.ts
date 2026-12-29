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
      'GitHub-aware AI assistant backend with Spring AI and pgvector. Syncs repos via OAuth, indexes code for RAG, and streams chat over SSE.',
    stack: ['Java 21', 'Spring AI', 'PostgreSQL', 'pgvector', 'SSE', 'OAuth2'],
    codeUrl: 'https://github.com/ishansingh01/DevPilot_Backend.git',
    primaryAction: { label: 'Live Demo', url: 'https://git-devpilot.netlify.app/' },
    visual: 'rag',
  },
    {
    id: 'ecomm',
    title: 'BuyVera Ecomm',
    category: 'Spring Boot • JWT • Rest API',
    summary:
      'RESTful e-commerce API built with Spring Boot, Spring Security, and MySQL featuring stateless JWT RBAC, catalog CRUD, and order placement.',
    stack: ['Java 21', 'Spring Booy', 'Spring JPA', 'MySQL', 'JWT'],
    codeUrl: 'https://github.com/ishansingh01/EcommerceBackend.git',
    primaryAction: { label: 'Live Demo', url: 'https://buyvera.netlify.app/' },
    visual: 'rag',
  },
  {
    id: 'travellingWebsite',
    title: 'Ishan Travel',
    category: 'HTML, CSS',
    summary:
      'Responsive travel landing page crafted with semantic HTML and custom CSS, highlighting curated destinations, tour packages, and contact sections.',
    stack: ['Java 21', 'Spring AI', 'PostgreSQL', 'pgvector', 'SSE', 'OAuth2'],
    codeUrl: 'https://github.com/ishansingh01/Travelling_Website.git',
    primaryAction: { label: 'Live Demo', url: 'https://ishantravel.netlify.app/' },
    visual: 'rag',
  },
  {
    id: 'ledger',
    title: 'Idempotent Payment Ledger',
    category: 'Financial Backend',
    summary:
      'Resilient Spring Boot payment ledger enforcing idempotent transactions via DB unique constraints and pessimistic write locks on H2 wallets.',
    stack: ['Java 21', 'Spring Boot', 'Kafka', 'Redis', 'PostgreSQL'],
    codeUrl: 'https://github.com/ishansingh01/IdempotentPayment.git',
    visual: 'ledger',
  },
  {   id: 'CarGarageBillingSystem',
    title: 'Invoice Management System',
    category: 'Java LLD',
    summary:
      'Console-based Java application modeled with OOP to track customers, vehicles, garage services, and itemized billing invoices.',
    stack: ['Java Core', 'Sockets', 'Concurrency', 'ThreadPool', 'JMeter'],
    codeUrl: 'https://github.com/ishansingh01/CarGarageBillingSystem.git',
    primaryAction: { label: 'Benchmarks', url: '#' },
    visual: 'threads',
  },
  {
    id: 'http-server',
    title: 'Multithreaded HTTP Server',
    category: 'Concurrency',
    summary:
      'Custom Java ServerSocket HTTP server comparing single-threaded and ThreadPoolExecutor concurrency, benchmarked under load with Apache JMeter.',
    stack: ['Java Core', 'Sockets', 'Concurrency', 'ThreadPool', 'JMeter'],
    codeUrl: 'https://github.com/ishansingh01/Multithreaded-HTTP-Server.git',
    primaryAction: { label: 'Benchmarks', url: '#' },
    visual: 'threads',
  },
];
