import { defineConfig } from 'vite'
import { resolve } from 'node:path'

// Build every standalone HTML page. Without explicit inputs, Vite only
// emits index.html and the other portfolio routes return 404 in production.
export default defineConfig({
  base: '/',
  build: {
    rollupOptions: {
      input: {
        home: resolve(process.cwd(), 'index.html'),
        projects: resolve(process.cwd(), 'projects.html'),
        skills: resolve(process.cwd(), 'skills.html'),
        leadership: resolve(process.cwd(), 'leadership.html'),
        education: resolve(process.cwd(), 'education.html'),
        resume: resolve(process.cwd(), 'resume.html'),
        about: resolve(process.cwd(), 'about.html'),
        contact: resolve(process.cwd(), 'contact.html'),
        privacy: resolve(process.cwd(), 'privacy.html'),
        terms: resolve(process.cwd(), 'terms.html'),
      },
    },
  },
})
