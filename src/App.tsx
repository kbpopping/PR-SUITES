/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Bookings } from './pages/Bookings';
import { Invoices } from './pages/Invoices';
import { Messages } from './pages/Messages';
import { CalendarView } from './pages/CalendarView';
import { Revenue } from './pages/Revenue';
import { Leads } from './pages/Leads';
import { Settings } from './pages/Settings';
import { BookingProvider } from './contexts/BookingContext';
import { LeadsProvider } from './contexts/LeadsContext';
import { InvoicesProvider } from './contexts/InvoicesContext';

export default function App() {
  return (
    <LeadsProvider>
      <InvoicesProvider>
        <BookingProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Layout />}>
                <Route index element={<Dashboard />} />
                <Route path="bookings" element={<Bookings />} />
                <Route path="invoices" element={<Invoices />} />
                <Route path="messages" element={<Messages />} />
                <Route path="calendar" element={<CalendarView />} />
                <Route path="revenue" element={<Revenue />} />
                <Route path="leads" element={<Leads />} />
                <Route path="settings" element={<Settings />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </BookingProvider>
      </InvoicesProvider>
    </LeadsProvider>
  );
}
