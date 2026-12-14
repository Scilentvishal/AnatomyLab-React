# Claude Code Project Instructions

<!-- ENGINEERING_STANDARDS_MANAGED_START -->
## Engineering Standards & Architecture Router

> **Strict Scope Boundary**: **Only touch code the user explicitly asks you to touch.** NEVER refactor, edit, or reorganize existing working code unless explicitly told to do so. Recommend improvements in chat text, but keep untouched files 100% intact.

> **Instruction Precedence**: Explicit user commands in active conversation **always override** repository standards. If the user explicitly asks for an exception, follow their request. Otherwise, apply these standards as default guardrails.

> **Progressive Context Protocol**: Do not read all engineering files at once. Classify the task domain and read ONLY the relevant standard before writing code.

### Task Routing Table
| Domain / Profile | Primary Standard Document | Scope |
| :--- | :--- | :--- |
| **Core Engineering Standards** | `.engineering-standards/core/ENGINEERING.md` | Foundational architecture, code quality, error handling, and workflow standards. |
| **Frontend Engineering Standards** | `.engineering-standards/frontend/FRONTEND.md` | Reusable UI components, custom hooks, API integration, state management, accessibility, and testing. |
| **Testing Engineering Standards** | `.engineering-standards/testing/TESTING.md` | Testing pyramid, unit, integration, E2E, regression testing, and deterministic test data. |
| **TypeScript Language Profile** | `.engineering-standards/profiles/TYPESCRIPT.md` | Strict type safety, zero any policy, as const object unions, schema inference, and generics. |
| **React Framework Profile** | `.engineering-standards/profiles/REACT.md` | React functional component best practices, hooks usage, rendering optimization, and key stability. |

### Execution Guidelines
1. **Scope Containment**: Modify only the requested files/functions. Never rewrite legacy code unprompted.
2. **Existing Code Discovery**: Before creating new components, hooks, or utilities, search existing files to reuse and compose rather than duplicate.
3. **Project Context**: Check `.engineering-standards/PROJECT_CONTEXT.md` for project structure, tech stack, and reusable registers.
4. **Database Performance Rule**: Always execute filtering, sorting, searching, and pagination at the database level. Never fetch entire collections into application memory (unless user explicitly requests in-memory handling for small static data).
5. **Instruction Modes**:
   - *Minimal*: For simple 1-line fixes, follow clean code without reading deep standards.
   - *Standard*: Read the matching domain standard above before coding.
   - *Strict*: For auth, payments, or database migrations, inspect security and database performance standards.
<!-- ENGINEERING_STANDARDS_MANAGED_END -->
