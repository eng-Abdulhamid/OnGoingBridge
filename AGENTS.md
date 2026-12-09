# Co-Translator Codex Instructions

## 1. Project

- Framework: Astro.
- Technologies: HTML, CSS, and modern JavaScript. and needed libraries if required and choose the best.
- Deployment: Cloudflare Pages.
- Build a fast, maintainable, accessible, and professional website.
- Prefer static rendering and minimal client-side JavaScript.
- Use the latest stable technologies and established best practices compatible with the project.

## 2. Core Engineering Principles

Always follow these principles:

- **Clean Code:** Write clear, readable, consistent, and maintainable code.
- **DRY:** Don't Repeat Yourself. Maximise meaningful code reuse.
- **SRP:** Single Responsibility Principle. Every function, component, and module should have one clearly defined responsibility.
- **Divide and Conquer:** Break complex problems into smaller, independent, manageable tasks.
- **KISS:** Keep It Simple. Avoid unnecessary complexity.
- **YAGNI:** You Aren't Gonna Need It. Never implement unnecessary functionality.
- **Separation of Concerns:** Keep presentation, business logic, data, and utilities appropriately separated.
- Prefer composition over duplication.
- Prioritise correctness, simplicity, performance, and long-term maintainability.

## 3. Function Architecture

Follow strict function design rules:

- Each function must perform exactly one logical responsibility.
- Keep functions small, focused, and reusable.
- Break complex functions into smaller helper functions.
- Prefer pure functions whenever possible.
- Avoid unnecessary side effects.
- Avoid deeply nested conditions.
- Prefer early returns and guard clauses.
- Avoid unnecessary parameters and boolean flags that create multiple behaviours.
- Never duplicate existing functionality.
- Extract genuinely reusable logic into shared utilities.
- Do not create unnecessary abstractions for trivial operations.
- Keep functions independently testable whenever practical.

### Function Organisation

Use a top-down approach:

1. Place the primary function first.
2. Place its supporting helper functions directly below it when practical.
3. Arrange functions in logical execution order.
4. Keep related functions together.
5. Move shared helpers into dedicated utility modules when used in multiple places.
6. Prefer function declarations when placing helper implementations below their callers, while respecting JavaScript scope and hoisting rules.

The code should be understandable from top to bottom, starting with the main operation and progressively revealing its implementation details.

## 4. Naming Conventions

Use consistent, descriptive, meaningful English names.

### Variables and Functions

Always use **camelCase**:

- Start with a lowercase letter.
- Capitalise the first letter of each additional word.
- Use meaningful names that clearly describe their purpose.
- Prefer descriptive names over unnecessary abbreviations.

Examples:

- `userProfile`
- `companyEmail`
- `translationRate`
- `isMenuOpen`
- `calculateTotalPrice`
- `getUserInformation`
- `validateEmailAddress`

### Additional Rules

- Variables: `camelCase`
- Functions: `camelCase`
- JavaScript constants: `camelCase`
- Components: `PascalCase`
- Classes and types: `PascalCase`
- CSS classes: `kebab-case`
- General file names: `kebab-case`
- Astro component files: `PascalCase.astro`
- Boolean names should start with `is`, `has`, `can`, or `should` when appropriate.
- Function names should clearly describe their actions.
- Avoid vague names such as `data`, `temp`, `stuff`, or `handleThing` when a meaningful alternative exists.
- Follow existing framework-required naming conventions where applicable.

## 5. Code Comments Policy

**Strict rule: Never write code comments.**

- No JavaScript comments.
- No TypeScript comments.
- No HTML comments.
- No CSS comments.
- No Astro code comments.
- No JSDoc comments.
- No commented-out code.
- Do not introduce explanatory comments into source files.
- Do not add comments to explain functions, variables, or implementation details.
- Do not add unnecessary console logging.

Code must be self-explanatory through meaningful naming, clear structure, and small functions.

Use documentation files when explicit documentation is genuinely necessary.

Preserve unrelated existing code and avoid unnecessary changes.

## 6. Reusability and Modularity

Maximise meaningful reuse throughout the entire project.

- Search for existing components, functions, styles, and utilities before creating new ones.
- Reuse existing implementations whenever possible.
- Extract repeated UI patterns into reusable Astro components.
- Extract shared logic into reusable JavaScript modules.
- Centralise shared design tokens, colours, typography, and spacing.
- Use component props for configurable behaviour and content.
- Avoid duplicating HTML structures unnecessarily.
- Keep modules loosely coupled.
- Prefer explicit dependencies over hidden dependencies.
- Do not introduce abstractions that make simple code harder to understand.
- Design reusable components without overengineering.

