import { useEffect, useState } from 'react'
import './App.css'

const getToday = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const today = getToday()

const initialTasks = [
  { id: 1, title: 'Complete project documentation', category: 'Work', date: today, time: '10:00', done: true },
  { id: 2, title: 'Learn React fundamentals', category: 'Learning', date: today, time: '12:00', done: false },
  { id: 3, title: 'Review weekly goals', category: 'Personal', date: today, time: '16:00', done: false },
]

const initialGoals = [
  { id: 1, title: 'Complete Day Pilot project', description: 'Finish project development.', category: 'Learning', targetDate: today, progress: 60 },
  { id: 2, title: 'Learn React development', description: 'Practice React concepts.', category: 'Career', targetDate: today, progress: 40 },
  { id: 3, title: 'Improve daily productivity', description: 'Follow a productive routine.', category: 'Personal', targetDate: today, progress: 75 },
]

function loadData(key, fallback) {
  try {
    const data = localStorage.getItem(key)
    if (!data) return fallback
    const parsed = JSON.parse(data)
    return Array.isArray(parsed) ? parsed : fallback
  } catch {
    return fallback
  }
}

function App() {
  const [active, setActive] = useState('Dashboard')

  const [tasks, setTasks] = useState(() =>
    loadData('daypilot-tasks', initialTasks).filter(Boolean).map((t, i) => ({
      id: t.id ?? Date.now() + i,
      title: String(t.title || 'Untitled Task'),
      category: t.category || 'Personal',
      date: typeof t.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? t.date : today,
      time: typeof t.time === 'string' ? t.time : '10:00',
      done: Boolean(t.done),
    }))
  )

  const [goals, setGoals] = useState(() =>
    loadData('daypilot-goals', initialGoals).filter(Boolean).map((g, i) => ({
      id: g.id ?? Date.now() + i,
      title: String(g.title || 'Untitled Goal'),
      description: g.description || '',
      category: g.category || 'Personal',
      targetDate: typeof g.targetDate === 'string' ? g.targetDate : today,
      progress: Math.max(0, Math.min(100, Number(g.progress) || 0)),
    }))
  )

  const [taskTitle, setTaskTitle] = useState('')
  const [taskCategory, setTaskCategory] = useState('Personal')
  const [taskDate, setTaskDate] = useState(today)
  const [taskTime, setTaskTime] = useState('10:00')
  const [showTaskForm, setShowTaskForm] = useState(false)

  const [goalTitle, setGoalTitle] = useState('')
  const [goalDescription, setGoalDescription] = useState('')
  const [goalCategory, setGoalCategory] = useState('Personal')
  const [goalDate, setGoalDate] = useState(today)
  const [goalProgress, setGoalProgress] = useState('0')
  const [showGoalForm, setShowGoalForm] = useState(false)

  const [selectedDate, setSelectedDate] = useState(today)
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const d = new Date()
    return new Date(d.getFullYear(), d.getMonth(), 1)
  })

  useEffect(() => {
    try {
      localStorage.setItem('daypilot-tasks', JSON.stringify(tasks))
    } catch (e) {
      console.error(e)
    }
  }, [tasks])

  useEffect(() => {
    try {
      localStorage.setItem('daypilot-goals', JSON.stringify(goals))
    } catch (e) {
      console.error(e)
    }
  }, [goals])

  const completed = tasks.filter(t => t.done).length
  const pending = tasks.length - completed
  const percentage = tasks.length ? Math.round(completed / tasks.length * 100) : 0
  const completedGoals = goals.filter(g => g.progress === 100).length

  function addTask(e) {
    e.preventDefault()
    if (!taskTitle.trim()) return

    setTasks(prev => [...prev, {
      id: Date.now(),
      title: taskTitle.trim(),
      category: taskCategory,
      date: taskDate || today,
      time: taskTime || '10:00',
      done: false,
    }])

    setTaskTitle('')
    setTaskCategory('Personal')
    setTaskDate(today)
    setTaskTime('10:00')
    setShowTaskForm(false)
  }

  function toggleTask(id) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t))
  }

  function deleteTask(id) {
    setTasks(prev => prev.filter(t => t.id !== id))
  }

  function addGoal(e) {
    e.preventDefault()
    if (!goalTitle.trim()) return

    setGoals(prev => [...prev, {
      id: Date.now(),
      title: goalTitle.trim(),
      description: goalDescription.trim(),
      category: goalCategory,
      targetDate: goalDate || today,
      progress: Math.max(0, Math.min(100, Number(goalProgress) || 0)),
    }])

    setGoalTitle('')
    setGoalDescription('')
    setGoalCategory('Personal')
    setGoalDate(today)
    setGoalProgress('0')
    setShowGoalForm(false)
  }

  function updateGoal(id, amount) {
    setGoals(prev => prev.map(g => g.id === id
      ? { ...g, progress: Math.max(0, Math.min(100, g.progress + amount)) }
      : g
    ))
  }

  function deleteGoal(id) {
    setGoals(prev => prev.filter(g => g.id !== id))
  }

  function changeMonth(amount) {
    setCalendarMonth(prev => new Date(
      prev.getFullYear(),
      prev.getMonth() + amount,
      1
    ))
  }

  function openAddTask(date) {
    setTaskDate(date || selectedDate)
    setActive('My Tasks')
    setShowTaskForm(true)
  }

  function resetData() {
    if (window.confirm('Are you sure you want to reset all tasks and goals?')) {
      setTasks([])
      setGoals([])
    }
  }

  const firstDay = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth(),
    1
  ).getDay()

  const daysInMonth = new Date(
    calendarMonth.getFullYear(),
    calendarMonth.getMonth() + 1,
    0
  ).getDate()

  const calendarDays = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  while (calendarDays.length % 7 !== 0) calendarDays.push(null)

  const monthName = calendarMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const selectedTasks = tasks
    .filter(t => t.date === selectedDate)
    .sort((a, b) => (a.time || '').localeCompare(b.time || ''))

  const menuItems = ['Dashboard', 'My Tasks', 'Goal Tracker', 'Calendar', 'Analytics', 'Settings']

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">D</div>
          <div>
            <h2>Day Pilot</h2>
            <span>Plan. Focus. Achieve.</span>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>

        <nav className="navigation">
          {menuItems.map(item => (
            <button
              key={item}
              className={`nav-btn ${active === item ? 'active' : ''}`}
              onClick={() => setActive(item)}
            >
              {item === 'Dashboard' && '▦'}
              {item === 'My Tasks' && '✓'}
              {item === 'Goal Tracker' && '◎'}
              {item === 'Calendar' && '▣'}
              {item === 'Analytics' && '▥'}
              {item === 'Settings' && '⚙'}
              <span>{item}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <p>Stay focused.</p>
          <span>Make every day count!</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>{active}</h1>
            <p>Welcome to your personal productivity workspace.</p>
          </div>
          <div className="profile">DP</div>
        </header>

        {/* DASHBOARD */}
        {active === 'Dashboard' && (
          <>
            <section className="welcome-card">
              <div>
                <p className="eyebrow">YOUR DAILY WORKSPACE</p>
                <h2>Make today productive!</h2>
                <p>Organize your tasks and keep moving towards your goals.</p>
              </div>
              <div className="welcome-symbol">✦</div>
            </section>

            <section className="stats-grid">
              <div className="stat-card">
                <span>Total Tasks</span>
                <h2>{tasks.length}</h2>
                <small>All your tasks</small>
              </div>
              <div className="stat-card">
                <span>Completed</span>
                <h2>{completed}</h2>
                <small>Tasks finished</small>
              </div>
              <div className="stat-card">
                <span>Pending</span>
                <h2>{pending}</h2>
                <small>Tasks remaining</small>
              </div>
              <div className="stat-card">
                <span>Productivity</span>
                <h2>{percentage}%</h2>
                <small>Completion rate</small>
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Recent Tasks</h2>
                  <p>Your latest activities</p>
                </div>
                <button className="primary-btn" onClick={() => openAddTask(today)}>+ Add Task</button>
              </div>

              {tasks.length === 0 ? (
                <p className="empty-message">No tasks yet. Add your first task!</p>
              ) : tasks.slice(-5).reverse().map(task => (
                <div className="task-row" key={task.id}>
                  <span className={task.done ? 'task-done' : ''}>{task.title}</span>
                  <span className="category">{task.category}</span>
                  <span className="task-status">{task.done ? 'Completed' : 'Pending'}</span>
                </div>
              ))}
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Goal Overview</h2>
                  <p>Keep track of your progress</p>
                </div>
                <button className="secondary-btn" onClick={() => setActive('Goal Tracker')}>View Goals</button>
              </div>

              {goals.length === 0 ? (
                <p className="empty-message">No goals yet.</p>
              ) : goals.map(goal => (
                <div className="goal-item" key={goal.id}>
                  <div className="goal-heading">
                    <strong>{goal.title}</strong>
                    <span>{goal.progress}%</span>
                  </div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${goal.progress}%` }} />
                  </div>
                </div>
              ))}
            </section>
          </>
        )}

        {/* MY TASKS */}
        {active === 'My Tasks' && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>My Tasks</h2>
                <p>Create and manage your daily tasks.</p>
              </div>
              <button className="primary-btn" onClick={() => setShowTaskForm(!showTaskForm)}>
                {showTaskForm ? 'Close Form' : '+ Add Task'}
              </button>
            </div>

            {showTaskForm && (
              <form className="data-form" onSubmit={addTask}>
                <label>Task Title</label>
                <input value={taskTitle} onChange={e => setTaskTitle(e.target.value)} placeholder="Enter task name" required />

                <label>Category</label>
                <select value={taskCategory} onChange={e => setTaskCategory(e.target.value)}>
                  <option>Personal</option>
                  <option>Work</option>
                  <option>Learning</option>
                  <option>Health</option>
                </select>

                <label>Date</label>
                <input type="date" value={taskDate} onChange={e => setTaskDate(e.target.value)} required />

                <label>Time</label>
                <input type="time" value={taskTime} onChange={e => setTaskTime(e.target.value)} required />

                <button className="primary-btn" type="submit">Save Task</button>
              </form>
            )}

            {tasks.length === 0 ? (
              <p className="empty-message">No tasks available. Add a new task.</p>
            ) : tasks.map(task => (
              <div className="task-row task-management" key={task.id}>
                <input type="checkbox" checked={task.done} onChange={() => toggleTask(task.id)} />
                <div className="task-details">
                  <strong className={task.done ? 'task-done' : ''}>{task.title}</strong>
                  <small>{task.category} · {task.date} · {task.time}</small>
                </div>
                <span className="task-status">{task.done ? 'Completed' : 'Pending'}</span>
                <button className="delete-btn" onClick={() => deleteTask(task.id)}>Delete</button>
              </div>
            ))}
          </section>
        )}

        {/* GOAL TRACKER */}
        {active === 'Goal Tracker' && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <span>Total Goals</span>
                <h2>{goals.length}</h2>
              </div>
              <div className="stat-card">
                <span>Completed Goals</span>
                <h2>{completedGoals}</h2>
              </div>
              <div className="stat-card">
                <span>In Progress</span>
                <h2>{goals.length - completedGoals}</h2>
              </div>
              <div className="stat-card">
                <span>Average Progress</span>
                <h2>{goals.length ? Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length) : 0}%</h2>
              </div>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <div>
                  <h2>Goal Tracking</h2>
                  <p>Set goals and monitor your progress.</p>
                </div>
                <button className="primary-btn" onClick={() => setShowGoalForm(!showGoalForm)}>
                  {showGoalForm ? 'Close Form' : '+ Add Goal'}
                </button>
              </div>

              {showGoalForm && (
                <form className="data-form" onSubmit={addGoal}>
                  <label>Goal Title</label>
                  <input value={goalTitle} onChange={e => setGoalTitle(e.target.value)} placeholder="Enter your goal" required />

                  <label>Description</label>
                  <textarea value={goalDescription} onChange={e => setGoalDescription(e.target.value)} placeholder="Describe your goal..." rows="3" />

                  <label>Category</label>
                  <select value={goalCategory} onChange={e => setGoalCategory(e.target.value)}>
                    <option>Personal</option>
                    <option>Career</option>
                    <option>Learning</option>
                    <option>Health</option>
                    <option>Work</option>
                  </select>

                  <label>Target Date</label>
                  <input type="date" value={goalDate} min={today} onChange={e => setGoalDate(e.target.value)} required />

                  <label>Initial Progress (%)</label>
                  <input type="number" min="0" max="100" value={goalProgress} onChange={e => setGoalProgress(e.target.value)} />

                  <button className="primary-btn" type="submit">Save Goal</button>
                </form>
              )}

              {goals.length === 0 ? (
                <p className="empty-message">No goals yet. Add your first goal!</p>
              ) : goals.map(goal => (
                <div className="goal-card" key={goal.id}>
                  <div className="goal-heading">
                    <strong>{goal.title}</strong>
                    <strong>{goal.progress}%</strong>
                  </div>

                  <p>{goal.description}</p>
                  <small>{goal.category} · Target: {goal.targetDate}</small>

                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${goal.progress}%` }} />
                  </div>

                  <div className="goal-actions">
                    <button className="small-btn" onClick={() => updateGoal(goal.id, -10)}>-10%</button>
                    <button className="small-btn" onClick={() => updateGoal(goal.id, 10)}>+10%</button>
                    <button className="small-btn" onClick={() => updateGoal(goal.id, 100 - goal.progress)}>Complete</button>
                    <button className="delete-btn" onClick={() => deleteGoal(goal.id)}>Delete</button>
                  </div>
                </div>
              ))}
            </section>
          </>
        )}

        {/* CALENDAR */}
        {active === 'Calendar' && (
          <section className="panel">
            <div className="panel-heading">
              <div>
                <h2>My Calendar</h2>
                <p>View and manage your scheduled tasks.</p>
              </div>
              <button className="primary-btn" onClick={() => openAddTask(selectedDate)}>+ Add Task</button>
            </div>

            <div className="calendar-header">
              <button className="secondary-btn" onClick={() => changeMonth(-1)}>← Previous</button>
              <h2>{monthName}</h2>
              <button className="secondary-btn" onClick={() => changeMonth(1)}>Next →</button>
            </div>

            <div className="calendar-grid">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div className="calendar-weekday" key={day}>{day}</div>
              ))}

              {calendarDays.map((day, index) => {
                if (!day) return <div className="calendar-day empty-day" key={`empty-${index}`} />

                const date = new Date(
                  calendarMonth.getFullYear(),
                  calendarMonth.getMonth(),
                  day
                )
                const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
                const hasTasks = tasks.some(task => task.date === dateString)

                return (
                  <button
                    key={dateString}
                    className={`calendar-day ${selectedDate === dateString ? 'selected-day' : ''} ${today === dateString ? 'today-day' : ''}`}
                    onClick={() => setSelectedDate(dateString)}
                  >
                    <span>{day}</span>
                    {hasTasks && <span className="calendar-dot">●</span>}
                  </button>
                )
              })}
            </div>

            <div className="calendar-selected">
              <h3>Schedule for {selectedDate}</h3>

              {selectedTasks.length === 0 ? (
                <p className="empty-message">No tasks scheduled for this date.</p>
              ) : selectedTasks.map(task => (
                <div className="calendar-row" key={task.id}>
                  <strong>{task.time}</strong>
                  <div>
                    <span className={task.done ? 'task-done' : ''}>{task.title}</span>
                    <small>{task.category}</small>
                  </div>
                  <span className="task-status">{task.done ? 'Completed' : 'Pending'}</span>
                </div>
              ))}

              <button className="primary-btn" onClick={() => openAddTask(selectedDate)}>+ Schedule Task on This Date</button>
            </div>
          </section>
        )}

        {/* ANALYTICS */}
        {active === 'Analytics' && (
          <section className="panel">
            <h2>Productivity Analytics</h2>
            <p className="section-description">Understand your task completion and goal progress.</p>

            <section className="stats-grid">
              <div className="stat-card">
                <span>Total Tasks</span>
                <h2>{tasks.length}</h2>
              </div>
              <div className="stat-card">
                <span>Completed</span>
                <h2>{completed}</h2>
              </div>
              <div className="stat-card">
                <span>Pending</span>
                <h2>{pending}</h2>
              </div>
              <div className="stat-card">
                <span>Completion Rate</span>
                <h2>{percentage}%</h2>
              </div>
            </section>

            <h3 className="date-heading">Task Completion</h3>
            <div className="progress-track analytics-track">
              <div className="progress-fill" style={{ width: `${percentage}%` }} />
            </div>
            <p>{percentage}% of your tasks are completed.</p>

            <h3 className="date-heading">Goal Progress</h3>
            {goals.length === 0 ? (
              <p className="empty-message">No goals available.</p>
            ) : goals.map(goal => (
              <div className="goal-item" key={goal.id}>
                <div className="goal-heading">
                  <strong>{goal.title}</strong>
                  <span>{goal.progress}%</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${goal.progress}%` }} />
                </div>
              </div>
            ))}
          </section>
        )}

        {/* SETTINGS */}
        {active === 'Settings' && (
          <section className="panel">
            <h2>Settings</h2>
            <p className="section-description">Manage your Day Pilot workspace.</p>

            <div className="settings-item">
              <div>
                <strong>Application Name</strong>
                <p>Day Pilot</p>
              </div>
            </div>

            <div className="settings-item">
              <div>
                <strong>Application Description</strong>
                <p>AI Powered Daily Task and Goal Manager</p>
              </div>
            </div>

            <div className="settings-item">
              <div>
                <strong>Data Storage</strong>
                <p>Your tasks and goals are saved in this browser.</p>
              </div>
            </div>

            <div className="settings-item">
              <div>
                <strong>Version</strong>
                <p>Day Pilot v1.0</p>
              </div>
            </div>

            <div className="settings-item">
              <div>
                <strong>Reset Workspace</strong>
                <p>Delete all tasks and goals from this workspace.</p>
              </div>
              <button className="delete-btn" onClick={resetData}>Reset Data</button>
            </div>
          </section>
        )}

        <footer className="footer">
          Day Pilot © 2026 · Plan your day, achieve your goals.
        </footer>
      </main>
    </div>
  )
}

export default App