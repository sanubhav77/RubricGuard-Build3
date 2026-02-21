
import React, { useState, useEffect } from 'react';
import { Assignment, Submission, RubricCriterion, Screen, Course } from './types';
import { SEED_DATA } from './data';
import AssignmentSelection from './components/AssignmentSelection';
import GradingWorkspace from './components/GradingWorkspace';
import SessionAnalytics from './components/SessionAnalytics';

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>(Screen.AssignmentSelection);
  const [courses] = useState<Course[]>(SEED_DATA.courses);
  const [selectedAssignment, setSelectedAssignment] = useState<Assignment | null>(null);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [rubric, setRubric] = useState<RubricCriterion[]>([]);
  const [isDarkMode, setIsDarkMode] = useState(true);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleStartGrading = (assignmentId: string) => {
    const assignment = SEED_DATA.assignments.find(a => a.id === assignmentId);
    if (assignment) {
      setSelectedAssignment(assignment);
      setSubmissions(SEED_DATA.submissions.filter(s => s.assignment_id === assignmentId));
      setRubric(SEED_DATA.rubricCriteria.filter(r => r.assignment_id === assignmentId));
      setScreen(Screen.GradingWorkspace);
    }
  };

  const handleFinishGrading = () => {
    setScreen(Screen.SessionAnalytics);
  };

  const handleBackToSelection = () => {
    setSelectedAssignment(null);
    setSubmissions([]);
    setRubric([]);
    setScreen(Screen.AssignmentSelection);
  }

  const renderScreen = () => {
    switch (screen) {
      case Screen.AssignmentSelection:
        return (
          <AssignmentSelection
            courses={courses}
            assignments={SEED_DATA.assignments}
            submissions={SEED_DATA.submissions}
            onStartGrading={handleStartGrading}
          />
        );
      case Screen.GradingWorkspace:
        if (selectedAssignment && submissions.length > 0 && rubric.length > 0) {
          return (
            <GradingWorkspace
              assignment={selectedAssignment}
              submissions={submissions}
              rubric={rubric}
              onFinishGrading={handleFinishGrading}
              onBack={handleBackToSelection}
            />
          );
        }
        return <div>Loading...</div>; 
      case Screen.SessionAnalytics:
         if (selectedAssignment) {
            return <SessionAnalytics assignment={selectedAssignment} onBack={handleBackToSelection} />;
        }
        return <div>Loading...</div>; 
      default:
        return <div>Unknown screen</div>;
    }
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300`}>
      <header className="bg-white dark:bg-gray-800 shadow-md p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-primary">RubricGuard AI</h1>
        <button onClick={() => setIsDarkMode(!isDarkMode)} className="p-2 rounded-full bg-gray-200 dark:bg-gray-700">
          {isDarkMode ? '☀️' : '🌙'}
        </button>
      </header>
      <main className="p-4 sm:p-6 lg:p-8">
        {renderScreen()}
      </main>
    </div>
  );
};

export default App;
