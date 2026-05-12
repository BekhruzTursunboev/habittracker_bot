import { useState, useEffect } from 'react'
import WebApp from '@twa-dev/sdk'
import { Plus, Check, X, ListTodo } from 'lucide-react'
import './index.css'

interface Habit {
  id: string
  title: string
  completed: boolean
  streak: number
}

function App() {
  const [habits, setHabits] = useState<Habit[]>(() => {
    const saved = localStorage.getItem('habits')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {
        return []
      }
    }
    return [
      { id: '1', title: 'Drink Water', completed: false, streak: 3 },
      { id: '2', title: 'Read 10 Pages', completed: true, streak: 5 },
      { id: '3', title: 'Workout', completed: false, streak: 12 },
    ]
  })

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [newHabitTitle, setNewHabitTitle] = useState('')

  useEffect(() => {
    try {
      if (WebApp) {
        WebApp.ready()
        WebApp.expand()
      }
    } catch (e) {
      console.error('Telegram WebApp error:', e)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('habits', JSON.stringify(habits))
  }, [habits])

  const toggleHabit = (id: string) => {
    setHabits(habits.map(habit => {
      if (habit.id === id) {
        const isCompleted = !habit.completed
        return {
          ...habit,
          completed: isCompleted,
          streak: isCompleted ? habit.streak + 1 : Math.max(0, habit.streak - 1)
        }
      }
      return habit
    }))
    
    // Provide haptic feedback if available
    if (WebApp?.HapticFeedback) {
      WebApp.HapticFeedback.impactOccurred('medium')
    }
  }

  const addHabit = () => {
    if (!newHabitTitle.trim()) return
    
    const newHabit: Habit = {
      id: Date.now().toString(),
      title: newHabitTitle.trim(),
      completed: false,
      streak: 0
    }
    
    setHabits([...habits, newHabit])
    setNewHabitTitle('')
    setIsModalOpen(false)
    
    if (WebApp?.HapticFeedback) {
      WebApp.HapticFeedback.notificationOccurred('success')
    }
  }

  const completedCount = habits.filter(h => h.completed).length
  const totalCount = habits.length
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  })

  const userName = WebApp?.initDataUnsafe?.user?.first_name || 'Friend'

  return (
    <div className="container">
      <div className="header">
        <div>
          <div className="date-display">{today}</div>
          <h1>Hi, {userName}!</h1>
          <div className="subtitle">Let's build good habits today.</div>
        </div>
      </div>

      <div className="progress-container">
        <div className="progress-text">
          <div className="progress-title">Daily Progress</div>
          <div className="progress-subtitle">{completedCount} of {totalCount} completed</div>
        </div>
        <div 
          className="progress-circle" 
          style={{ '--progress': `${progress}%` } as React.CSSProperties}
        >
          <span>{progress}%</span>
        </div>
      </div>

      <div className="habit-list">
        {habits.length === 0 ? (
          <div className="empty-state">
            <ListTodo size={48} className="empty-icon" />
            <h3>No habits yet</h3>
            <p>Add a new habit to get started</p>
          </div>
        ) : (
          habits.map(habit => (
            <div 
              key={habit.id} 
              className={`habit-card ${habit.completed ? 'completed' : ''}`}
              onClick={() => toggleHabit(habit.id)}
            >
              <div className="checkbox">
                {habit.completed && <Check size={18} strokeWidth={3} />}
              </div>
              <div className="habit-info">
                <div className="habit-title">{habit.title}</div>
                <div className="habit-streak">
                  🔥 {habit.streak} day streak
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <button 
        className="btn-primary"
        onClick={() => {
          setIsModalOpen(true)
          if (WebApp?.HapticFeedback) {
            WebApp.HapticFeedback.impactOccurred('light')
          }
        }}
      >
        <Plus size={24} />
        Add New Habit
      </button>

      <div className={`modal-overlay ${isModalOpen ? 'open' : ''}`}>
        <div className="modal-content">
          <div className="modal-header">
            <div className="modal-title">New Habit</div>
            <button className="icon-btn" onClick={() => setIsModalOpen(false)}>
              <X size={24} />
            </button>
          </div>
          
          <div className="input-group">
            <input 
              type="text" 
              className="input-field" 
              placeholder="E.g. Meditate for 10 min"
              value={newHabitTitle}
              onChange={(e) => setNewHabitTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') addHabit()
              }}
              autoFocus={isModalOpen}
            />
          </div>
          
          <button 
            className="btn-primary" 
            onClick={addHabit}
            disabled={!newHabitTitle.trim()}
          >
            Create Habit
          </button>
        </div>
      </div>
    </div>
  )
}

export default App
