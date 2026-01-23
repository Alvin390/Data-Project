import React, { useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, 
  PieChart, Pie, Cell, LineChart, Line 
} from 'recharts';
import { Users, CheckCircle, Clock, Activity } from 'lucide-react';
import { aggregateDemographics } from '../../utils/dataProcessing';

const COLORS = ['#3b82f6', '#ec4899', '#9ca3af', '#10b981', '#f59e0b', '#8b5cf6'];

const MetricCard = ({ title, value, subtext, icon: Icon, color }) => (
  <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100 flex items-start justify-between">
    <div>
      <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900">{value}</h3>
      {subtext && <p className="text-xs text-gray-400 mt-2">{subtext}</p>}
    </div>
    <div className={`p-3 rounded-lg ${color} bg-opacity-10`}>
      <Icon className={`w-6 h-6 ${color.replace('bg-', 'text-')}`} />
    </div>
  </div>
);

const OverviewTab = ({ responses, totalCount, analysisResults }) => {
  const demographics = useMemo(() => aggregateDemographics(responses), [responses]);

  // Transform data for charts
  const genderData = useMemo(() => {
    return Object.entries(demographics.gender || {}).map(([name, value]) => ({ name, value }));
  }, [demographics]);

  const ageData = useMemo(() => {
    const order = ['18-24', '25-34', '35-44', '45+'];
    return order.map(range => ({
      name: range,
      count: demographics.age_range?.[range] || 0
    }));
  }, [demographics]);

  const locationData = useMemo(() => {
    return Object.entries(demographics.location || {})
      .map(([name, value]) => ({ 
        name: name.replace('Kenya (', '').replace(')', ''), // Shorten names
        value 
      }))
      .sort((a, b) => b.value - a.value);
  }, [demographics]);

  const timelineData = useMemo(() => {
    if (!responses.length) return [];
    
    // Group by date (YYYY-MM-DD)
    const grouped = responses.reduce((acc, curr) => {
      let dateStr = 'Unknown';
      if (curr.timestamp instanceof Date) {
         dateStr = curr.timestamp.toISOString().split('T')[0];
      } else if (curr.client_timestamp) {
         dateStr = curr.client_timestamp.split('T')[0];
      }
      
      acc[dateStr] = (acc[dateStr] || 0) + 1;
      return acc;
    }, {});

    // Convert to cumulative array
    const sortedDates = Object.keys(grouped).sort();
    let cumulative = 0;
    
    return sortedDates.map(date => {
      cumulative += grouped[date];
      return { date, responses: grouped[date], cumulative };
    });
  }, [responses]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard 
          title="Total Responses" 
          value={responses.length} 
          subtext={`Filtered from ${totalCount} total`}
          icon={Users} 
          color="text-blue-600 bg-blue-600" 
        />
        <MetricCard 
          title="Completion Rate" 
          value="100%" 
          subtext="No partial submits stored"
          icon={CheckCircle} 
          color="text-green-600 bg-green-600" 
        />
        <MetricCard 
          title="Latest Response" 
          value={responses.length > 0 ? 'Just now' : 'N/A'} 
          subtext="Real-time updates"
          icon={Clock} 
          color="text-orange-600 bg-orange-600" 
        />
        <MetricCard 
          title="AI Analysis" 
          value={analysisResults ? "Current" : "Pending"} 
          subtext={analysisResults ? `Updated: ${analysisResults.id}` : "Runs daily at 3 AM"}
          icon={Activity} 
          color="text-purple-600 bg-purple-600" 
        />
      </div>

      {/* Main Timeline Chart */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Response Growth Over Time</h3>
        <div className="h-64 w-full min-h-[256px]">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
            <LineChart data={timelineData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tick={{fontSize: 12}} />
              <YAxis />
              <RechartsTooltip />
              <Legend />
              <Line type="monotone" dataKey="cumulative" stroke="#3b82f6" strokeWidth={2} name="Total Responses" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Demographics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Gender Split */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Gender Distribution</h3>
          <div className="h-64 flex items-center justify-center min-h-[256px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {genderData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
                <Legend layout="vertical" verticalAlign="middle" align="right" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Age Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Age Demographics</h3>
          <div className="h-64 min-h-[256px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={ageData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={50} />
                <RechartsTooltip />
                <Bar dataKey="count" fill="#3b82f6" radius={[0, 4, 4, 0]} name="Respondents" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Location Split */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Geographic Distribution</h3>
          <div className="h-64 min-h-[256px]">
             <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={locationData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis />
                <RechartsTooltip />
                <Bar dataKey="value" fill="#10b981" radius={[4, 4, 0, 0]} name="Count" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Activity Table Preview */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 overflow-hidden">
           <h3 className="text-lg font-bold text-gray-800 mb-4">Recent Submissions</h3>
           <div className="overflow-x-auto">
             <table className="min-w-full text-sm text-left">
               <thead className="bg-gray-50 text-gray-500 font-medium">
                 <tr>
                   <th className="px-4 py-2">Time</th>
                   <th className="px-4 py-2">Gender</th>
                   <th className="px-4 py-2">Age</th>
                   <th className="px-4 py-2">Location</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-gray-100">
                 {responses.slice().reverse().slice(0, 5).map((r, i) => (
                   <tr key={i} className="hover:bg-gray-50">
                     <td className="px-4 py-2 text-gray-600">
                        {r.timestamp instanceof Date ? r.timestamp.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : 'N/A'}
                     </td>
                     <td className="px-4 py-2 font-medium text-gray-800">{r.gender}</td>
                     <td className="px-4 py-2 text-gray-600">{r.age_range}</td>
                     <td className="px-4 py-2 text-gray-600 truncate max-w-[120px]">{r.location}</td>
                   </tr>
                 ))}
                 {responses.length === 0 && (
                   <tr>
                     <td colSpan="4" className="px-4 py-8 text-center text-gray-400">No responses yet</td>
                   </tr>
                 )}
               </tbody>
             </table>
           </div>
        </div>

      </div>
    </div>
  );
};

export default OverviewTab;
