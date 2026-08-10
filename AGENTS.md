# Legal India - AI-powered legal assistance platform

## Project Overview
Legal India is an AI-powered legal assistance platform that bridges the gap between citizens and the judiciary. It does not replace lawyers or courts. Its purpose:
- Simplify legal information
- Connect citizens with advocates
- Organize legal documents
- Improve transparency
- Provide AI-powered guidance

## Tech Stack (MERN)
- Frontend: HTML5, CSS3, JS (ES6+), React (Vite)
- Backend: Node.js, Express.js
- Database: MongoDB
- Auth: JWT, bcrypt
- State: Plain React state/context

## Rules and Guidelines
Specific rules for different concerns are kept in small, focused files under `.agents/rules/`:
- [coding-standards.md](./.agents/rules/coding-standards.md)
- [architecture.md](./.agents/rules/architecture.md)
- [naming-conventions.md](./.agents/rules/naming-conventions.md)
- [react-conventions.md](./.agents/rules/react-conventions.md)
- [git-workflow.md](./.agents/rules/git-workflow.md)

## Boundaries
- Do not mix frontend and backend dependencies or configuration files.
- Ensure strict separation of concerns (MVC architecture for backend).
- Wait for explicit approval when moving across phases (e.g. from Phase 1 to Phase 2).
