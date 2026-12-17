# Folder Structure

*(Applies when application engineering begins in Phase 04+)*

- Separate route entries (`app/`), UI primitives (`components/ui/`), domain components (`components/`), shared contracts/types (`types/`), custom hooks (`hooks/`), pure utilities (`lib/`), constants (`constants/`), Zod validation schemas (`validators/`), and mock datasets (`mocks/`).
- Keep route entries thin—compose domain components rather than embedding business logic or mock data inside route or UI files.
- Keep frontend applications decoupled from database and server-only implementation details.
- Store static public assets in `public/` and never commit private research data or credentials.
