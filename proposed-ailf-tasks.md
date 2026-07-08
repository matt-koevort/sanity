# Proposed AILF tasks — Studio configuration (foundational)

Candidate `literacy`-mode AILF tasks assessing whether Sanity Studio documentation
enables an AI agent to complete foundational **declarative configuration** tasks
(schemas and `defineConfig`-level settings — no React components).

Selection criteria:

- Foundational, narrowly focused, and covered by a dedicated docs page.
- High-value, judged by presence in community guides and the developer-guides
  section (singletons, references/taxonomies, previews, Portable Text
  customisation all recur there).
- Each task follows the `boost-search-weight` pattern: a sharply focused story
  prompt containing the existing Studio configuration, one or more `llm-rubric`
  assertions, `docCoverage: true`, and a `*.reference.ts` gold solution.

All tasks use `area: 'studio'` and provide an existing "Book store"-style config
in the prompt (a small blog/bookstore schema, varied per task so the story is
natural). Context docs use `path` resolution (the URL path after `/docs/`).

12 candidates are listed so we can trim to ~10. My suggested cuts, if we want
exactly ten, are marked with ⚖️ at the end.

---

## 1. `require-field-validation` — Make a field required with a length limit

- **Story:** "Editors keep publishing posts without an excerpt. Make the
  excerpt field mandatory, cap it at 200 characters, and show the message
  'An excerpt of 200 characters or less is required' when it fails."
- **Context docs:** `studio/validation`
- **Assertions (task-completion):** uses `validation` with `Rule.required()`;
  applies `max(200)`; attaches the custom error message; exports a valid config.
- **Signal:** Validation is one of the most-linked Studio docs pages; required
  fields are the archetypal first schema customisation.

## 2. `add-slug-field` — Add a URL slug generated from the title

- **Story:** "We need URLs for blog posts. Add a slug field that editors can
  generate from the post title, limited to 96 characters, and make sure a post
  can't be published without one."
- **Context docs:** `studio/slug-type`
- **Assertions (task-completion):** adds a `slug`-type field; `options.source`
  points at the title field; `maxLength` set; required validation; valid config.
- **Signal:** Slug-from-title appears in every quickstart and starter template.

## 3. `image-hotspot-alt-text` — Enable image cropping and require alt text

- **Story:** "Our article images get cropped badly on different devices, and
  we're failing accessibility audits. Let editors control the crop focus of the
  cover image, and require alternative text on it."
- **Context docs:** `studio/image-type`
- **Assertions (task-completion):** sets `options.hotspot: true`; adds an alt
  text field within the image's `fields`; alt text has required validation;
  valid config.
- **Signal:** Hotspot + alt-text-in-image-fields is the canonical image-type
  doc example and a staple of community starters.

## 4. `conditional-field-visibility` — Show a field only when relevant

- **Story:** "Posts can link out to an external site. Add/adjust the schema so
  the 'External URL' field only appears when the 'Link to external site?'
  toggle is on." (Config provided contains the boolean and the URL field,
  both always visible.)
- **Context docs:** `studio/conditional-fields`
- **Assertions (task-completion):** uses a `hidden` callback reading the
  sibling boolean via `document` (or `parent`); URL field remains in schema;
  valid config.
- **Signal:** Dedicated docs page; extremely common editor-experience request.

## 5. `configure-list-preview` — Customise document list previews

- **Story:** "In the document list every post just says 'Untitled' — actually
  it shows the title but we also want the author's name and the cover image.
  Configure the post preview to show title, the referenced author's name as
  subtitle, and the cover image as the thumbnail."
- **Context docs:** `studio/previews-list-views`
- **Assertions (task-completion):** adds `preview` with `select` (including a
  joined `author.name` path); `prepare` maps to `title`/`subtitle`/`media`;
  valid config.
- **Signal:** Previews page is core docs; community guide "Create richer array
  item previews" shows demand.

## 6. `add-sort-orders` — Add custom sort orders to a document list

- **Story:** "Editors want to browse posts by newest publish date first, and
  alphabetically by title. Add these two sort options to the post type, with
  newest-first as the first listed."
