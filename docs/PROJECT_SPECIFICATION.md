# UniTree
## University Academic Structure and Course Explorer

### 1. Project Overview

UniTree is a web-based application designed to demonstrate the practical implementation of an N-ary Tree data structure.

The application represents the organizational and academic structure of universities through a hierarchical arrangement of nodes.

It allows visitors to explore university structures, academic departments, programmes, academic levels, semesters and courses.

Administrators can create, update and delete academic information through an administration interface.

All information is stored in a central PostgreSQL database, making it accessible to users across different devices.

The project is primarily intended to demonstrate the practical application of tree data structures, including node representation, insertion, deletion, searching and traversal.

### 2. Project Objectives

The main objectives are:

1. Implement a custom N-ary Tree data structure.
2. Represent university academic structures using parent-child relationships.
3. Support multiple universities with independent academic trees.
4. Allow different universities to have different organizational structures.
5. Support academic programmes containing levels, semesters and courses.
6. Provide a graphical interface for exploring the hierarchy.
7. Allow administrators to manage academic information dynamically.
8. Store academic information persistently in PostgreSQL.
9. Demonstrate fundamental tree operations through the interface.

### 3. Academic Hierarchy

Each university must have its own independent tree.

The university represents the root node.

The supported node types are:

- University
- College
- Faculty
- School
- Department
- Programme
- Level
- Semester
- Course

A typical academic structure may look like this:

University
|
|-- College of Science
|   |
|   |-- School of Computing
|   |   |
|   |   |-- Department of Computer Science
|   |       |
|   |       |-- BSc Computer Science
|   |           |
|   |           |-- Level 100
|   |           |   |
|   |           |   |-- Semester 1
|   |           |   |   |-- Introduction to Computing
|   |           |   |   |-- Mathematics I
|   |           |   |
|   |           |   |-- Semester 2
|   |           |
|   |           |-- Level 200
|   |               |
|   |               |-- Semester 1
|   |               |-- Semester 2
|
|-- Faculty of Business
    |
    |-- Department of Accounting

This is an example, not a mandatory hierarchy.

### 4. Flexible Hierarchical Structure

The system must not assume that every university follows the same organizational structure.

For example:

University A:
- University
  - Faculty
    - Department
      - Programme

University B:
- University
  - College
    - School
      - Department
        - Programme

University C:
- University
  - Department
    - Programme

All three structures must be supported.

Organizational units such as faculties, colleges and schools are optional.

The application must not automatically create missing organizational units.

### 5. Parent-Child Validation

The application should use configurable parent-child rules.

Initial suggested relationships:

| Parent | Allowed children |
|---|---|
| University | College, Faculty, School, Department |
| College | Faculty, School, Department |
| Faculty | College, School, Department |
| School | Department |
| Department | Programme |
| Programme | Level |
| Level | Semester |
| Semester | Course |
| Course | None |

These rules should be maintained separately from the tree implementation.

The application should reject invalid relationships with understandable error messages.

For example:
- A course cannot be inserted directly under a university.
- A programme cannot be inserted under a semester.
- A course cannot contain another course.

The validation configuration should be extensible if different institutional structures require additional relationships.

### 6. Programme Structure

Every academic programme may contain multiple academic levels.

Examples:
- Level 100
- Level 200
- Level 300
- Level 400

Each level may contain:
- Semester 1
- Semester 2

Each semester contains individual courses.

Example:

BSc Computer Science
|
|-- Level 100
|   |-- Semester 1
|   |   |-- CSC 101 - Introduction to Computing
|   |   |-- MATH 101 - Mathematics I
|   |
|   |-- Semester 2
|       |-- CSC 102 - Programming I
|
|-- Level 200
    |-- Semester 1
    |   |-- CSC 201 - Data Structures
    |   |-- CSC 203 - Database Systems
    |
    |-- Semester 2

Programmes may contain different numbers of levels.

The application must not assume that every programme has exactly four levels or exactly two semesters.

### 7. Course Information

Each course should support the following information:

- Course code.
- Course title.
- Credit hours.
- Course description.
- Course category (Core or Elective).

