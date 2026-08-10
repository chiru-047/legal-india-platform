# React Conventions

- Use functional components exclusively.
- Utilize React Hooks (`useState`, `useEffect`, `useContext`, etc.) for state and lifecycle management.
- Do not use Redux unless explicitly required in a later phase. Plain React state and Context API are sufficient.
- Destructure props in component signatures for clarity.
- Keep components small and split them into smaller sub-components if they grow too large.
- Avoid inline styles; use the global CSS or standard class-based styling.
