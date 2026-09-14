import React, { useState, useEffect } from 'react';
import api from '../services/api';
import PageHeader from '../components/PageHeader';
import Loader from '../components/Loader';
import EmptyState from '../components/EmptyState';
import { useNotification } from '../context/NotificationContext';
import Card from '../components/Card';
import Badge from '../components/Badge';

const Calendar = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const { notifyError } = useNotification();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const res = await api.get(`/calendar?startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`);
      setEvents(res.data || []);
    } catch (error) {
      notifyError('Failed to fetch calendar events');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, [currentDate]);

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  // Calendar Grid Logic
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const startDayOfWeek = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay(); // 0 is Sunday
  
  const daysArray = Array(startDayOfWeek).fill(null).concat(
    Array.from({ length: daysInMonth }, (_, i) => i + 1)
  );

  const getEventsForDay = (day) => {
    if (!day) return [];
    return events.filter(evt => {
      const evtDate = new Date(evt.date);
      return evtDate.getDate() === day &&
             evtDate.getMonth() === currentDate.getMonth() &&
             evtDate.getFullYear() === currentDate.getFullYear();
    });
  };

  const getEventsForSelectedDate = () => {
    if (!selectedDate) return [];
    return events.filter(evt => {
      const evtDate = new Date(evt.date);
      return evtDate.getDate() === selectedDate.getDate() &&
             evtDate.getMonth() === selectedDate.getMonth() &&
             evtDate.getFullYear() === selectedDate.getFullYear();
    });
  };

  const selectedEvents = getEventsForSelectedDate();

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <PageHeader title="Legal Calendar" subtitle="View all your upcoming hearings, appointments, and deadlines" />
        <div className="d-flex gap-2 align-items-center">
          <button className="btn btn-outline-primary" onClick={prevMonth}>&larr; Prev</button>
          <strong className="mx-3">{currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}</strong>
          <button className="btn btn-outline-primary" onClick={nextMonth}>Next &rarr;</button>
        </div>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <div className="row g-4">
          {/* Calendar Grid */}
          <div className="col-12 col-xl-8">
            <Card className="p-0 overflow-hidden">
              <div className="text-center bg-light border-bottom fw-bold text-muted py-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
                <div>Sun</div>
                <div>Mon</div>
                <div>Tue</div>
                <div>Wed</div>
                <div>Thu</div>
                <div>Fri</div>
                <div>Sat</div>
              </div>
              
              <div className="border-start border-top" style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
                {daysArray.map((day, idx) => {
                  const dayEvents = getEventsForDay(day);
                  const isSelected = selectedDate && day === selectedDate.getDate() && 
                                     currentDate.getMonth() === selectedDate.getMonth() &&
                                     currentDate.getFullYear() === selectedDate.getFullYear();
                                     
                  const isToday = day === new Date().getDate() && 
                                  currentDate.getMonth() === new Date().getMonth() &&
                                  currentDate.getFullYear() === new Date().getFullYear();

                  return (
                    <div 
                      key={idx} 
                      onClick={() => day && setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
                      className={`border-end border-bottom p-1 p-md-2 ${day ? 'cursor-pointer' : 'bg-light'}`}
                      style={{ 
                        minHeight: '100px',
                        minWidth: 0,
                        backgroundColor: isSelected ? '#eef2ff' : isToday ? '#f8f9fa' : 'white',
                        cursor: day ? 'pointer' : 'default',
                        transition: 'background-color 0.2s',
                        overflow: 'hidden'
                      }}
                      onMouseEnter={(e) => { if(day && !isSelected) e.currentTarget.style.backgroundColor = '#f8f9fa'; }}
                      onMouseLeave={(e) => { if(day && !isSelected) e.currentTarget.style.backgroundColor = isToday ? '#f8f9fa' : 'white'; }}
                    >
                      {day && (
                        <div className="d-flex flex-column h-100" style={{ minWidth: 0 }}>
                          <div className={`fw-bold mb-1 ${isToday ? 'text-primary' : ''}`}>
                            {day}
                          </div>
                          <div className="overflow-hidden" style={{ maxHeight: '75px' }}>
                            {dayEvents.map((evt, eIdx) => (
                              <div 
                                key={eIdx}
                                className={`px-1 py-1 mb-1 text-white text-truncate d-block w-100 ${evt.type === 'HEARING' ? 'bg-danger' : evt.type === 'APPOINTMENT' ? 'bg-primary' : 'bg-warning'}`}
                                style={{ 
                                  fontSize: '0.75rem', 
                                  borderRadius: '4px'
                                }}
                                title={evt.title}
                              >
                                {evt.title}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Selected Date Details */}
          <div className="col-12 col-xl-4">
            <Card className="h-100 bg-light">
              <h5 className="border-bottom pb-2 mb-3">
                {selectedDate ? selectedDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }) : 'Select a date'}
              </h5>
              
              {!selectedDate ? (
                <p className="text-muted text-center mt-5">Click on a date in the calendar to view scheduled events.</p>
              ) : selectedEvents.length === 0 ? (
                <p className="text-muted text-center mt-5">No events scheduled for this day.</p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {selectedEvents.map((evt, idx) => (
                    <div key={idx} className="bg-white border rounded p-3 shadow-sm">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <Badge variant={evt.type === 'HEARING' ? 'danger' : evt.type === 'APPOINTMENT' ? 'primary' : 'warning'}>{evt.type}</Badge>
                        <small className="text-muted fw-bold">
                          {evt.time || 'All Day'}
                        </small>
                      </div>
                      <h6 className="mb-1">{evt.title}</h6>
                      {evt.description && <p className="text-muted small mb-0 mt-1">{evt.description}</p>}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default Calendar;
