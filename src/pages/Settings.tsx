import React, { useState } from 'react';
import { User, Bell, Shield, CreditCard, Camera } from 'lucide-react';
import { cn } from '../lib/utils';

const tabs = [
  { id: 'profile', name: 'Profile', icon: User },
  { id: 'notifications', name: 'Notifications', icon: Bell },
  { id: 'security', name: 'Security', icon: Shield },
  { id: 'billing', name: 'Billing', icon: CreditCard },
];

export function Settings() {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-text-main-light">Account Settings</h1>
        <p className="text-sm text-text-muted-light mt-1">Manage your account preferences and settings</p>
      </div>

      <div className="bg-surface-light rounded-xl border border-border-light shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[500px]">
        {/* Settings Sidebar */}
        <div className="w-full md:w-64 border-b md:border-b-0 md:border-r border-border-light p-4 shrink-0">
          <nav className="flex md:flex-col gap-1 overflow-x-auto pb-2 md:pb-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap",
                  activeTab === tab.id
                    ? "bg-primary/10 text-primary"
                    : "text-text-muted-light hover:bg-bg-light hover:text-text-main-light"
                )}
              >
                <tab.icon className="w-5 h-5" />
                {tab.name}
              </button>
            ))}
          </nav>
        </div>

        {/* Settings Content */}
        <div className="flex-1 p-6 md:p-8">
          {activeTab === 'profile' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-lg font-bold text-text-main-light mb-4">Profile Information</h2>
                <div className="flex items-center gap-6">
                  <div className="relative">
                    <img 
                      src="https://picsum.photos/seed/avatar/80/80" 
                      alt="Profile" 
                      className="w-20 h-20 rounded-full object-cover border-2 border-surface-light shadow-sm"
                      referrerPolicy="no-referrer"
                    />
                    <button className="absolute bottom-0 right-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center shadow-sm hover:bg-primary/90 transition-colors">
                      <Camera className="w-3 h-3" />
                    </button>
                  </div>
                  <div>
                    <h3 className="font-medium text-text-main-light">Profile Photo</h3>
                    <p className="text-xs text-text-muted-light mt-1">JPG, GIF or PNG. Max size of 800K</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-main-light">First Name</label>
                  <input 
                    type="text" 
                    defaultValue="Admin"
                    className="w-full px-4 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-text-main-light">Last Name</label>
                  <input 
                    type="text" 
                    defaultValue="User"
                    className="w-full px-4 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium text-text-main-light">Email Address</label>
                  <input 
                    type="email" 
                    defaultValue="admin@prsuites.com"
                    className="w-full px-4 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <label className="text-sm font-medium text-text-main-light">Bio</label>
                  <textarea 
                    rows={4}
                    placeholder="Write a few sentences about yourself..."
                    className="w-full px-4 py-2 bg-bg-light border border-border-light rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                  ></textarea>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-border-light">
                <button className="px-6 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
                  Save Changes
                </button>
              </div>
            </div>
          )}

          {activeTab !== 'profile' && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
              <div className="w-16 h-16 bg-bg-light rounded-full flex items-center justify-center">
                {activeTab === 'notifications' && <Bell className="w-8 h-8 text-text-muted-light" />}
                {activeTab === 'security' && <Shield className="w-8 h-8 text-text-muted-light" />}
                {activeTab === 'billing' && <CreditCard className="w-8 h-8 text-text-muted-light" />}
              </div>
              <div>
                <h3 className="text-lg font-medium text-text-main-light capitalize">{activeTab} Settings</h3>
                <p className="text-sm text-text-muted-light mt-1">This section is under construction.</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
