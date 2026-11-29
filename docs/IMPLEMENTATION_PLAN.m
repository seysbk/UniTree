# UniTree — Implementation Plan

## Development Philosophy

Development must follow clearly defined phases.

Each phase must be completed and tested before moving to the next.

Do not attempt to build the entire application in one implementation.

The priority is a simple, functional application with a correct N-ary Tree implementation.

---

# PHASE 1: Project Setup and Architecture

### Objectives

Establish the project structure and configure the frontend and backend.

### Frontend

- Initialize React using Vite.
- Configure Tailwind CSS.
- Install and configure React Router.
- Establish the frontend directory structure.
- Configure environment variables.
- Create the basic application layout.

### Backend

- Initialize Django.
- Install Django REST Framework.
- Configure PostgreSQL.
- Create one main academic application.
- Configure environment variables.
- Configure CORS for the React frontend.
- Create a basic health-check endpoint.

### Expected result

Both frontend and backend should run independently.

The frontend should communicate with the backend successfully.

Do not begin advanced UI development during this phase.

---

# PHASE 2: N-ary Tree Implementation

This is the most academically important phase.

### Objectives

Implement and test the custom N-ary Tree independently of Django and React.

### Required classes

TreeNode

NaryTree

### Required operations

- Node creation.
- Root initialization.
- Insertion.
- Searching by ID.
- Searching by name.
- Deletion.
- Updating.
- Preorder traversal.
- Postorder traversal.
- Level-order traversal.
- Path retrieval.
- Node counting.
- Subtree retrieval.

### Validation

Implement configurable parent-child rules.

Ensure that:
- A university is a root node.
- A node cannot have multiple parents.
- A node cannot be its own parent.
- Invalid academic relationships are rejected.
- Duplicate sibling names are rejected.
- The root cannot be deleted through normal node deletion.
- Cycles cannot be introduced.
- Courses cannot contain children.

### Testing

Write independent unit tests for the tree.

Test both successful and unsuccessful operations.

### Expected result

A fully functional N-ary Tree that can be tested independently without React or Django.

Do not proceed until the tree operations work correctly.

---

# PHASE 3: Django Models and Persistence

### Objectives

Connect the tree implementation to PostgreSQL.

### Tasks

1. Create the AcademicNode model.
2. Implement the self-referencing parent relationship.
3. Add node metadata.
4. Create and apply database migrations.
5. Implement database retrieval.
6. Implement tree reconstruction from database records.
7. Implement persistence services for tree modifications.
8. Use transactions for multi-record changes.

### Important

The database must not replace the custom tree implementation.

When retrieving a university, the backend should reconstruct its N-ary Tree.

When performing operations, the custom tree should handle the actual logic before the results are persisted.

### Expected result

Academic nodes can be stored, retrieved and reconstructed as a working N-ary Tree.

---

# PHASE 4: REST API Development

### Objectives

Expose the required functionality through Django REST Framework.

### Public endpoints

- List universities.
- Retrieve university details.
- Retrieve complete hierarchy.
- Retrieve node details.
- Retrieve node paths.
- Retrieve node children.
- Search academic information.
- Retrieve tree statistics.

### Administrative endpoints

- Create academic nodes.
- Update academic nodes.
- Delete academic nodes.
- Authenticate administrators.
- End administrator sessions.

### Requirements

- Public endpoints must not require authentication.
- Write endpoints must require administrator privileges.
- Validate all incoming data.
- Return understandable error messages.
- Use appropriate HTTP status codes.
- Prevent unauthorized modifications.

### Expected result

The frontend should be able to retrieve and manage academic information through the API.

---

# PHASE 5: Frontend Design and Implementation

### Objectives

Build the actual UniTree interface.

Prioritize usability, readability and a professional visual identity.

### Pages

1. Home page.
2. University directory.
3. University hierarchy explorer.
4. Programme explorer.
5. Course details.
6. Administrator login.
7. Administration dashboard.

### Components

- Navigation.
- University selector.
- Hierarchy tree.
- Tree node.
- Breadcrumb navigation.
- Search bar.
- Course information panel.
- Academic level selector.
- Semester selector.
- Add/edit node forms.
- Confirmation dialogs.
- Loading indicators.
- Empty states.
- Error messages.

### Design requirements

Use Tailwind CSS.

Maintain a consistent design system.

Avoid unnecessary animations and decorative elements.

The hierarchy must remain easy to navigate, including when several branches are expanded.

### Expected result

A complete responsive frontend with realistic sample data retrieved from the backend.

---

# PHASE 6: Administration and Tree Operations

### Objectives

Connect the frontend management interface to the custom tree operations.

### Functionality

Administrators should be able to:

- Add academic units.
- Edit academic units.
- Delete academic units.
- Add programmes.
- Add academic levels.
- Add semesters.
- Add courses.
- Search for existing nodes.

The available node types should depend on the selected parent.

The interface must display validation errors returned by the backend.

Changes should appear in the hierarchy immediately after successful operations.

### Expected result

The complete academic structure can be managed without modifying source code.

---

# PHASE 7: Testing and Refinement

### Objectives

Verify the correctness of the complete application.

### Tree testing

Verify:
- Insertion.
- Deletion.
- Searching.
- Traversal.
- Path retrieval.
- Invalid operations.
- Parent-child relationships.

### Backend testing

Verify:
- Database persistence.
- Tree reconstruction.
- API responses.
- Authentication.
- Authorization.
- Error handling.

### Frontend testing

Verify:
- Navigation.
- Hierarchy expansion.
- Searching.
- Programme exploration.
- Course details.
- Administration.
- Responsive behaviour.
- Loading and error states.

### Integration testing

Perform the following scenario:

1. Create a university.
2. Add a college.
3. Add a school.
4. Add a department.
5. Add a programme.
6. Add Level 100.
7. Add Semester 1.
8. Add a course.
9. Refresh the browser.
10. Confirm that all information remains available.
11. Open the application on another browser or device.
12. Confirm that the same information is available.
13. Search for the course.
14. Display its complete academic path.
15. Delete the course and verify its removal.

### Expected result

A working application with persistent data and correctly implemented tree operations.

---

# PHASE 8: Deployment and Presentation Preparation

### Deployment

Frontend:
- Deploy to Vercel.

Backend:
- Deploy to Render.

Database:
- Use Neon PostgreSQL.

Configure all production environment variables.

Verify that public browsing and administrative operations work after deployment.

### Academic presentation preparation

Prepare explanations for:

1. What a tree data structure is.
2. Why an N-ary Tree was selected.
3. How the tree is represented.
4. How nodes are connected.
5. How insertion works.
6. How deletion works.
7. How searching works.
8. How traversal works.
9. How the database stores the hierarchy.
10. How the tree is reconstructed from database records.
11. Time and space complexity of the operations.

The presentation should demonstrate actual operations through the application.

---

## Completion Criteria

UniTree is considered complete when:

- A user can browse universities without signing in.
- Multiple universities can have independent academic structures.
- Different hierarchy configurations are supported.
- Programmes contain levels.
- Levels contain semesters.
- Semesters contain courses.
- Administrators can manage academic information.
- All changes are saved in PostgreSQL.
- The custom N-ary Tree handles the required operations.
- Tree operations are independently tested.
- The UI clearly demonstrates the hierarchy.
- The application works across different devices.
- The project can be explained and defended academically.