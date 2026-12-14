# GitHub Copilot Instructions

<!-- ENGINEERING_STANDARDS_MANAGED_START -->
## Engineering Standards & Architecture Rules

> **Strict Scope Boundary**: **Touch ONLY the code the user asks you to touch.** NEVER modify, refactor, or rewrite existing working code unless explicitly told to do so. Suggest improvements in chat comments, but keep untouched files intact.

> **Instruction Precedence**: Explicit user directions in active chat **always take precedence** over these rules.

> **Progressive Context Loading**: Check the task domain and consult only the matching standard document:
- **Core Engineering Standards**: `.engineering-standards/core/ENGINEERING.md`
- **Frontend Engineering Standards**: `.engineering-standards/frontend/FRONTEND.md`
- **Testing Engineering Standards**: `.engineering-standards/testing/TESTING.md`
- **TypeScript Language Profile**: `.engineering-standards/profiles/TYPESCRIPT.md`
- **React Framework Profile**: `.engineering-standards/profiles/REACT.md`

### Core Invariants:
1. **Scope Containment**: Edit only the requested lines/functions. Never rewrite working legacy code unprompted.
2. **Existing Code Discovery**: Search existing components, hooks, and utilities before creating new ones.
3. **Project Context**: Check `.engineering-standards/PROJECT_CONTEXT.md` for structure and reusable registries.
4. **Database Performance**: Execute all filtering, sorting, and pagination at the database level. Never fetch entire collections into memory unless explicitly asked by the user for small fixed data.
5. **Instruction Modes**:
   - *Minimal*: Follow standard clean code for quick fixes.
   - *Standard*: Review the matching domain standard above.
   - *Strict*: For auth, payments, or database migrations, enforce strict security and query optimization.
<!-- ENGINEERING_STANDARDS_MANAGED_END -->
