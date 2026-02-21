import React, { useMemo } from 'react';
import { CriterionEvaluation, RubricCriterion, ValidationStatus } from '../types';
import { Card } from './common/Card';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface LiveAnalyticsDashboardProps {
  allEvaluations: Record<string, CriterionEvaluation[]>;
  rubric: RubricCriterion[];
  submissionsGradedCount: number;
}

const LiveAnalyticsDashboard: React.FC<LiveAnalyticsDashboardProps> = ({ allEvaluations, rubric, submissionsGradedCount }) => {

  const flatEvaluations = useMemo(() => Object.values(allEvaluations).flat(), [allEvaluations]);

  const explanationValidityRate = useMemo(() => {
    const validated = flatEvaluations.filter(e => 
        e.validation_status === ValidationStatus.Supported || 
        e.validation_status === ValidationStatus.PartiallySupported || 
        e.validation_status === ValidationStatus.NotSupported
    );
    if (validated.length === 0) return 0;
    const supported = validated.filter(e => e.validation_status === ValidationStatus.Supported).length;
    return Math.round((supported / validated.length) * 100);
  }, [flatEvaluations]);

  const criterionVarianceData = useMemo(() => {
    return rubric.map(criterion => {
      const evalsForCriterion = flatEvaluations.filter(e => e.criterion_id === criterion.id && e.score !== null);
      if (evalsForCriterion.length === 0) return { name: criterion.name.substring(0, 10) + '...', avgScore: 0 };
      const totalScore = evalsForCriterion.reduce((sum, e) => sum + (e.score || 0), 0);
      return {
        name: criterion.name.substring(0, 10) + '...',
        avgScore: parseFloat((totalScore / evalsForCriterion.length).toFixed(2)),
        max_points: criterion.max_points,
      };
    });
  }, [flatEvaluations, rubric]);

  const driftData = useMemo(() => {
      if (submissionsGradedCount < 5) return { percentage: 0, color: 'text-gray-500', status: 'Establishing baseline...' };
      
      const baselineEvals = Object.values(allEvaluations).slice(0, 5).flat();
      const recentEvals = Object.values(allEvaluations).slice(5).flat();

      if (recentEvals.length === 0) return { percentage: 0, color: 'text-green-500', status: 'Consistent' };

      // FIX: Explicitly type the 'e' parameter in the reduce callback to resolve type inference issues with .flat()
      // FIX: Explicitly type the 'sum' accumulator to resolve type inference issues.
      const baselineAvg = baselineEvals.reduce((sum: number, e: CriterionEvaluation) => sum + ((e.score || 0) / (rubric.find(r=>r.id === e.criterion_id)?.max_points || 1)), 0) / baselineEvals.length;
      const recentAvg = recentEvals.reduce((sum: number, e: CriterionEvaluation) => sum + ((e.score || 0) / (rubric.find(r=>r.id === e.criterion_id)?.max_points || 1)), 0) / recentEvals.length;

      const drift = Math.abs(baselineAvg - recentAvg) * 100;

      if (drift <= 3) return { percentage: drift, color: 'text-green-500', status: 'Consistent' };
      if (drift <= 7) return { percentage: drift, color: 'text-yellow-500', status: 'Minor Drift' };
      return { percentage: drift, color: 'text-red-500', status: 'Alert: Significant Drift' };
  }, [allEvaluations, rubric, submissionsGradedCount]);

  return (
    <Card className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="font-semibold">Live Analytics</h3>
      </div>
      <div className="p-4 space-y-6 flex-grow">
        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Explanation Validity</h4>
          <div className="flex items-baseline">
            <span className="text-4xl font-bold text-primary">{explanationValidityRate}%</span>
            <span className="ml-2 text-gray-600 dark:text-gray-300">Supported</span>
          </div>
        </div>
        
        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Score Consistency</h4>
          <div className="flex items-baseline">
             <div className={`w-3 h-3 rounded-full mr-2 ${driftData.color.replace('text-', 'bg-')}`}></div>
             <span className={`text-lg font-bold ${driftData.color}`}>
                {driftData.percentage.toFixed(1)}% Drift
             </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{driftData.status}</p>
           {driftData.status.startsWith('Alert') && <p className="text-xs text-red-500 mt-1">Consider reviewing recent submissions for consistency.</p>}
        </div>

        <div>
          <h4 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">Average Score per Criterion</h4>
           <div style={{ width: '100%', height: 200 }}>
             <ResponsiveContainer>
              <BarChart data={criterionVarianceData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                <XAxis dataKey="name" tick={{ fill: 'currentColor', fontSize: 12 }} />
                <YAxis tick={{ fill: 'currentColor', fontSize: 12 }} />
                <Tooltip 
                    cursor={{fill: 'rgba(128, 128, 128, 0.1)'}}
                    contentStyle={{ backgroundColor: '#333', border: 'none', borderRadius: '4px' }} 
                    labelStyle={{ color: '#fff' }}
                />
                <Bar dataKey="avgScore" name="Avg Score">
                  {criterionVarianceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.avgScore > entry.max_points * 0.7 ? '#16A34A' : entry.avgScore > entry.max_points * 0.4 ? '#D97706' : '#DC2626'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
           </div>
        </div>
      </div>
    </Card>
  );
};

export default LiveAnalyticsDashboard;
