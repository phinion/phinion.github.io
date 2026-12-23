// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  // These pages are now sections of the home page.
  redirects: {
    '/projects': '/#projects',
    '/about': '/#about',
    // The island lives on the `island` branch; old links land on the menu.
    '/island': '/',
  },
});