- **Context docs:** `studio/sort-orders`
- **Assertions (task-completion):** adds `orderings` with two entries; correct
  `by` clauses (`publishedAt desc`, `title asc`); each has `title` and `name`;
  valid config.

## 7. `organize-fields-with-groups` — Organise a long form into tabs

- **Story:** "The product document has become unwieldy. Group the fields into
  'Details' and 'SEO' tabs, put the SEO fields in the SEO tab, everything else
  in Details, and make Details the tab that's open by default."
- **Context docs:** `studio/field-groups`
- **Assertions (task-completion):** defines `groups` on the document type;
  assigns fields via `group`; sets `default: true` on Details; valid config.

## 8. `add-reference-fields` — Connect documents with references

- **Story:** "Posts need an author and up to three categories. Add a required
  reference to the author type and an array of references to the category
  type, capped at three."
- **Context docs:** `studio/reference-type` (+ `studio/connected-content` as a
  secondary doc if we want the conceptual page too — I'd start with just the
  type reference)
- **Assertions (task-completion):** single `reference` field with `to` the
  author type and required validation; array field `of` reference-to-category;
  `Rule.max(3)` on the array; valid config.
- **Signal:** References are the heart of Sanity's "connected content" pitch;
  the parent/child taxonomy community guide builds on exactly this.

## 9. `set-initial-values` — Prefill fields on new documents

- **Story:** "When editors create a new event, the 'Doors open' toggle should
  default to on and the timezone string should default to 'Europe/Oslo'. New
  events should also default their date to the moment they're created."
- **Context docs:** `studio/initial-value-templates`
- **Assertions (task-completion):** sets `initialValue` on the document type
  (object form) or per-field; datetime uses a function returning the current
  timestamp; valid config.

## 10. `create-singleton-settings` — A single settings document

- **Story:** "We have one global 'Site settings' document. Make the Studio
  treat it as a singleton: a structure item that opens the one settings
  document directly (fixed document ID), with the remaining document types
  listed as normal."
- **Context docs:** `studio/structure-builder-cheat-sheet` (contains the
  singleton recipe), `studio/structure-builder-introduction`
- **Assertions (task-completion):** configures `structureTool` with a custom
  `structure`; uses `S.documentListItem`/`S.document().documentId(...)` with a
  fixed ID; other types still listed (e.g. via filtering `S.documentTypeListItems()`);
  valid config.
- **Signal:** The single most common Structure Builder task in community
  content ("Manually group items in a pane", starters, opinionated guides).

## 11. `restrict-portable-text` — Constrain rich text formatting

- **Story:** "Editors are pasting in wildly formatted text. Restrict the post
  body so it only allows Normal and H2 styles, only bold and italic
  decorators, only bullet lists, and link annotations — nothing else."
- **Context docs:** `studio/block-type` (+ possibly
  `studio/portable-text-editor-configuration`)
- **Assertions (task-completion):** configures the `block` array member's
  `styles`, `marks.decorators`, `lists`, and `marks.annotations` accordingly;
  valid config.
- **Signal:** Portable Text customisation dominates the developer-guides
  section; restricting formatting is its foundational first step.

## 12. `string-dropdown-options` — Predefined values for a string field ⚖️

- **Story:** "The 'Reading level' field is free text and editors keep typing
  inconsistent values. Constrain it to Beginner/Intermediate/Advanced, shown
  as a radio group, storing lowercase values."
- **Context docs:** `studio/string-type`
- **Assertions (task-completion):** adds `options.list` with `{title, value}`
  pairs; `options.layout: 'radio'`; values lowercase; valid config.
- **Note ⚖️:** Simplest candidate; cut first if we want ten. Alternatively cut
  or merge #6 (`add-sort-orders`), which is close to `boost-search-weight` in
  spirit (small `options`-style tweak).

---

## Explicitly considered and deferred

- **Custom input/preview components, document actions, badges, tools** — needs
  React components; out of scope for this round per plan.
- **Workspaces / multi-workspace config** — foundational but the assertion
  surface is thin (mostly copying `defineConfig` into an array).
- **Cross-dataset references, localization, plugins installation** — valuable
  but not foundational; better for a later, advanced round.
- **New document options / initial value templates API (`schema.templates`)** —
  overlaps with #9; the simpler `initialValue` property is the foundational
  story.
