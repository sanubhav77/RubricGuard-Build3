
import React from 'react';
import { Assignment } from '../types';
import { Card } from './common/Card';
import { Button } from './common/Button';
import { Download, CheckCircle, AlertOctagon, ArrowLeft } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, HeatMap, LineChart, Line } from 'recharts';

interface SessionAnalyticsProps {
  assignment: Assignment;
  onBack: () => void;
}


const SessionAnalytics: React.FC<SessionAnalyticsProps> = ({ assignment, onBack }) => {
  // Mock data for display purposes
  const mockMetrics = {
    rubricAdherence: 98,
    explanationValidity: 96,
    scoreDrift: 2.5,
    highRiskDecisions: [
        { id: 'S2-R3A1', reason: 'High score with unsupported explanation.' },
        { id: 'S3-R1A1', reason: 'Significant score deviation from baseline.' },
    ],
  };

  const heatmapData = [
    { criterion: 'Thesis', S1: 4, S2: 5, S3: 4 },
    { criterion: 'Evidence', S1: 3, S2: 3, S3: 5 },
    { criterion: 'Analysis', S1: 5, S2: 2, S3: 4 },
  ];
  
  const timelineData = [
      { submission: 1, score: 85 },
      { submission: 2, score: 82 },
      { submission: 3, score: 88 },
      { submission: 4, score: 86 },
      { submission: 5, score: 89 },
      { submission: 6, score: 87 },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
       <div className="flex justify-between items-center">
        <div>
            <h2 className="text-3xl font-bold">Session Analytics: {assignment.title}</h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">Summary of your grading session.</p>
        </div>
        <Button onClick={onBack} variant="secondary">
            <ArrowLeft className="w-4 h-4 mr-2" />
            New Session
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 flex flex-col items-center justify-center">
            <h4 className="text-lg font-medium text-gray-500 dark:text-gray-400">Rubric Adherence</h4>
            <p className="text-5xl font-bold text-success mt-2">{mockMetrics.rubricAdherence}%</p>
        </Card>
        <Card className="p-6 flex flex-col items-center justify-center">
            <h4 className="text-lg font-medium text-gray-500 dark:text-gray-400">Explanation Validity</h4>
            <p className="text-5xl font-bold text-success mt-2">{mockMetrics.explanationValidity}%</p>
        </Card>
        <Card className="p-6 flex flex-col items-center justify-center">
            <h4 className="text-lg font-medium text-gray-500 dark:text-gray-400">Score Drift</h4>
            <p className="text-5xl font-bold text-warning mt-2">{mockMetrics.scoreDrift}%</p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
            <h3 className="text-xl font-semibold p-4 border-b border-gray-200 dark:border-gray-700">Criterion Stability Heatmap</h3>
            <div className="p-4 h-80">
                {/* This is a simplified representation. A real heatmap would require more complex setup */}
                <p className="text-gray-500 dark:text-gray-400">Visualizing score distribution per criterion across submissions.</p>
                <div className="mt-4 space-y-2">
                    {heatmapData.map(row => (
                        <div key={row.criterion} className="flex items-center">
                            <span className="w-24 font-medium">{row.criterion}</span>
                            <div className="flex space-x-1">
                                <div className="w-10 h-10 bg-green-200 rounded"></div>
                                <div className="w-10 h-10 bg-green-500 rounded"></div>
                                <div className="w-10 h-10 bg-green-300 rounded"></div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </Card>
        <Card>
            <h3 className="text-xl font-semibold p-4 border-b border-gray-200 dark:border-gray-700">Score Shift Timeline</h3>
            <div className="p-4 h-80">
                 <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={timelineData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
                        <XAxis dataKey="submission" label={{ value: 'Submission Order', position: 'insideBottom', offset: -5 }} />
                        <YAxis label={{ value: 'Avg Score', angle: -90, position: 'insideLeft' }} />
                        <Tooltip />
                        <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={2} />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </Card>
      </div>
      
       <Card>
            <h3 className="text-xl font-semibold p-4 border-b border-gray-200 dark:border-gray-700">High-Risk Decisions</h3>
            <div className="p-4">
                <ul className="space-y-3">
                    {mockMetrics.highRiskDecisions.map(decision => (
                        <li key={decision.id} className="flex items-start">
                            <AlertOctagon className="w-5 h-5 text-danger mr-3 mt-1 flex-shrink-0" />
                            <div>
                                <p className="font-semibold">Submission/Criterion: {decision.id}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{decision.reason}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </Card>

      <div className="flex justify-end items-center space-x-4 pt-4">
            <Button variant="secondary">
                <Download className="w-4 h-4 mr-2" />
                Export Report
            </Button>
            <Button variant="success">
                <CheckCircle className="w-4 h-4 mr-2" />
                Finalize Grades
            </Button>
      </div>

    </div>
  );
};

export default SessionAnalytics;
