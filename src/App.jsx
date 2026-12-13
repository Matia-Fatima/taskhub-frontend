
import { useEffect, useState } from 'react'
import './App.css'

const API_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [status, setStatus] = useState('Connecting...')
  const [hostname, setHostname] = useState('')
  const [error, setError] = useState('')

  async function loadTasks() {
    try {
      const health = await fetch(`${API_URL}/api/health`)
      if (!health.ok) throw new Error('Backend is not responding')

      const healthData = await health.json()
      setStatus('Connected')
      setHostname(healthData.hostname || '')

      const response = await fetch(`${API_URL}/api/tasks`)
      if (!response.ok) throw new Error('Could not load tasks')

      const data = await response.json()
      setTasks(Array.isArray(data) ? data : data.tasks || [])
      setError('')
    } catch (err) {
      setStatus('Disconnected')
      setError(err.message)
    }
  }

  useEffect(() => {
    loadTasks()
  }, [])

  async function addTask(e) {
    e.preventDefault()
    if (!title.trim()) return

    try {
      const response = await fetch(`${API_URL}/api/tasks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title.trim() }),
      })

      if (!response.ok) throw new Error('Could not add task')

      setTitle('')
      await loadTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  async function toggleTask(task) {
    try {
      const response = await fetch(`${API_URL}/api/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ done: !task.done }),
      })

      if (!response.ok) throw new Error('Could not update task')
      await loadTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  async function deleteTask(id) {
    try {
      const response = await fetch(`${API_URL}/api/tasks/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Could not delete task')
      await loadTasks()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="container">
      <header className="header">
        <div className="logo">TaskHub</div>
        <span className={`status ${status === 'Connected' ? 'online' : 'offline'}`}>
          ● {status}
        </span>
      </header>

      <section className="hero">
        <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
        <h1>Get things done.</h1>
        <p className="subtitle">Organize your work, one task at a time.</p>
      </section>

      <section className="task-card">
        <h2>My Tasks</h2>

        <form onSubmit={addTask} className="task-form">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What needs to be done?"
          />
          <button type="submit">Add Task</button>
        </form>

        {error && <p className="error">{error}</p>}

        <div className="task-list">
          {tasks.length === 0 ? (
            <p className="empty">No tasks yet. Add your first task!</p>
          ) : (
            tasks.map((task) => (
              <div className="task" key={task.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={Boolean(task.done)}
                    onChange={() => toggleTask(task)}
                  />
                  <span className={task.done ? 'completed' : ''}>
                    {task.title}
                  </span>
                </label>
                <button
                  className="delete"
                  onClick={() => deleteTask(task.id)}
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>

        <div className="footer">
          <span>{tasks.length} task(s)</span>
          <span>API: {hostname || 'Waiting...'}</span>
        </div>
      </section>
    </main>
  )
}

export default App
