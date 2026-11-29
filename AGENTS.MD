# UniTree — Agent Instructions

## 1. Project Overview

UniTree is a web-based University Academic Structure and Course Explorer.

The application uses a custom N-ary Tree data structure to represent university academic hierarchies.

The application allows users to explore:

- Universities
- Colleges
- Faculties
- Schools
- Departments
- Academic Programmes
- Academic Levels (L100, L200, L300, L400, etc.)
- Semesters
- Courses

Administrators can create, edit and delete academic structures through the interface.

All data must be stored persistently in a central PostgreSQL database.

Students and visitors must be able to browse academic information without signing in.

This is primarily an academic Data Structures project. The implementation and demonstration of the N-ary Tree are more important than introducing sophisticated application features.

## 2. Technology Stack

### Frontend
- React
- JavaScript (not TypeScript)
- Vite
- Tailwind CSS
- React Router

### Backend
- Python
- Django
- Django REST Framework

### Database
- PostgreSQL
- Neon for hosted database storage

### Deployment
- Vercel (frontend)
- Render (backend)

Do not introduce additional frameworks or libraries without a clear technical reason.

Avoid unnecessary dependencies.

## 3. Core Development Principles

### 3.1 Tree Implementation Comes First

The N-ary Tree must be implemented manually.

Do not use:
- Tree libraries that implement the underlying data structure.
- ORM relationships as a replacement for the custom tree implementation.
- Nested React components as a substitute for an actual tree.
- Third-party packages for insertion, deletion, searching or traversal.

The custom tree implementation must be independently testable.

### 3.2 Separate Responsibilities

Maintain a clear separation between:

1. Tree implementation.
2. Database persistence.
3. API endpoints.
4. React interface.

The tree implementation must not depend on Django or React.

Django is responsible for API routing, validation, authentication and database persistence.

React is responsible for rendering the interface and communicating with the API.

### 3.3 Keep Django Minimal

Do not turn Django into a large enterprise backend.

The backend should provide only what is required:

- Academic node storage.
- REST API endpoints.
- Tree reconstruction.
- Tree operation coordination.
- Data validation.
- Basic administrator authentication.
- Persistent database operations.

Avoid unnecessary applications, abstractions, services and dependencies.

### 3.4 Dynamic Academic Structures

Never hardcode actual universities, departments, programmes or courses into application logic.

Academic information must be manageable through the administration interface.

The application must support multiple universities, each with its own independent tree.

Different universities may have different organizational structures.

A faculty, college or school must not be compulsory where it does not exist.

### 3.5 Persistent Data

All academic information must be stored in PostgreSQL.

Do not use LocalStorage as the primary database.

LocalStorage may be used for temporary interface preferences only.

Data must remain available after:
- Browser refresh.
- Browser closure.
- Access from another device.
- Deployment updates.

## 4. Development Workflow

Before modifying existing code:

1. Inspect the existing project structure.
2. Read all project documentation.
3. Understand the current implementation.
4. Identify existing functionality.
5. Avoid replacing working code unnecessarily.

Implement features incrementally.

After every major implementation:

- Test the functionality.
- Check for regressions.
- Verify that the frontend and backend communicate correctly.
- Update documentation where necessary.

Do not implement multiple unrelated features in one large change.

Do not silently change the agreed architecture.

If an architectural change becomes necessary, explain the reason before proceeding.

## 5. Code Quality

Write readable, beginner-understandable code.

Prefer straightforward implementations over clever abstractions.

Use meaningful variable and function names.

Add comments where they help explain:
- Tree algorithms.
- Recursive operations.
- Database reconstruction.
- Complex validation.

Avoid excessive comments that simply restate obvious code.

Do not create unnecessary files or duplicate components.

## 6. UI and Design Requirements

The application must have a professional, polished and purposeful design.

Avoid generic AI-generated dashboard aesthetics.

Do not use:
- Excessive gradients.
- Unnecessary glassmorphism.
- Excessive rounded cards.
- Random decorative icons.
- Excessive animations.
- Oversized statistics cards without purpose.
- Generic dashboard layouts copied without consideration of the application.

The design should feel like a professional university academic directory.

Use:
- Clear information hierarchy.
- Thoughtful spacing.
- Consistent typography.
- Restrained colours.
- Subtle borders and shadows.
- Functional navigation.
- Meaningful empty states.
- Clear loading and error states.
- Responsive layouts.

Tailwind CSS must be used consistently.

Avoid mixing large amounts of inline styling with Tailwind classes.

Create reusable components where appropriate.

The interface must prioritize the hierarchy explorer and academic information.

## 7. Scope Restrictions

Do not introduce the following unless explicitly requested:

- Student registration.
- Course registration.
- Examination management.
- Student results.
- Fee payment.
- Attendance management.
- Lecturer management.
- Messaging.
- Notifications.
- Learning management functionality.

UniTree is an academic structure and course exploration system, not a complete university management system.

## 8. Testing Requirements

The custom N-ary Tree must have independent tests covering:

- Node creation.
- Root creation.
- Insertion.
- Searching.
- Deletion.
- Subtree deletion.
- Parent-child relationships.
- Preorder traversal.
- Postorder traversal.
- Level-order traversal.
- Path retrieval.
- Invalid insertion.
- Empty tree handling.

API tests must cover:
- Creating academic nodes.
- Retrieving university structures.
- Updating nodes.
- Deleting nodes.
- Invalid parent-child relationships.
- Public read access.
- Restricted administrative write access.

Frontend tests must verify the main user interactions.

## 9. Important Final Instruction

Do not sacrifice the simplicity of the project for unnecessary features.

The most important deliverable is a working application that demonstrates a genuine N-ary Tree implementation through a functional user interface.

Every major design and architectural decision must support that objective.