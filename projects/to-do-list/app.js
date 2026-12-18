const app = new Vue({
  el: '#app',
  data: {
    idCalc: 4,
    taskText: '',
    error: '',
    tasks: [
      { id: 1, name: 'Swimming', done: false },
      { id: 2, name: 'Jogging', done: false },
      { id: 3, name: 'Running', done: false },
    ],
  },
  created() {
    rememberList(this, 'tasks', 'idCalc')
  },
  computed: {
    completedCount() {
      return this.tasks.filter(task => task.done).length
    },
  },
  methods: {
    deleteTask(id) {
      this.tasks = this.tasks.filter(item => item.id !== id)
    },
    clear() {
      this.tasks = []
    },
    addTask() {
      const task = this.taskText.trim()
      if (!task) {
        this.error = 'Enter a task first.'
        this.$refs.task.focus()
        return
      }
      this.tasks.push({ name: task, id: this.idCalc++, done: false })
      this.taskText = ''
      this.error = ''
      this.$refs.task.focus()
    },
  },
})
