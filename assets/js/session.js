// Restore this tab's work when opening a project again from the collection.
function rememberList(vm, field, counter) {
  const key = 'project-collection:' + location.pathname

  function restore() {
    try {
      const rows = JSON.parse(sessionStorage.getItem(key))
      if (!Array.isArray(rows) || !rows.every(row => Number.isInteger(row?.id))) return
      vm[field] = rows
      vm[counter] = rows.reduce((next, row) => Math.max(next, row.id + 1), vm[counter])
    } catch {
      // The demos also run when the browser blocks local storage.
    }
  }

  restore()
  window.addEventListener('pageshow', event => {
    if (event.persisted) restore()
  })
  vm.$watch(field, rows => {
    try {
      sessionStorage.setItem(key, JSON.stringify(rows))
    } catch {
      // Keep edits in memory if storage isn't available.
    }
  }, { deep: true })
}
