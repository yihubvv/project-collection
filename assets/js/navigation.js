const themeSwitch = document.querySelector('.theme-switch')
const layoutSwitches = document.querySelectorAll('.layouts button[data-layout]')
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')

function refreshControls() {
  const next = siteRoot.dataset.theme === 'dark' ? 'light' : 'dark'
  themeSwitch.setAttribute('aria-label', 'Switch to ' + next + ' mode')
  themeSwitch.title = themeSwitch.getAttribute('aria-label')
  layoutSwitches.forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.layout === siteRoot.dataset.layout)
  })
}

refreshControls()
themeSwitch.addEventListener('click', () => {
  siteRoot.dataset.theme = siteRoot.dataset.theme === 'dark' ? 'light' : 'dark'
  sitePreferences.set('theme', siteRoot.dataset.theme)
  refreshControls()
})

layoutSwitches.forEach(button => {
  button.addEventListener('click', () => {
    if (button.dataset.layout === siteRoot.dataset.layout) return
    const changeLayout = () => {
      siteRoot.dataset.layout = button.dataset.layout
      sitePreferences.set('layout', button.dataset.layout)
      refreshControls()
    }
    if (document.startViewTransition && !reducedMotion.matches) {
      document.startViewTransition(changeLayout)
    } else {
      changeLayout()
    }
  })
})

// Keep regular links usable for keyboard navigation, new tabs and file:// URLs.
document.addEventListener('click', event => {
  const link = event.target.closest('a[href]')
  if (!link || link.target || link.hasAttribute('download') || event.defaultPrevented ||
      event.button !== 0 || event.ctrlKey || event.shiftKey || event.altKey || event.metaKey ||
      reducedMotion.matches || link.origin !== location.origin || link.hash) return

  event.preventDefault()
  if (siteRoot.classList.contains('leaving')) return
  siteRoot.classList.add('leaving')
  window.setTimeout(() => location.assign(link.href), 150)
})

// The back/forward cache can restore a page at the end of its exit animation.
window.addEventListener('pageshow', event => {
  siteRoot.classList.remove('leaving')
  if (event.persisted) {
    siteRoot.dataset.theme = sitePreferences.get('theme', siteRoot.dataset.theme)
    siteRoot.dataset.layout = sitePreferences.get('layout', siteRoot.dataset.layout)
    refreshControls()
  }
})
