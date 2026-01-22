import React, { useMemo, useState } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { ChevronDown, ChevronRight, BarChart2 } from 'lucide-react';
import { QUESTIONS } from '../../utils/constants';
import { calculateQuestionStats } from '../../utils/dataProcessing';

const QuestionCard = ({ question, responses }) => {
  const [expanded, setExpanded] = useState(false);
  
  const stats = useMemo(() => calculateQuestionStats(responses, question.id), [responses, question.id]);

  if (!stats || stats.count === 0) return null;

  // Prepare chart data
  const chartData = Object.entries(stats.distribution).map(([key, value]) => ({
    name: key.toString(),
    value: value,
    percentage: ((value / stats.count) * 100).toFixed(1)
  })).sort((a, b) => {
      // Sort Likert keys numerically, others by value desc
      if (question.type === 'likert') return Number(a.name) - Number(b.name);
      return b.value - a.value;
  });

  const genderData = [
    { name: 'Male', score: stats.byGender?.Male?.avg || 0 },
    { name: 'Female', score: stats.byGender?.Female?.avg || 0 }
  ];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden transition-all duration-200">
      <div 
        className="p-5 flex items-start justify-between cursor-pointer hover:bg-gray-50"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex-1 pr-4">
           <div className="flex items-center gap-2 mb-1">
             <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs font-bold rounded uppercase">
               {question.id.toUpperCase()}
             </span>
             <span className="text-xs text-gray-400 uppercase tracking-wide font-semibold">{question.type}</span>
           </div>
           <h3 className="text-gray-900 font-medium leading-snug">{question.text}</h3>
        </div>

        <div className="flex items-center gap-6">
           {/* Mini summary for collapsed view */}
           {!expanded && question.type === 'likert' && (
             <div className="text-right hidden md:block">
               <div className="text-xs text-gray-400 uppercase">Avg Score</div>
               <div className={`font-bold text-lg ${stats.avg > 3.5 ? 'text-green-600' : stats.avg < 2.5 ? 'text-red-500' : 'text-gray-700'}`}>
                 {stats.avg} <span className="text-xs text-gray-400 font-normal">/ 5</span>
               </div>
             </div>
           )}
           
           {expanded ? <ChevronDown className="text-gray-400" /> : <ChevronRight className="text-gray-400" />}
        </div>
      </div>

      {expanded && (
        <div className="p-6 border-t border-gray-100 bg-gray-50/50">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Main Distribution Chart */}
            <div className="bg-white p-4 rounded-lg shadow-sm">
              <h4 className="text-sm font-bold text-gray-700 mb-4 flex items-center">
                <BarChart2 size={16} className="mr-2" /> Response Distribution
              </h4>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  {question.type === 'likert' ? (
                    <BarChart data={chartData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                      <XAxis type="number" hide />
                      <YAxis dataKey="name" type="category" width={30} tickFormatter={(val) => val} />
                      <RechartsTooltip 
                        formatter={(value, name, props) => [`${value} (${props.payload.percentage}%)`, 'Count']}
                        labelFormatter={(label) => `Option ${label}`}
                      />
                      <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]}>
                         {/* Color gradient logic could go here */}
                      </Bar>
                    </BarChart>
                  ) : (
                    <PieChart>
                       <Pie 
                         data={chartData} 
                         dataKey="value" 
                         cx="50%" 
                         cy="50%" 
                         innerRadius={40} 
                         outerRadius={80} 
                         fill="#8884d8"
                         label={({name, percent}) => `${(percent * 100).toFixed(0)}%`}
                       >
                         {chartData.map((entry, index) => (
                           <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'][index % 5]} />
                         ))}
                       </Pie>
                       <RechartsTooltip />
                       <Legend />
                    </PieChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>

            {/* Breakdown Stats */}
            <div className="space-y-4">
               {question.type === 'likert' && (
                 <div className="bg-white p-4 rounded-lg shadow-sm">
                   <h4 className="text-sm font-bold text-gray-700 mb-4">Gender Comparison (Avg Score)</h4>
                   <div className="h-40">
                     <ResponsiveContainer width="100%" height="100%">
                       <BarChart data={genderData} layout="vertical">
                         <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                         <XAxis type="number" domain={[0, 5]} />
                         <YAxis dataKey="name" type="category" width={60} />
                         <RechartsTooltip />
                         <Bar dataKey="score" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={20} />
                       </BarChart>
                     </ResponsiveContainer>
                   </div>
                 </div>
               )}

               <div className="bg-white p-4 rounded-lg shadow-sm">
                  <h4 className="text-sm font-bold text-gray-700 mb-2">Key Data Points</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li className="flex justify-between border-b border-gray-100 pb-1">
                      <span>Total Responses:</span>
                      <span className="font-medium">{stats.count}</span>
                    </li>
                    {question.type === 'likert' && (
                       <li className="flex justify-between border-b border-gray-100 pb-1">
                         <span>Overall Average:</span>
                         <span className="font-medium">{stats.avg}</span>
                       </li>
                    )}
                    <li className="flex justify-between pt-1">
                      <span>Most Common Answer:</span>
                      <span className="font-medium truncate ml-2 max-w-[150px]" title={chartData[0]?.name}>
                        {question.type === 'likert' ? `Option ${chartData[0]?.name}` : chartData[0]?.name} ({chartData[0]?.percentage}%)
                      </span>
                    </li>
                  </ul>
               </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

const QuestionsTab = ({ responses }) => {
  // Flatten all questions into a single list
  const allQuestions = [
    ...QUESTIONS.attitudes,
    ...QUESTIONS.scenarios,
    ...QUESTIONS.demographics // Optional, usually we focus on the others
  ];

  return (
    <div className="space-y-4 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
         <h2 className="text-2xl font-bold text-gray-800">Question Analysis</h2>
         <span className="text-sm text-gray-500">Detailed breakdown of {allQuestions.length} questions</span>
      </div>
      
      {allQuestions.map(q => (
        <QuestionCard key={q.id} question={q} responses={responses} />
      ))}
    </div>
  );
};

export default QuestionsTab;
