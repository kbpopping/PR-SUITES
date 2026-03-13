import React from 'react';

export function CalendarView() {
  return (
    <div className="space-y-6 h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center justify-between shrink-0">
        <h1 className="text-2xl font-bold text-text-main-light">Calendar</h1>
        <div className="flex items-center gap-2">
          <button className="px-3 py-1.5 border border-border-light rounded-lg text-sm font-medium hover:bg-bg-light">Today</button>
          <div className="flex items-center border border-border-light rounded-lg overflow-hidden">
            <button className="px-3 py-1.5 text-sm font-medium hover:bg-bg-light border-r border-border-light">&lt;</button>
            <button className="px-3 py-1.5 text-sm font-medium hover:bg-bg-light">&gt;</button>
          </div>
        </div>
      </div>
      <div className="bg-surface-light rounded-xl border border-border-light flex-1 flex items-center justify-center text-text-muted-light">
        Calendar grid will go here.
      </div>
    </div>
  );
}
