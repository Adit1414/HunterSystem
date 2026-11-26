import React, { useState } from 'react';
import './ActivityCalendar.css';

const ActivityCalendar = ({ history, blessingDates = {} }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  
  const firstDay = new Date(year, month, 1);
  const startingDayOfWeek = firstDay.getDay(); // 0 (Sun) to 6 (Sat)
  
  const lastDay = new Date(year, month + 1, 0);
  const totalDays = lastDay.getDate();
  
  const days = [];
  
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push({ padded: true, key: `pad-start-${i}` });
  }
  
  for (let d = 1; d <= totalDays; d++) {
    const dateObj = new Date(year, month, d);
    const yyyy = dateObj.getFullYear();
    const mm = String(dateObj.getMonth() + 1).padStart(2, '0');
    const dd = String(dateObj.getDate()).padStart(2, '0');
    const dateStr = `${yyyy}-${mm}-${dd}`;
    
    // Check history object sent from backend mapping 'YYYY-MM-DD' to completion count
    const completions = history ? (history[dateStr] || 0) : 0;
    
    days.push({ 
      padded: false, 
      date: d, 
      dateStr,
      completions,
      blessingUsed: !!blessingDates[dateStr],
      isActive: completions >= 3,
      key: `day-${d}`
    });
  }
  
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const currentMonthName = monthNames[month];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  return (
    <div className="activity-calendar">
      <div className="calendar-header">
        <h3 className="section-title">Daily Quests Activity Calendar</h3>
        <div className="calendar-navigation">
          <button className="nav-btn" onClick={handlePrevMonth}>&larr;</button>
          <h4>{currentMonthName} {year}</h4>
          <button className="nav-btn" onClick={handleNextMonth}>&rarr;</button>
        </div>
      </div>
      <div className="calendar-grid">
        <div className="weekday-header">Sun</div>
        <div className="weekday-header">Mon</div>
        <div className="weekday-header">Tue</div>
        <div className="weekday-header">Wed</div>
        <div className="weekday-header">Thu</div>
        <div className="weekday-header">Fri</div>
        <div className="weekday-header">Sat</div>
        
        {days.map((day) => (
          <div 
            key={day.key} 
            className={`calendar-day ${day.padded ? 'padded' : ''} ${!day.padded ? (day.isActive ? 'active-day' : 'inactive-day') : ''} ${day.blessingUsed ? 'blessing-day' : ''}`}
            title={!day.padded ? (day.blessingUsed ? `${day.dateStr}: Ice Monarch's Blessing used — streak protected` : `${day.dateStr}: ${day.completions} daily quests completed`) : ''}
            aria-label={day.blessingUsed ? `${day.dateStr}: Ice Monarch's Blessing used, streak protected` : undefined}
          >
            {day.blessingUsed && (
              <svg className="calendar-icicles" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0 0H100V7L93 5 89 26 84 7 76 5 72 17 67 5 58 8 53 32 47 6 36 5 31 22 26 6 17 8 12 29 7 6 0 8Z" />
                <path d="M0 100H100V93L92 95 87 78 82 94 70 93 65 83 60 95 46 92 41 76 36 94 23 93 18 81 13 95 0 92Z" />
              </svg>
            )}
            {!day.padded && <span>{day.date}</span>}
          </div>
        ))}
      </div>
      <p className="calendar-blessing-legend">❄ Icicles mark days protected by Ice Monarch’s Blessing.</p>
    </div>
  );
};

export default ActivityCalendar;
