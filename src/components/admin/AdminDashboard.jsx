import React, { useState, useMemo } from 'react';
import useFirestore from '../../hooks/useFirestore';
import OverviewTab from './OverviewTab';
import QuestionsTab from './QuestionsTab';
import CorrelationsTab from './CorrelationsTab';
import InsightsTab from './InsightsTab';
import ExportTab from './ExportTab';
import { LayoutDashboard, ListFilter, GitGraph, BrainCircuit, Download, Filter } from 'lucide-react';

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [filters, setFilters] = useState({
    gender: 'all',
    age_range: 'all',
    location: 'all'
  });

  const { data: responses, loading: responsesLoading } = useFirestore('responses', { orderByField: 'timestamp' });
  const { data: analysisResults, loading: analysisLoading } = useFirestore('analysis_results', { orderByField: 'analysis_date' });

  // Filter Logic
  const filteredResponses = useMemo(() => {
    if (!responses) return [];
    return responses.filter(r => {
      if (filters.gender !== 'all' && r.gender !== filters.gender) return false;
      if (filters.age_range !== 'all' && r.age_range !== filters.age_range) return false;
      if (filters.location !== 'all' && r.location !== filters.location) return false;
      return true;
    });
  }, [responses, filters]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'questions', label: 'Questions', icon: ListFilter },
    { id: 'correlations', label: 'Correlations', icon: GitGraph },
    { id: 'insights', label: 'AI Insights', icon: BrainCircuit },
    { id: 'export', label: 'Export', icon: Download },
  ];

  if (responsesLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Dashboard Data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col md:flex-row">
      {/* Sidebar / Mobile Header */}
      <div className="w-full md:w-64 bg-white shadow-md z-10 flex flex-col">
        <div className="p-6 border-b border-gray-100">
          <h1 className="text-xl font-bold text-gray-800">Kenya Survey <span className="text-blue-600">Admin</span></h1>
          <p className="text-xs text-gray-400 mt-1">Research Dashboard 2026</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors
                ${activeTab === tab.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-600 hover:bg-gray-50'}
              `}
            >
              <tab.icon size={20} />
              <span>{tab.label}</span>
            </button>
          ))}

          {/* Filters Section */}
          <div className="mt-8 pt-6 border-t border-gray-100">
            <div className="flex items-center text-gray-500 mb-4 px-2">
              <Filter size={16} className="mr-2" />
              <span className="text-xs font-bold uppercase tracking-wider">Filters</span>
            </div>

            <div className="space-y-4 px-2">
              <div>
                <label className="text-xs text-gray-500 block mb-1">Gender</label>
                <select 
                  className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  value={filters.gender}
                  onChange={(e) => handleFilterChange('gender', e.target.value)}
                >
                  <option value="all">All Genders</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Prefer not to say">Other</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-500 block mb-1">Age Range</label>
                <select 
                  className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  value={filters.age_range}
                  onChange={(e) => handleFilterChange('age_range', e.target.value)}
                >
                  <option value="all">All Ages</option>
                  <option value="18-24">18-24</option>
                  <option value="25-34">25-34</option>
                  <option value="35-44">35-44</option>
                  <option value="45+">45+</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-500 block mb-1">Location</label>
                <select 
                  className="w-full text-sm border-gray-300 rounded-md shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  value={filters.location}
                  onChange={(e) => handleFilterChange('location', e.target.value)}
                >
                  <option value="all">All Locations</option>
                  <option value="Kenya (urban area)">Urban Kenya</option>
                  <option value="Kenya (rural area)">Rural Kenya</option>
                  <option value="Outside Kenya">Diaspora</option>
                </select>
              </div>
              
              <div className="pt-2 text-xs text-gray-400 text-center">
                Showing {filteredResponses.length} of {responses.length} responses
              </div>
            </div>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'overview' && <OverviewTab responses={filteredResponses} totalCount={responses.length} analysisResults={analysisResults[0]} />}
          {activeTab === 'questions' && <QuestionsTab responses={filteredResponses} />}
          {activeTab === 'correlations' && <CorrelationsTab responses={filteredResponses} />}
          {activeTab === 'insights' && <InsightsTab analysisResults={analysisResults} />}
          {activeTab === 'export' && <ExportTab responses={filteredResponses} analysisResults={analysisResults[0]} />}
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
