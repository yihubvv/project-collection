const app = new Vue({
  el: '#app',
  data: {
    list: [
      { id: 1, subject: 'Chinese', score: 20 },
      { id: 7, subject: 'Math', score: 99 },
      { id: 12, subject: 'English', score: 70 },
    ],
    subject: '',
    score: '',
    error: '',
    nextId: 13,
  },
  created() {
    rememberList(this, 'list', 'nextId')
  },
  computed: {
    // Sum hundredths to avoid displaying floating-point rounding artifacts.
    totalScore() {
      return this.list.reduce((sum, item) => sum + Math.round(item.score * 100), 0) / 100
    },
    averageScore() {
      if (!this.list.length) return '0.00'
      const hundredths = Math.round(this.totalScore * 100)
      return (Math.round(hundredths / this.list.length) / 100).toFixed(2)
    },
  },
  methods: {
    addGrade() {
      const subject = this.subject.trim()
      const score = Number(this.score)
      if (!subject) {
        this.error = 'Enter a subject name.'
        this.$refs.subject.focus()
        return
      }
      if (String(this.score).trim() === '' || !Number.isFinite(score) || score < 0) {
        this.error = 'Enter a score of zero or more.'
        return
      }
      this.list.push({ id: this.nextId++, subject, score })
      this.subject = ''
      this.score = ''
      this.error = ''
      this.$refs.subject.focus()
    },
    deleteGrade(id) {
      this.list = this.list.filter(item => item.id !== id)
    },
  },
})
