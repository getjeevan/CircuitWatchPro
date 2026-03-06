# Network Monitoring Application

## Overview

This is a full-stack network monitoring application designed to track and visualize the health and performance of network circuits. The application monitors Cisco routers and Meraki MX devices, collecting real-time metrics such as utilization, latency, packet loss, and traffic data. It provides a dashboard interface for network administrators to monitor circuit status, view alerts, and manage network devices.

The system is built as a modern web application with a React frontend and Express backend, using PostgreSQL for data persistence and WebSockets for real-time updates.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React with TypeScript for type-safe component development
- Vite as the build tool and development server
- Wouter for lightweight client-side routing
- TanStack Query (React Query) for server state management and API data fetching
- Shadcn UI component library built on Radix UI primitives for consistent, accessible components
- Tailwind CSS for utility-first styling with custom theme variables
- Recharts for data visualization and network traffic charts

**Design Patterns:**
- Component-based architecture with reusable UI components
- Custom hooks pattern for encapsulating data fetching logic (`use-api.ts`)
- Server state management through React Query with automatic refetching and caching
- WebSocket integration for real-time metric updates
- Form validation using React Hook Form with Zod schema validation

**Key Architectural Decisions:**
- Single-page application with client-side routing for smooth navigation
- Real-time updates via WebSocket connections to immediately reflect network changes
- Polling interval of 30 seconds for circuit and metric data to balance freshness with server load
- Toast notifications for user feedback on actions

### Backend Architecture

**Technology Stack:**
- Node.js with Express.js for the REST API server
- TypeScript with ESM modules for modern JavaScript features
- Drizzle ORM for type-safe database operations
- Neon serverless PostgreSQL with WebSocket support
- WebSocket Server (ws) for real-time client communication

**API Design:**
- RESTful endpoints following resource-based conventions
- CRUD operations for circuits: GET /api/circuits, POST /api/circuits, PATCH /api/circuits/:id, DELETE /api/circuits/:id
- Metric endpoints: GET /api/metrics/latest, GET /api/metrics/history, GET /api/circuits/:id/metrics
- Alert endpoints: GET /api/alerts (active alerts only), POST /api/alerts/:id/resolve
- JSON request/response format with Zod schema validation
- Error handling with appropriate HTTP status codes

**Key Architectural Decisions:**
- Polling service runs every 30 seconds to collect metrics from all configured circuits
- WebSocket broadcasting for real-time updates to all connected clients when new metrics arrive
- Database schema uses UUID primary keys with cascade delete for referential integrity
- Metrics stored with timestamps for historical analysis and trending
- Alerts track circuit health issues with severity levels (Critical, Warning, Info)

### Data Storage

**Database Schema:**
- **circuits table**: Stores network device configuration including name, location, device type (Cisco Router/Meraki MX), IP address, bandwidth, and SNMP/Meraki credentials
- **metrics table**: Time-series data for circuit performance including utilization percentage, inbound/outbound traffic (bytes), latency (ms), packet loss percentage, and status
- **alerts table**: Active and resolved alerts with severity, message, timestamps, and resolution tracking

**ORM Configuration:**
- Drizzle ORM provides type-safe queries with automatic TypeScript inference
- Database migrations managed through drizzle-kit with schema located in `shared/schema.ts`
- Neon serverless PostgreSQL configured with WebSocket support for serverless deployments
- Connection pooling through @neondatabase/serverless for efficient resource usage

### External Dependencies

**Third-Party Services:**
- **Neon Database**: Serverless PostgreSQL database with WebSocket support for scalable data storage
- **SNMP (Planned)**: For monitoring Cisco routers - credentials stored but polling implementation pending
- **Meraki API (Planned)**: For monitoring Meraki MX devices - network ID and device serial stored but integration pending

**Key Libraries:**
- **Radix UI**: Accessible, unstyled UI primitives for building the component library
- **Recharts**: Charting library for visualizing network traffic and metrics over time
- **React Hook Form + Zod**: Form handling with runtime schema validation
- **date-fns**: Date manipulation and formatting for timestamps
- **Lucide React**: Icon library for consistent iconography

**Development Tools:**
- **Vite plugins**: Runtime error modal, cartographer for development insights, dev banner
- **Tailwind CSS v4**: Latest version with new @import syntax and CSS variables for theming
- **TypeScript**: Strict type checking with path aliases for cleaner imports
- **ESBuild**: Fast bundling for production builds

**Monitoring Approach:**
The application is designed to support multiple monitoring protocols:
- SNMP polling for traditional Cisco routers (credentials stored in circuits table)
- Meraki API integration for cloud-managed devices (network ID and serial stored)
- Generic polling service structure allows for extensibility to other device types
- Real-time alerting based on configurable thresholds for utilization, latency, and packet loss

### AI Assistant
- Read-only AI assistant at `/ai-assistant` powered by OpenAI (GPT-4o) via `OPENAI_API_KEY` secret
- Backend module: `server/ai-assistant.ts` gathers live network context and sends to OpenAI
- API endpoint: `POST /api/ai/chat` accepts `{ message, history }` and returns `{ response }`
- Frontend: Chat interface with quick prompts for top talkers, health reports, alerts, capacity planning
- Strictly read-only: no write operations allowed; enforced at both prompt and API level
- Inline markdown formatting (bold, code) rendered safely without dangerouslySetInnerHTML

### Dashboard Widgets
- Top 10 High Utilized Circuits widget (`client/src/components/top-utilized-circuits.tsx`) replaces the previous Network Traffic Overview chart
- Shows ranked circuits by utilization with color-coded progress bars and status badges

### Share Report Feature
- Shareable performance reports at `/report/:token` accessible without authentication
- Backend: `reports` table stores point-in-time snapshots with unique share tokens
- API endpoints: POST /api/reports (create), GET /api/reports (list), GET /api/reports/:token (view), DELETE /api/reports/:id
- Frontend: ShareReportDialog component on dashboard with circuit selection, title, description, expiration options
- Report view page: Professional layout with summary stats, circuit performance table, active alerts, print support
- Report history management: view, copy link, delete past reports

### Top Talkers Feature
- Top Talkers dialog in circuit details for Meraki MX devices (`client/src/components/top-talkers-dialog.tsx`)
- API endpoints: GET /api/circuits/:id/top-talkers, GET /api/networks/:networkId/top-talkers
- Timespan selection: 1h, 4h, 24h, 7d, 30d
- AI assistant includes top talkers data from top 3 Meraki circuits in context