Example:

Course Code: CSC 201
Course Title: Data Structures
Credit Hours: 3
Category: Core

Course information should be displayed when a visitor selects a course.

For this project, the same course may have separate tree nodes under different programmes, even when the course code and details are identical.

This preserves the strict parent-child structure of the N-ary Tree.

### 8. N-ary Tree Implementation

The N-ary Tree must be implemented manually.

Each node should contain:

- Unique identifier.
- Name.
- Node type.
- Parent reference.
- Collection of child references.
- Relevant optional metadata.

Conceptual JavaScript representation:

class TreeNode {
    constructor(name, type, metadata = {}) {
        this.id = crypto.randomUUID();
        this.name = name;
        this.type = type;
        this.metadata = metadata;
        this.parent = null;
        this.children = [];
    }
}

The tree should be managed by a separate NaryTree class.

Required operations:

#### 8.1 Insertion

insertNode(parentId, nodeData)

Requirements:
- Locate the parent.
- Verify that the parent exists.
- Validate the proposed parent-child relationship.
- Prevent duplicate sibling entries.
- Create the new node.
- Assign the correct parent reference.
- Attach the node to the parent's children.

#### 8.2 Searching

searchNode(nodeId)

Search for a node by its unique identifier.

A name-based search should also be supported.

Searching should use tree traversal rather than directly querying the database for the result.

#### 8.3 Deletion

deleteNode(nodeId)

Requirements:
- Locate the target node.
- Prevent deletion of the university root.
- Remove the node from its parent's children.
- Ensure its descendants are also removed from persistent storage.
- Maintain valid parent-child references.

#### 8.4 Updating

updateNode(nodeId, updatedData)

Allow supported node information to be modified without breaking its position in the tree.

#### 8.5 Traversal

Implement:

- Preorder traversal.
- Postorder traversal.
- Level-order traversal.

#### 8.6 Path Retrieval

findPath(nodeId)

Return the sequence of nodes from the university root to the selected node.

Example:

University
> College of Science
> School of Computing
> Computer Science
> BSc Computer Science
> Level 200
> Semester 1
> Data Structures

#### 8.7 Statistics

Support counting:
- Total colleges.
- Total faculties.
- Total schools.
- Total departments.
- Total programmes.
- Total levels.
- Total semesters.
- Total courses.

All statistics should be calculated from the tree.

### 9. Database Design

Use PostgreSQL for persistent storage.

The recommended database design uses an adjacency-list representation.

Create an AcademicNode model with:

- id: Primary key.
- name: Node name.
- node_type: Academic node type.
- parent: Nullable self-referencing foreign key.
- metadata: JSONField for optional type-specific information.
- created_at.
- updated_at.

The University node has no parent.

Every other node references its immediate parent.

A database example:

| ID | Name | Type | Parent ID |
|---|---|---|---|
| 1 | University A | University | NULL |
| 2 | College of Science | College | 1 |
| 3 | School of Computing | School | 2 |
| 4 | Computer Science | Department | 3 |
| 5 | BSc Computer Science | Programme | 4 |
| 6 | Level 100 | Level | 5 |
| 7 | Semester 1 | Semester | 6 |
| 8 | Data Structures | Course | 7 |

Use the database to store and retrieve nodes.

Do not use database queries as a replacement for the custom tree algorithms.

### 10. Database and Tree Synchronization

The database is the persistent storage layer.

The custom N-ary Tree is the application-level data structure.

When retrieving a university:
1. Retrieve its academic node records.
2. Reconstruct the tree using the custom N-ary Tree implementation.
3. Return the required structure through the API.

When modifying the tree:
1. Load the relevant tree.
2. Perform the requested operation using the custom tree.
3. Validate the result.
4. Persist the changes using Django.
5. Return the updated result.

Use database transactions for operations that modify multiple records.

The database must not be treated as the implementation of the N-ary Tree.

### 11. Backend Responsibilities

Django must remain minimal.

Use one main Django application for academic data.

Required responsibilities:

