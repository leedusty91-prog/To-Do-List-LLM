import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import './TodoItem.css';

export default function TodoItem({ todo, onDelete, onToggle }) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleCheckboxChange = (e) => {
    if (!todo.completed) {
      setIsAnimating(true);
      const rect = e.target.getBoundingClientRect();
      const x = (rect.left + rect.width / 2) / window.innerWidth;
      const y = (rect.top + rect.height / 2) / window.innerHeight;

      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

      const randomInRange = (min, max) => Math.random() * (max - min) + min;

      const interval = setInterval(function() {
        const particleCount = 50;
        // since particles fall down, start a bit higher than random
        confetti({
          ...defaults, particleCount,
          origin: { x: x, y: y },
          colors: ['#f59e0b', '#fbbf24', '#fcd34d', '#10b981', '#ffffff'] // Sunflower & green leaf colors
        });
      }, 250);

      setTimeout(() => {
        clearInterval(interval);
        setIsAnimating(false);
      }, 800);
    }
    onToggle(todo.id);
  };

  return (
    <div className={`todo-item glass-panel ${todo.completed ? 'completed' : ''} ${isAnimating ? 'completing-animation' : ''}`}>
      <div className="todo-content">
        <div className="todo-header">
          <label className="checkbox-container">
            <input 
              type="checkbox" 
              checked={todo.completed || false} 
              onChange={handleCheckboxChange} 
            />
            <span className="checkmark"></span>
          </label>
          <span className="todo-time">{todo.time}</span>
        </div>
        <h3 className="todo-task">{todo.task}</h3>
        {todo.notes && <p className="todo-notes">{todo.notes}</p>}
      </div>
      <button className="delete-btn" onClick={() => onDelete(todo.id)} aria-label="Delete">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="3 6 5 6 21 6"></polyline>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
        </svg>
      </button>
    </div>
  );
}
