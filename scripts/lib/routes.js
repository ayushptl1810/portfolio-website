import { getProjects, slugify } from "./projects.js";

export { slugify };

export const STATIC_ROUTES = ["/", "/about", "/projects"];

export function getProjectRoutes() {
  return getProjects().map((project) => `/projects/${project.slug}`);
}

export function getAllRoutes() {
  return [...STATIC_ROUTES, ...getProjectRoutes()];
}