- Store academic nodes.
- Retrieve academic nodes.
- Coordinate tree reconstruction.
- Coordinate tree operations.
- Validate API requests.
- Persist tree changes.
- Provide public read endpoints.
- Protect administrative write endpoints.

Do not introduce unnecessary backend applications.

### 12. API Requirements

Suggested API endpoints:

PUBLIC ENDPOINTS

GET /api/universities/

Retrieve available universities.

GET /api/universities/{id}/

Retrieve university information.

GET /api/universities/{id}/tree/

Retrieve the complete academic hierarchy.

GET /api/nodes/{id}/

Retrieve a specific academic node.

GET /api/nodes/{id}/path/

Retrieve the path from the root to a node.

GET /api/nodes/{id}/children/

Retrieve immediate children.

GET /api/search/?q=...

Search academic nodes.

GET /api/universities/{id}/statistics/

Retrieve university hierarchy statistics.

ADMINISTRATIVE ENDPOINTS

POST /api/nodes/

Create a new academic node.

PATCH /api/nodes/{id}/

Update an existing node.

DELETE /api/nodes/{id}/

Delete a node and its descendants.

POST /api/auth/login/

Administrator login.

POST /api/auth/logout/

Administrator logout.

All write operations must require administrator privileges.

Public browsing must not require authentication.

### 13. Frontend Requirements

The frontend must provide the following sections.

#### 13.1 Home Page

Display:
- Project identity.
- Short explanation of UniTree.
- Available universities.
- Search functionality.
- Clear navigation to university exploration.

#### 13.2 University Explorer

Allow visitors to:
- Select a university.
- View its academic structure.
- Expand and collapse organizational units.
- Navigate through the hierarchy.
- Select academic programmes.

#### 13.3 Programme Explorer

Display:
- Programme information.
- Available academic levels.
- Semester breakdown.
- Courses under each semester.

#### 13.4 Course Details

Display:
- Course code.
- Course title.
- Credit hours.
- Description.
- Course category.
- Academic path.

#### 13.5 Administration Interface

Provide an administrator interface for:

- Adding universities.
- Adding colleges.
- Adding faculties.
- Adding schools.
- Adding departments.
- Adding programmes.
- Adding levels.
- Adding semesters.
- Adding courses.
- Editing academic information.
- Deleting academic nodes.

The interface should determine which node types are available based on the selected parent and validation rules.

Administrators must be authenticated before performing modifications.

### 14. UI Design Direction

UniTree should look like a professional academic directory, not a generic admin dashboard.

Design priorities:

- Clean, modern academic identity.
- Excellent readability.
- Strong typography.
- Clear hierarchy visualization.
- Restrained colour palette.
- Functional navigation.
- Consistent spacing.
- Responsive design.
- Accessible controls.

Use Tailwind CSS.

Avoid excessive gradients, glass effects, decorative animations and unnecessary dashboard cards.

The hierarchy explorer should be the visual centre of the application.

### 15. Data Persistence

All academic information must be stored in PostgreSQL.

The application must support:

- Persistent data across refreshes.
- Persistent data across different devices.
- Shared access to the same academic information.
- Database-backed updates.
- Database-backed deletion.

LocalStorage must not be used as the primary data store.

### 16. Project Scope

INCLUDED:

- Multiple universities.
- Dynamic academic structures.
- Flexible hierarchy.
- N-ary Tree implementation.
- Academic programmes.
- Levels and semesters.
- Course information.
- Searching.
- Tree traversal.
- Insertion.
- Deletion.
- Updating.
- Statistics.
- Administrator management.
- Persistent storage.
- Responsive UI.

EXCLUDED:

- Student registration.
- Course registration.
- Examination results.
- Fee payments.
- Attendance.
- Lecturer management.
- Learning management functionality.

### 17. Expected Outcome

The final application should demonstrate how an N-ary Tree can be used to represent, organize and manage complex hierarchical academic information.

A visitor should be able to explore university structures and discover courses within particular programmes, levels and semesters.

An administrator should be able to manage the academic hierarchy without modifying application source code.

The application must provide a functional UI through which the fundamental operations of the tree can be demonstrated and explained.