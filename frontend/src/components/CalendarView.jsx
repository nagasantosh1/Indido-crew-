import { useState, useEffect } from "react";
import { getRosterCalendar } from "../api";

export default function CalendarView({ startDate, endDate, refreshKey }) {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (startDate && endDate) {
      loadCalendarData();
    }
  }, [startDate, endDate, refreshKey]);

  const loadCalendarData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getRosterCalendar({
        start_date: startDate,
        end_date: endDate
      });
      setEvents(data.events || []);
    } catch (err) {
      setError("Failed to load calendar data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 text-red-700 p-4 rounded-md">
        {error}
      </div>
    );
  }

  // Group events by date for timeline view
  const eventsByDate = {};
  events.forEach(event => {
    const dateKey = new Date(event.start).toISOString().split('T')[0];
    if (!eventsByDate[dateKey]) {
      eventsByDate[dateKey] = [];
    }
    eventsByDate[dateKey].push(event);
  });

  const sortedDates = Object.keys(eventsByDate).sort();

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-800">Roster Calendar</h2>
        <p className="text-sm text-gray-500 mt-1">Daily/weekly/monthly roster visualization</p>
      </div>
      
      <div className="p-6">
        {sortedDates.length === 0 ? (
          <div className="text-center py-8">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No roster data</h3>
            <p className="mt-1 text-sm text-gray-500">Generate a roster to see the calendar view</p>
          </div>
        ) : (
          <div className="space-y-6">
            {sortedDates.map(date => (
              <div key={date} className="border border-gray-200 rounded-lg">
                <div className="bg-gray-50 px-4 py-2 border-b border-gray-200">
                  <h3 className="font-medium text-gray-800">{formatDate(date)}</h3>
                </div>
                <div className="p-4">
                  <div className="space-y-3">
                    {eventsByDate[date].map(event => (
                      <div 
                        key={event.id} 
                        className="flex items-center p-3 rounded-md border"
                        style={{ borderLeftColor: event.color, borderLeftWidth: '4px' }}
                      >
                        <div className="flex-shrink-0 w-3 h-3 rounded-full" style={{ backgroundColor: event.color }}></div>
                        <div className="ml-3 flex-1">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{event.flight_no}</p>
                              <p className="text-xs text-gray-500">{event.crew_name} ({event.crew_role})</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-gray-500">{formatTime(event.start)} - {formatTime(event.end)}</p>
                              <p className="text-xs text-gray-500">{event.dep_iata} → {event.arr_iata}</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}