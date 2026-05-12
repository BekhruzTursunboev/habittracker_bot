import { useState, useEffect } from 'react'
import WebApp from '@twa-dev/sdk'
import { Plus, Check, X, ListTodo, Trash2 } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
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
    
    // Check for 100% completion
    setTimeout(() => {
      const updatedHabits = JSON.parse(localStorage.getItem('habits') || '[]');
      const completedCount = updatedHabits.filter((h: Habit) => h.completed).length;
      if (completedCount === updatedHabits.length && updatedHabits.length > 0) {
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#000000', '#ffffff', '#8e8e93']
        });
        if (WebApp?.HapticFeedback) {
          WebApp.HapticFeedback.notificationOccurred('success')
        }
      } else {
        if (WebApp?.HapticFeedback) {
          WebApp.HapticFeedback.impactOccurred('medium')
        }
      }
    }, 50)
  }

  const deleteHabit = (id: string, e: React.MouseEvent) => {
    e.stopPropagation()
    setHabits(habits.filter(h => h.id !== id))
    if (WebApp?.HapticFeedback) {
      WebApp.HapticFeedback.impactOccurred('rigid')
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
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="header"
      >
        <div>
          <div className="date-display">{today}</div>
          <h1>Hi, {userName}!</h1>
          <div className="subtitle">Let's build good habits today.</div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        className="progress-container"
      >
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
      </motion.div>

      <div className="habit-list">
        <AnimatePresence>
          {habits.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="empty-state"
            >
              <ListTodo size={48} className="empty-icon" />
              <h3>No habits yet</h3>
              <p>Add a new habit to get started</p>
            </motion.div>
          ) : (
            habits.map((habit, index) => (
              <motion.div 
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -50, scale: 0.9 }}
                transition={{ delay: index * 0.05 }}
                key={habit.id} 
                className={`habit-card ${habit.completed ? 'completed' : ''}`}
                onClick={() => toggleHabit(habit.id)}
              >
                <div className="checkbox">
                  {habit.completed && <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><Check size={18} strokeWidth={3} /></motion.div>}
                </div>
                <div className="habit-info">
                  <div className="habit-title">{habit.title}</div>
                  <div className="habit-streak">
                    🔥 {habit.streak} day streak
                  </div>
                </div>
                <button 
                  className="delete-btn" 
                  onClick={(e) => deleteHabit(habit.id, e)}
                >
                  <Trash2 size={20} />
                </button>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>

      <motion.button 
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.96 }}
        className="btn-primary"
        style={{ position: 'fixed', bottom: '24px', left: '24px', right: '24px', width: 'auto' }}
        onClick={() => {
          setIsModalOpen(true)
          if (WebApp?.HapticFeedback) {
            WebApp.HapticFeedback.impactOccurred('light')
          }
        }}
      >
        <Plus size={24} />
        Add New Habit
      </motion.button>

      <AnimatePresence>
        {isModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="modal-overlay"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="modal-content"
              onClick={e => e.stopPropagation()}
            >
              <div className="modal-header">
                <div className="modal-title">New Habit</div>
                <button className="icon-btn" onClick={() => setIsModalOpen(false)}>
                  <X size={20} />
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
                  autoFocus
                />
              </div>
              
              <motion.button 
                whileTap={{ scale: 0.96 }}
                className="btn-primary" 
                style={{ marginTop: 0 }}
                onClick={addHabit}
                disabled={!newHabitTitle.trim()}
              >
                Create Habit
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default App
