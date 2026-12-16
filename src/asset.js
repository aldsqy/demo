// Files in public/ live under the site's base path: "/" locally, "/demo/" on GitHub Pages.
export const asset = (path) => import.meta.env.BASE_URL + path
