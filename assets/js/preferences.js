// Read preferences before the first paint so a saved theme doesn't flash.
const sitePreferences = {
  get(key, fallback) {
    try {
      return localStorage.getItem('project-collection:' + key) || fallback
    } catch {
      return fallback
    }
  },
  set(key, value) {
    try {
      localStorage.setItem('project-collection:' + key, value)
    } catch {
      // Storage may be unavailable when the page is opened as a local file.
    }
  },
}

const siteRoot = document.documentElement
siteRoot.dataset.theme = sitePreferences.get('theme', 'light')
siteRoot.dataset.layout = sitePreferences.get('layout', 'grid')
