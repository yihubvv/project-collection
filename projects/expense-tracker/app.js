const storageKey = 'project-collection:expenses'
const colors = ['#8260df', '#48ae9b', '#f1ab53', '#608cef', '#e7769b', '#60bdcf', '#b78ce2']
const amountFormat = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

function sampleExpenses() {
  return [
    { id: 1, name: 'Rent', price: 850, sample: true },
    { id: 2, name: 'Groceries', price: 240.75, sample: true },
    { id: 3, name: 'Train pass', price: 125, sample: true },
    { id: 4, name: 'Utilities', price: 164.25, sample: true },
    { id: 5, name: 'Dinner', price: 70, sample: true },
  ]
}

const app = new Vue({
  el: '#app',
  data: {
    list: [],
    nextId: 6,
    name: '',
    price: '',
    error: '',
    storageWarning: '',
  },
  computed: {
    hasSamples() {
      return this.list.some(item => item.sample)
    },
    totalPrice() {
      // Add whole cents to avoid floating-point errors in the total.
      return this.list.reduce((sum, item) => sum + Math.round(item.price * 100), 0) / 100
    },
  },
  created() {
    try {
      const saved = localStorage.getItem(storageKey)
      // Only show the starter entries on the first visit. An empty saved list is valid.
      const rows = saved === null ? sampleExpenses() : JSON.parse(saved)
      if (!Array.isArray(rows) || !rows.every(row =>
        Number.isSafeInteger(row?.id) && typeof row.name === 'string' &&
        Number.isFinite(row.price) && row.price > 0
      )) throw new Error('Invalid saved expenses')
      this.list = rows
      this.nextId = rows.reduce((next, row) => Math.max(next, row.id + 1), 6)
    } catch {
      this.storageWarning = 'Saved expenses are unavailable. Changes will last only until you refresh.'
    }
  },
  mounted() {
    this.myChart = echarts.init(this.$refs.chart, null, { renderer: 'svg', locale: 'EN' })
    this.drawChart()
    this.resizeObserver = new ResizeObserver(() => this.myChart.resize())
    this.resizeObserver.observe(this.$refs.chart)
  },
  beforeDestroy() {
    this.resizeObserver?.disconnect()
    this.myChart?.dispose()
  },
  watch: {
    list() {
      this.drawChart()
    },
  },
  methods: {
    money(value) {
      return amountFormat.format(value)
    },
    share(value) {
      return this.totalPrice ? Number((value / this.totalPrice * 100).toFixed(1)) + '%' : '0%'
    },
    color(index) {
      return colors[index % colors.length]
    },
    saveExpenses() {
      if (this.storageWarning) return
      try {
        localStorage.setItem(storageKey, JSON.stringify(this.list))
      } catch {
        this.storageWarning = 'Changes could not be saved. They will last only until you refresh.'
      }
    },
    removeSamples() {
      this.list = this.list.filter(item => !item.sample)
      this.saveExpenses()
    },
    loadSamples() {
      if (this.list.length) return
      this.list = sampleExpenses()
      this.saveExpenses()
    },
    add() {
      const name = this.name.trim()
      const price = Number(this.price)
      if (!name) {
        this.error = 'Enter an expense name.'
        return
      }
      if (!Number.isFinite(price) || price <= 0 || !Number.isSafeInteger(Math.round(price * 100)) ||
          Math.round(price * 100) / 100 !== price) {
        this.error = 'Enter a positive amount with up to two decimal places.'
        return
      }

      this.list.push({ id: this.nextId++, name, price })
      this.saveExpenses()
      this.name = ''
      this.price = ''
      this.error = ''
      this.$refs.name.focus()
    },
    del(id) {
      this.list = this.list.filter(item => item.id !== id)
      this.saveExpenses()
    },
    drawChart() {
      if (!this.myChart) return
      const data = this.list.map((item, index) => ({
        id: String(item.id),
        name: item.name,
        value: item.price,
        itemStyle: { color: this.color(index), borderRadius: 4 },
      }))
      this.myChart.setOption({
        animation: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        animationDuration: 420,
        animationDurationUpdate: 330,
        tooltip: {
          trigger: 'item',
          renderMode: 'richText',
          confine: true,
          formatter: item => item.name + '\n' + this.money(item.value) + ' (' + item.percent + '%)',
        },
        series: [{
          name: 'Expenses',
          type: 'pie',
          radius: ['66%', '91%'],
          label: { show: false },
          emphasis: { scaleSize: 4 },
          showEmptyCircle: false,
          data,
        }],
      })
    },
  },
})
