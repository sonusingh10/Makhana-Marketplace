# UI Design and Open Source References

## Product visual direction

Build a distinctive, trustworthy B2B Makhana marketplace for Bihar. Follow the supplied project brief: light cream and white surfaces, forest and natural greens, soft borders, restrained shadows, rounded controls, clear pricing/stock information, professional typography and responsive desktop/tablet/mobile layouts. Use visual details rooted in Mithila and rural Bihar, while keeping business information easy to scan. Avoid generic storefront patterns.

The brief referenced two UI screenshots, but they are not currently stored in this repository. Add approved screenshots or reference assets to a documented location before asking an agent to match them closely. Do not copy protected artwork or another product’s branded design.

## Design workflow references

These repositories guide design and implementation quality. They are references, not runtime dependencies:

- [Taste skill](https://github.com/Leonxlnx/taste-skill): use its art direction, reference gathering and browser review approach to avoid generic pages.
- [Impeccable](https://github.com/pbakaus/impeccable): use its design vocabulary and critique/audit approach when refining hierarchy, spacing and polish.
- [Emil Kowalski’s skills](https://github.com/emilkowalski/skills): consult interaction and motion guidance for responsive, accessible UI behavior.

Use these as guidance and record any adopted package or skill version in the repository. Do not install an agent skill into the app dependencies.

## Candidate UI libraries

The current app uses custom CSS and has no component library installed. Add dependencies only when a concrete page needs them, and record the choice in an ADR if it changes the shared design system.

- [shadcn/ui](https://github.com/shadcn-ui/ui): candidate for editable, composable React components if the project needs a shared component base. Match its tokens and components to the Makhana visual direction instead of using defaults unchanged.
- [Radix Primitives](https://github.com/radix-ui/primitives): candidate for accessible dialog, menu, select and popover behavior when those interactions are implemented.
- [Lucide](https://github.com/lucide-icons/lucide): candidate icon set for consistent interface icons.
- [Recharts](https://github.com/recharts/recharts): candidate for district price history charts after real grade-separated data exists. Do not chart invented prices.

## Implementation standards

- Build semantic, keyboard-accessible controls with visible focus states and useful labels.
- Design narrow screens as a first-class layout; comparison tables and filters need mobile behavior.
- Show Indian rupee currency and kg units consistently. Label prices by source and timestamp.
- Use empty, loading, error, pending-verification and insufficient-data states.
- Do not expose private farmer contacts or addresses in public UI.
- Keep shared components in a clear component directory once the second use case exists; avoid premature abstractions.
- Review the result at desktop and mobile widths in a browser before marking substantial UI work complete.

## Other open source project references

- [GitHub Spec Kit](https://github.com/github/spec-kit): consider for specification-driven feature work. The current equivalent workflow is requirements + acceptance criteria, ADRs, one implementation task at a time and verified status updates.
- [Open SEO](https://github.com/every-app/open-seo) and [Claude SEO](https://github.com/AgriciDaniel/claude-seo): reference during a dedicated SEO review. Review current instructions and licensing before installing or applying tools. Do not add them as application dependencies by default.

## Current decision

These repositories are documented as references only. No UI or SEO repository above has been installed as an application dependency. Review compatibility, license, accessibility, maintenance activity and bundle impact when a concrete implementation needs a library.
