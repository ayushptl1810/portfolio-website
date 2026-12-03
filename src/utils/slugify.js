// Shared by the React app and the Node build scripts (sitemap, prerender) so
// project URLs can never drift between what's linked and what's generated.
// "StackIt - Community Q&A Forum" -> "stackit-community-qa-forum"
export const slugify = (name) =>
  name
    .toLowerCase()
    .replace(/&/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