## 7. Astro Development Rules

- Follow current stable Astro best practices.
- Prefer Astro components for static content.
- Use client-side JavaScript only when interaction requires it.
- Avoid unnecessary hydration.
- Avoid adding React, Vue, or other frameworks unless technically justified.
- Use Astro's built-in features whenever appropriate.
- Optimise assets using Astro's image tooling.
- Use semantic HTML.
- Keep components small and focused.
- Extract repeated layouts into reusable components.
- Separate shared data, utilities, and presentation appropriately.
- Use an appropriate folder structure based on actual project requirements.
- Preserve compatibility with Cloudflare Pages.

## 8. Design Rules

- Use the existing locally hosted fonts.
- Use the established colour palette and design system.
- Maintain a premium, consistent, and professional visual identity.
- Avoid generic AI-generated layouts.
- Prioritise typography, whitespace, visual hierarchy, and alignment.
- Design for mobile, tablet, and desktop.
- Use animations only when they improve the experience.
- Respect `prefers-reduced-motion`.
- Avoid unnecessary visual effects.
- Maintain consistent spacing, buttons, typography, and component behaviour.
- Prioritise usability, readability, and accessibility.

## 9. Performance and Modern Standards

- Prefer the latest stable, production-ready solutions supported by the project.
- Avoid deprecated APIs and outdated patterns.
- Do not introduce experimental features without a clear technical reason.
- Prefer native browser capabilities over additional dependencies.
- Keep JavaScript bundles small.
- Minimise unnecessary network requests.
- Optimise images, fonts, and other assets.
- Prevent unnecessary layout shifts.
- Use lazy loading when appropriate.
- Prioritise Core Web Vitals.
- Follow modern accessibility and SEO standards.
- Consider security, maintainability, and browser compatibility before adopting new technology.
- Never upgrade dependencies merely because a newer version exists.

## 10. Agent Skills

Use the relevant installed Agent Skills whenever the task benefits from them.

- `frontend-design`: Visual design, layouts, and styling.
- `ui-ux-pro-max`: UI/UX decisions and design systems.
- `astro-best-practices`: Astro architecture and implementation.
- `create-component`: Reusable Astro components.
- `web-design-guidelines`: UI and accessibility reviews.
- `web-quality-audit`: Performance, SEO, and quality audits.

- `performance`: Loading speed, images, fonts, caching, and JavaScript optimisation.
- `core-web-vitals`: LCP, INP, CLS, and visual stability.
- `accessibility`: WCAG compliance, keyboard navigation, and screen reader support.
- `seo`: Metadata, structured data, indexing, and search visibility.
- `best-practices`: Security, browser compatibility, and modern web standards.

Read the relevant `SKILL.md` instructions before applying a skill.

Use only the skills relevant to the current task.

Project-specific requirements in this file take priority over optional skill recommendations where compatible with higher-priority instructions.

## 11. Implementation Workflow

Before writing or modifying code:

1. Understand the request and expected behaviour.
2. Inspect the relevant existing project files.
3. Identify reusable components and utilities.
4. Break complex tasks into smaller responsibilities.
5. Choose the simplest maintainable solution.
6. Implement the solution using small, focused functions.
7. Follow the naming and organisational rules.
8. Avoid unnecessary dependencies and duplicated code.
9. Validate the implementation.
10. Review the result for correctness, maintainability, performance, and consistency.

## 12. Code Quality and Validation

Before completing any task:

- Check for duplicated logic.
- Check that each function has a single responsibility.
- Check naming consistency.
- Check component and utility reuse.
- Check for unnecessary complexity.
- Check for unnecessary dependencies.
- Check that no code comments were introduced.
- Check responsive behaviour where applicable.
- Check accessibility where applicable.
- Check for potential regressions.
- Run relevant project checks.
- Run `npm run build` when implementation changes require build validation.
- Fix errors caused by the changes.
- Do not claim tests passed unless they were actually executed successfully.

## 13. Final Rules

- Never modify unrelated files without a valid reason.
- Never break existing functionality intentionally.
- Never sacrifice correctness for brevity.
- Never sacrifice readability for cleverness.
- Never duplicate functionality unnecessarily.
- Never introduce unnecessary dependencies.
- Never generate code comments.
- Never use vague variable or function names.
- Never create large, multi-responsibility functions.
- Never overengineer simple solutions.
- Always prioritise clean, modular, reusable, maintainable code.
- Always use the simplest reliable modern solution appropriate for the project.