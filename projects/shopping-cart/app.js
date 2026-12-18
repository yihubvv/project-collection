const cartKey = 'project-collection:shopping-cart'
const images = '../../assets/images/shopping-cart/'

// Create fresh items each time so resetting also restores the initial quantities.
function sampleCart() {
  return [
    { id: 1, name: 'Dragon fruit', icon: images + 'dragon-fruit.svg', isChecked: true,  num: 2,  price: 6 },
    { id: 2, name: 'Lychees',      icon: images + 'lychee.svg',       isChecked: false, num: 7,  price: 20 },
    { id: 3, name: 'Durian',       icon: images + 'durian.png',       isChecked: false, num: 3,  price: 40 },
    { id: 4, name: 'Asian pears',  icon: images + 'asian-pear.svg',   isChecked: true,  num: 10, price: 3 },
    { id: 5, name: 'Cherries',     icon: images + 'cherries.png',     isChecked: false, num: 20, price: 34 },
  ]
}

function loadCart() {
  const items = sampleCart()
  try {
    const saved = localStorage.getItem(cartKey)
    // Import the original exercise's cart only if it looks like our fruit list.
    const rows = JSON.parse(saved ?? localStorage.getItem('list'))
    if (!Array.isArray(rows)) return items
    const restored = []
    for (const row of rows) {
      const item = items.find(fruit => fruit.id === row.id)
      if (!item || restored.some(fruit => fruit.id === row.id) ||
          typeof row.isChecked !== 'boolean' || !Number.isSafeInteger(row.num) || row.num < 1 ||
          (saved === null && (row.price !== item.price || typeof row.icon !== 'string'))) {
        return items
      }
      // Use the current English names and bundled images, even for older saves.
      restored.push({ ...item, num: row.num, isChecked: row.isChecked })
    }
    return restored
  } catch {
    return items
  }
}

const app = new Vue({
  el: '#app',
  data: {
    fruitList: loadCart(),
    removed: null,
  },
  computed: {
    selected() {
      return this.fruitList.filter(item => item.isChecked)
    },
    isAll: {
      get() {
        return this.fruitList.length > 0 && this.selected.length === this.fruitList.length
      },
      set(value) {
        this.fruitList.forEach(item => { item.isChecked = value })
      },
    },
    isPartial() {
      return this.selected.length > 0 && !this.isAll
    },
    totalCount() {
      return this.selected.reduce((count, item) => count + item.num, 0)
    },
    totalPrice() {
      return this.selected.reduce((sum, item) => sum + item.num * item.price, 0)
    },
  },
  methods: {
    money(value) {
      return '¥' + value.toFixed(2)
    },
    add(id) {
      const item = this.fruitList.find(item => item.id === id)
      if (item && Number.isSafeInteger(item.num + 1)) item.num++
    },
    sub(id) {
      const item = this.fruitList.find(item => item.id === id)
      if (item && item.num > 1) item.num--
    },
    del(id) {
      const index = this.fruitList.findIndex(item => item.id === id)
      if (index < 0) return
      const [item] = this.fruitList.splice(index, 1)
      this.removed = { item, index }
    },
    undoRemove() {
      if (!this.removed) return
      const { item, index } = this.removed
      this.fruitList.splice(index, 0, item)
      this.removed = null
    },
    resetCart() {
      this.fruitList = sampleCart()
      this.removed = null
    },
  },
  watch: {
    fruitList: {
      deep: true,
      handler(items) {
        const changes = items.map(({ id, num, isChecked }) => ({ id, num, isChecked }))
        try {
          localStorage.setItem(cartKey, JSON.stringify(changes))
        } catch {
          // Keep the cart usable when browser storage is disabled.
        }
      },
    },
  },
})
