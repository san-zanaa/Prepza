import { englishText, type CareerText } from "./catalog.ts"

export type Milestone = {
  title: CareerText
  topics: [CareerText, CareerText, CareerText]
  project: CareerText
}

export function curriculum(rows: string): Milestone[] {
  return rows
    .trim()
    .split("\n")
    .map((row) => {
      const [title, first, second, third, project] = row
        .split(";")
        .map(englishText)
      return { title, topics: [first, second, third], project }
    })
}

const technicalRoadmaps = {
  frontend: curriculum(`
Web foundations;Semantic HTML;Responsive CSS;Keyboard navigation;Build a campus event landing page
Browser interactions;JavaScript functions;DOM events;Form validation;Build an event registration form
Working with APIs;Modern JavaScript modules;Fetch and async states;Git workflow;Build an event list with loading and retry states
React interfaces;Components and props;State and hooks;Routing and filters;Build a searchable event dashboard
Next.js application;App Router;Server and Client Components;Data integration;Build an event details route backed by sample data
Release and portfolio;TypeScript props;Performance measurement;Deployment checks;Publish a responsive event site with a README
`),
  backend: curriculum(`
Server foundations;Node.js modules;HTTP semantics;Express routing;Build a book catalogue API
Relational modeling;SQL joins;Foreign keys;Transactions;Model books, members and loans
API contracts;Input validation;Pagination;Structured error responses;Add a searchable loan endpoint
Authentication and permissions;Session management;Role authorization;Credential handling;Separate librarian and borrower permissions
Reliability;Integration tests;Database constraints;Structured logging;Test two requests for the same available book
Production delivery;Migrations;Health checks;Rollback planning;Deploy a demonstration API and write a runbook
`),
  fullstack: curriculum(`
Web application foundations;HTML forms;JavaScript events;HTTP requests;Prototype a tutor search page
Client and API contracts;React state;Express routes;Schema validation;Connect tutor listings to a real endpoint
Database and booking;Relational modeling;SQL transactions;Concurrent booking rules;Prevent overlapping tutor bookings
Identity and permissions;Session lifecycle;Ownership checks;Accessible error recovery;Build separate student and tutor workflows
Integration and performance;End-to-end tests;Query indexes;Response caching;Test a booking from search to cancellation
Deployment and operations;Environment configuration;Database migrations;Monitoring and rollback;Release a demo with seeded data and a runbook
`),
  react: curriculum(`
React building blocks;JSX;Props and composition;List keys;Build a reusable study card list
State design;Controlled inputs;Derived state;Reducer actions;Build a study filter and editor
Async interfaces;Effect cleanup;Request states;Error recovery;Load tasks with retry and cancellation
Navigation and testing;Route parameters;Accessible forms;Interaction tests;Test an edit flow using the keyboard
Maintainability;Custom hooks;TypeScript unions;Context boundaries;Refactor shared planner behavior into hooks
Release and measurement;React Profiler;Bundle splitting;Regression checks;Publish the planner with measured improvements
`),
  next: curriculum(`
App Router foundations;File-based routes;Shared layouts;Dynamic parameters;Create directory and detail routes
Rendering boundaries;Server Components;Client Components;Streaming and Suspense;Add server-rendered results and an interactive filter
Data and caching;Fetch strategy;Cache invalidation;Error and loading files;Refresh scholarship entries after edits
Mutations and access;Server Actions;Route Handlers;Server-side authorization;Add a restricted scholarship editor
Search and accessibility;URL search parameters;Metadata;Keyboard interaction;Build shareable scholarship search results
Production delivery;Build inspection;Performance measurement;Deployment validation;Deploy and test the directory from a clean browser
`),
  mern: curriculum(`
JavaScript and HTTP;JavaScript modules;HTTP methods;Express middleware;Build a books listing endpoint
MongoDB documents;Document schemas;Embedding and references;Indexes;Model listings and seller profiles
React integration;React forms;Paginated queries;Loading and error states;Build filterable book browsing
Account workflows;Sessions;Ownership authorization;Server validation;Allow sellers to edit their own listings
Consistency and tests;Atomic updates;Aggregation pipelines;API integration tests;Test competing requests to reserve one listing
Release and maintenance;Environment settings;Seed data;Logging and health checks;Deploy a demo marketplace with sample users
`),
  flutter: curriculum(`
Dart and widgets;Dart types;Widget composition;Layout constraints;Build a daily expenses screen
Interaction and navigation;Stateful widgets;Form validation;Navigation routes;Add a validated expense form
Local data;Data models;Local persistence;Repository isolation;Save and retrieve expenses offline
Async and accessibility;Futures and streams;Async state;Semantics and text scale;Add useful loading and empty states
Quality on devices;Widget tests;Integration testing;Device profiling;Verify large text and offline edits on a device
Release preparation;App signing concepts;Release builds;Crash reproduction notes;Package the tracker and record a short demo
`),
}

export { technicalRoadmaps }
