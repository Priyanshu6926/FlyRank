# FlyRank - AI Development Guidelines & Conventions

Welcome to the **FlyRank** repository! FlyRank is an AI-enhanced rank tracking and SEO intelligence web application built as a capstone project for Frontend AI Engineering.

## 🛠️ Tech Stack & Environment
- **Runtime**: Node.js (v20+ LTS recommended)
- **Framework**: Next.js / React (TypeScript)
- **Styling**: Vanilla CSS / CSS Modules / TailwindCSS
- **State Management**: React Hooks & Context / Zustand
- **Toolchain**: Git, ESLint, Prettier

## 🚀 Key Commands
- **Development Server**: `npm run dev`
- **Production Build**: `npm run build`
- **Linting & Formatting**: `npm run lint` / `npx prettier --check .`
- **Automated Tests**: `npm test`

## 📝 Commit Conventions (Conventional Commits v1.0.0)
All commits in this repository MUST strictly follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

- `feat:` A new feature for the user or application.
- `fix:` A bug fix.
- `docs:` Documentation changes only (e.g., README, inline comments).
- `style:` Changes that do not affect code logic (formatting, white-space, semi-colons).
- `refactor:` A code change that neither fixes a bug nor adds a feature.
- `test:` Adding missing tests or updating existing tests.
- `chore:` Changes to the build process, toolchain, or auxiliary tools/dependencies.

### Format Structure
`<type>(<optional scope>): <description>`

*Examples:*
- `feat(dashboard): add live rank tracking chart component`
- `docs: update README with installation steps`
- `chore: update dependencies to latest LTS`

## 📐 Code Style & Architecture Best Practices
1. **Type Safety**: Enforce strict TypeScript typing. Avoid `any`.
2. **Component Separation**: Keep components modular, decoupled, and focused on single responsibilities.
3. **Clean Code**: Write self-documenting code with meaningful naming conventions.
4. **AI Pair Programming**: Use AI assistants for code reviews, refactoring suggestions, and unit test generation.
