import React, { useMemo } from 'react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, CartesianGrid, Tooltip as RechartsTooltip, Cell } from 'recharts';
import { QUESTIONS } from '../../utils/constants';
import { calculateCorrelation } from '../../utils/dataProcessing';

const CorrelationMatrix = ({ responses, questions }) => {
  const data = useMemo(() => {
    const matrix = [];
    questions.forEach((q1, yIndex) => {
      questions.forEach((q2, xIndex) => {
        const r = calculateCorrelation(responses, q1.id, q2.id);
        matrix.push({
          x: q2.id.toUpperCase(),
          y: q1.id.toUpperCase(),
          r: r,
          absR: Math.abs(r)
        });
      });
    });
    return matrix;
  }, [responses, questions]);

  // Color scale helper
  const getColor = (r) => {
    if (r === 1) return '#e5e7eb'; // Gray for diagonal
    if (r > 0) return `rgba(37, 99, 235, ${Math.abs(r)})`; // Blue for positive
    return `rgba(239, 68, 68, ${Math.abs(r)})`; // Red for negative
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Correlation Heatmap (Likert Questions)</h3>
      <p className="text-sm text-gray-500 mb-6">
        Shows how strongly answers to one question predict answers to another. 
        <span className="text-blue-600 font-bold ml-2">Blue = Positive Correlation</span>
        <span className="text-red-500 font-bold ml-2">Red = Negative Correlation</span>
      </p>
      
      <div className="h-[450px] w-full min-h-[450px]">
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
          <ScatterChart margin={{ top: 20, right: 30, bottom: 60, left: 20 }}>
            <XAxis 
              type="category" 
              dataKey="x" 
              interval={0} 
              tick={{ fontSize: 10, angle: -45, textAnchor: 'end' }} 
              height={60}
            />
            <YAxis type="category" dataKey="y" interval={0} tick={{ fontSize: 10 }} />
            <ZAxis type="number" dataKey="r" range={[100, 500]} />
            <RechartsTooltip 
              cursor={{ strokeDasharray: '3 3' }}
              content={({ payload }) => {
                if (payload && payload.length) {
                  const { x, y, r } = payload[0].payload;
                  return (
                    <div className="bg-white p-2 border border-gray-200 shadow-lg rounded text-sm">
                      <p className="font-bold">{x} × {y}</p>
                      <p>Correlation: <span className={r > 0 ? 'text-blue-600' : 'text-red-600'}>{r}</span></p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Scatter data={data} shape="square">
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getColor(entry.r)} />
              ))}
            </Scatter>
          </ScatterChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

const StrongCorrelationsList = ({ responses, questions }) => {
  const strongPairs = useMemo(() => {
    const pairs = [];
    // Only look at upper triangle to avoid duplicates
    for (let i = 0; i < questions.length; i++) {
      for (let j = i + 1; j < questions.length; j++) {
        const q1 = questions[i];
        const q2 = questions[j];
        const r = calculateCorrelation(responses, q1.id, q2.id);
        
        if (Math.abs(r) > 0.4) { // Threshold for "notable"
          pairs.push({ q1, q2, r });
        }
      }
    }
    return pairs.sort((a, b) => Math.abs(b.r) - Math.abs(a.r));
  }, [responses, questions]);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <h3 className="text-lg font-bold text-gray-800 mb-4">Notable Correlations (|r| &gt; 0.4)</h3>
      <div className="space-y-4">
        {strongPairs.map((pair, idx) => (
          <div key={idx} className="p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500">
             <div className="flex justify-between items-start">
               <div>
                 <h4 className="font-bold text-gray-800 text-sm">
                   {pair.q1.id.toUpperCase()} <span className="text-gray-400 mx-2">×</span> {pair.q2.id.toUpperCase()}
                 </h4>
                 <p className="text-xs text-gray-500 mt-1">{pair.q1.text.substring(0, 60)}...</p>
                 <p className="text-xs text-gray-500">{pair.q2.text.substring(0, 60)}...</p>
               </div>
               <div className="text-right">
                 <div className="text-2xl font-bold text-blue-600">{pair.r}</div>
                 <div className="text-xs text-gray-400 uppercase">Pearson r</div>
               </div>
             </div>
          </div>
        ))}
        {strongPairs.length === 0 && (
          <p className="text-gray-500 text-center py-8">No strong correlations found yet.</p>
        )}
      </div>
    </div>
  );
};

const CorrelationsTab = ({ responses }) => {
  const likertQuestions = QUESTIONS.attitudes;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-fade-in">
      <CorrelationMatrix responses={responses} questions={likertQuestions} />
      <StrongCorrelationsList responses={responses} questions={likertQuestions} />
    </div>
  );
};

export default CorrelationsTab;
