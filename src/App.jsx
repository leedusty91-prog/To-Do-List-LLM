import React, { useState, useEffect } from 'react';
import InputArea from './components/InputArea';
import TodoItem from './components/TodoItem';
import CalendarView from './components/CalendarView';
import { parseTodoText } from './services/llm';
import InteractiveBackground from './components/InteractiveBackground';

export default function App() {
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem('sunflower-todos');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'calendar'
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    localStorage.setItem('sunflower-todos', JSON.stringify(todos));
  }, [todos]);

  const handleAddTodo = async (text) => {
    setIsProcessing(true);
    setErrorMsg('');
    try {
      // Pass the text to LLM service
      const parsedDataArray = await parseTodoText(text);
      
      const newTodos = parsedDataArray.map((parsedData, index) => ({
        id: Date.now().toString() + '-' + index,
        time: parsedData.time || 'Anytime',
        date: parsedData.date || new Date().toISOString().split('T')[0],
        task: parsedData.task || text,
        notes: parsedData.notes || '',
        completed: false
      }));
      
      setTodos(prev => [...newTodos, ...prev]);
    } catch (error) {
      setErrorMsg(`解析失败: ${error.message}`);
      console.error(error);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDelete = (id) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const handleToggle = (id) => {
    setTodos(prev => prev.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const getLastWeekRange = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const daysSinceMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
    
    const lastWeekStart = new Date(today);
    lastWeekStart.setDate(today.getDate() - daysSinceMonday - 7);
    lastWeekStart.setHours(0, 0, 0, 0);

    const lastWeekEnd = new Date(today);
    lastWeekEnd.setDate(today.getDate() - daysSinceMonday - 1);
    lastWeekEnd.setHours(23, 59, 59, 999);

    return { start: lastWeekStart, end: lastWeekEnd };
  };

  const getDisplayedTodos = () => {
    if (viewMode === 'calendar') {
      return selectedDate ? todos.filter(t => t.date === selectedDate) : [];
    } else if (viewMode === 'lastWeek') {
      const { start, end } = getLastWeekRange();
      return todos.filter(t => {
        if (!t.date) return false;
        const [y, m, d] = t.date.split('-');
        const tDate = new Date(y, m - 1, d);
        return tDate >= start && tDate <= end;
      });
    }
    return todos;
  };

  const displayedTodos = getDisplayedTodos();

  return (
    <>
      <InteractiveBackground />
      <div className="app-container">
        <header className="app-header">
        <div className="title-wrapper">
          <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="var(--primary)" stroke="var(--primary-hover)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="sun-icon">
            <circle cx="12" cy="12" r="4"></circle>
            <path d="M12 2v2"></path>
            <path d="M12 20v2"></path>
            <path d="m4.93 4.93 1.41 1.41"></path>
            <path d="m17.66 17.66 1.41 1.41"></path>
            <path d="M2 12h2"></path>
            <path d="M20 12h2"></path>
            <path d="m6.34 17.66-1.41 1.41"></path>
            <path d="m19.07 4.93-1.41 1.41"></path>
          </svg>
          <h1>Sunflower To-Do</h1>
        </div>
        <p className="subtitle">Tell me what to do, I'll organize it for you.</p>
      </header>

      <main>
        <InputArea onSubmit={handleAddTodo} isProcessing={isProcessing} />
        
        {errorMsg && (
          <div className="error-message">
            {errorMsg}
          </div>
        )}

        <div className="view-toggle">
          <button 
            className={`toggle-btn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
          >
            List View
          </button>
          <button 
            className={`toggle-btn ${viewMode === 'calendar' ? 'active' : ''}`}
            onClick={() => setViewMode('calendar')}
          >
            Calendar View
          </button>
          <button 
            className={`toggle-btn ${viewMode === 'lastWeek' ? 'active' : ''}`}
            onClick={() => setViewMode('lastWeek')}
          >
            Last Week
          </button>
        </div>

        {viewMode === 'calendar' && (
          <CalendarView 
            todos={todos} 
            selectedDate={selectedDate} 
            onSelectDate={setSelectedDate} 
          />
        )}

        <div className="todo-list">
          {displayedTodos.length === 0 ? (
            <div className="empty-state">
              <p>
                {viewMode === 'calendar' 
                  ? (selectedDate ? 'No tasks for this date.' : 'Select a date to view tasks.') 
                  : viewMode === 'lastWeek'
                  ? 'No tasks from last week.'
                  : 'No tasks yet. Try adding one with text or voice!'}
              </p>
            </div>
          ) : (
            displayedTodos.map(todo => (
              <TodoItem 
                key={todo.id} 
                todo={todo} 
                onDelete={handleDelete}
                onToggle={handleToggle}
              />
            ))
          )}
        </div>
      </main>
      
      <style>{`
        .app-container {
          width: 100%;
          z-index: 1;
        }
        .app-header {
          text-align: center;
          margin-bottom: 2.5rem;
          padding: 2rem;
          border-radius: var(--radius);
          background: rgba(255, 255, 255, 0.15);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          box-shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.2);
          transform: translateY(0);
          transition: transform 0.3s ease;
        }
        .app-header:hover {
          transform: translateY(-5px);
        }
        .title-wrapper {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 12px;
          margin-bottom: 0.5rem;
        }
        h1 {
          font-size: 3rem;
          font-weight: 900;
          letter-spacing: -1px;
          background: linear-gradient(135deg, #ffffff 0%, #fde047 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          filter: drop-shadow(0 4px 6px rgba(0,0,0,0.3));
        }
        .sun-icon {
          animation: spin 20s linear infinite;
          filter: drop-shadow(0 0 8px rgba(253, 224, 71, 0.6));
          stroke: #fde047;
          fill: rgba(253, 224, 71, 0.2);
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .subtitle {
          color: rgba(255, 255, 255, 0.9);
          font-size: 1.1rem;
          font-weight: 500;
          text-shadow: 0 2px 4px rgba(0,0,0,0.4);
        }
        .error-message {
          color: #fff;
          background: rgba(239, 68, 68, 0.8);
          backdrop-filter: blur(8px);
          padding: 1rem;
          border-radius: 12px;
          margin-bottom: 1.5rem;
          text-align: center;
          font-weight: 600;
          box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
        }
        .empty-state {
          text-align: center;
          color: #fff;
          padding: 3rem 0;
          font-weight: 500;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
          background: rgba(0, 0, 0, 0.2);
          border-radius: 16px;
          backdrop-filter: blur(8px);
        }
        .view-toggle {
          display: flex;
          justify-content: center;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }
        .toggle-btn {
          padding: 0.6rem 2rem;
          border-radius: 30px;
          border: 1px solid rgba(255, 255, 255, 0.3);
          background: rgba(255, 255, 255, 0.2);
          backdrop-filter: blur(8px);
          color: #fff;
          font-weight: 600;
          cursor: pointer;
          transition: var(--transition);
          box-shadow: 0 4px 12px rgba(0,0,0,0.1);
        }
        .toggle-btn:hover {
          background: rgba(255, 255, 255, 0.3);
          transform: translateY(-2px);
        }
        .toggle-btn.active {
          background: var(--primary);
          color: white;
          border-color: var(--primary);
          box-shadow: 0 6px 16px rgba(245, 158, 11, 0.4);
        }
      `}</style>
      </div>
    </>
  );
}
