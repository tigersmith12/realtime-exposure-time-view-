# Agent Working Agreement

- Read `README.md`, `project.md`, and `plan.md`; check the active branch and working tree before editing.
- Keep changes focused on the requested milestone. Update `plan.md` with evidence and next steps; update `project.md` when scope, architecture, or measurement conventions change.
- Keep simulation and measurement logic separate from rendering. Prefer small, typed modules, deterministic fixtures, bounded event history, and minimal dependencies.
- Label synthetic data and units clearly. Never let palette, stretch, zoom, or pan change the underlying counts. Test changes to slicing, masking, and noise calculations independently of the UI.
- Keep the preview self-contained. Bind Vite to `0.0.0.0`, support Arena's preview host, and avoid browser-facing localhost service URLs.
- Work only on the assigned Arena branch. The PR base is `main`. Do not commit, push, open a PR, or merge unless asked; merge only after owner approval.
- Report checks actually run and distinguish them from unverified behavior.
