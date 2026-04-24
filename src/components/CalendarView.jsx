import React, { useState } from 'react';
import './CalendarView.css';

export default function CalendarView({ todos, selectedDate, onSelectDate }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const getDaysInMonth = (year, month) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year, month) => {
    return new Date(year, month, 1).getDay();
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const daysInMonth = getDaysInMonth(year, month);
  const firstDay = getFirstDayOfMonth(year, month);

  const monthNames = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  const days = [];
  for (let i = 0; i < firstDay; i++) {
    days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
  }

  for (let i = 1; i <= daysInMonth; i++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
    const dayTodos = todos.filter(t => t.date === dateStr);
    const isSelected = selectedDate === dateStr;
    const isToday = new Date().toISOString().split('T')[0] === dateStr;

    days.push(
      <div 
        key={i} 
        className={`calendar-day ${isSelected ? 'selected' : ''} ${isToday ? 'today' : ''} ${dayTodos.length > 0 ? 'has-tasks' : ''}`}
        onClick={() => onSelectDate(isSelected ? null : dateStr)}
      >
        <span className="day-number">{i}</span>
        {dayTodos.length > 0 && (
          <div className="task-indicators">
            {dayTodos.slice(0, 3).map((t, idx) => (
              <span key={idx} className={`task-dot ${t.completed ? 'completed' : ''}`}></span>
            ))}
            {dayTodos.length > 3 && <span className="task-dot-more">+</span>}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="calendar-container glass-panel">
      <div className="calendar-header">
        <button className="icon-btn" onClick={handlePrevMonth}>&lt;</button>
        <h3>{monthNames[month]} {year}</h3>
        <button className="icon-btn" onClick={handleNextMonth}>&gt;</button>
      </div>
      <div className="calendar-grid">
        <div className="calendar-weekday">Su</div>
        <div className="calendar-weekday">Mo</div>
        <div className="calendar-weekday">Tu</div>
        <div className="calendar-weekday">We</div>
        <div className="calendar-weekday">Th</div>
        <div className="calendar-weekday">Fr</div>
        <div className="calendar-weekday">Sa</div>
        {days}
      </div>
    </div>
  );
}
