
import React, { useState, useMemo } from 'react';
import { Assignment, Submission, RubricCriterion, CriterionEvaluation, CommentBankItem } from '../types';
import { SEED_DATA } from '../data';
import SubmissionViewer from './SubmissionViewer';
import RubricPanel from './RubricPanel';
import LiveAnalyticsDashboard from './LiveAnalyticsDashboard';
import { Button } from './common/Button';
import { ArrowLeft, ArrowRight } from 'lucide-react';

interface GradingWorkspaceProps {
  assignment: Assignment;
  submissions: Submission[];
  rubric: RubricCriterion[];
  onFinishGrading: () => void;
  onBack: () => void;
}

const GradingWorkspace: React.FC<GradingWorkspaceProps> = ({ assignment, submissions, rubric, onFinishGrading, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [evaluations, setEvaluations] = useState<Record<string, CriterionEvaluation[]>>({});
  const [highlightedText, setHighlightedText] = useState<string | null>(null);
  const [commentBank, setCommentBank] = useState<CommentBankItem[]>(SEED_DATA.commentBankItems);

  const currentSubmission = useMemo(() => submissions[currentIndex], [submissions, currentIndex]);

  const handleNext = () => {
    if (currentIndex < submissions.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setHighlightedText(null);
    } else {
      onFinishGrading();
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
       setHighlightedText(null);
    }
  };
  
  const currentEvaluations = evaluations[currentSubmission.id] || [];

  const updateEvaluation = (updatedEval: CriterionEvaluation) => {
    setEvaluations(prev => {
      const existingEvals = prev[currentSubmission.id] || [];
      const newEvals = existingEvals.filter(e => e.criterion_id !== updatedEval.criterion_id);
      newEvals.push(updatedEval);
      return { ...prev, [currentSubmission.id]: newEvals };
    });
  };

  const isCurrentSubmissionGraded = useMemo(() => {
      return rubric.every(criterion => {
          const evalItem = currentEvaluations.find(e => e.criterion_id === criterion.id);
          return evalItem && evalItem.score !== null && evalItem.explanation.trim() !== '';
      });
  }, [currentEvaluations, rubric]);

  const handleAddComment = (newComment: Omit<CommentBankItem, 'id' | 'usage_count'>) => {
    setCommentBank(prev => [
        ...prev,
        { ...newComment, id: `CB${Date.now()}`, usage_count: 0 }
    ]);
  };

  const handleUpdateComment = (updatedComment: CommentBankItem) => {
      setCommentBank(prev => prev.map(c => c.id === updatedComment.id ? updatedComment : c));
  };

  const handleDeleteComment = (commentId: string) => {
      setCommentBank(prev => prev.filter(c => c.id !== commentId));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-[calc(100vh-120px)]">
      {/* Left Panel - Submission Viewer */}
      <div className="lg:col-span-4 h-full">
        <SubmissionViewer 
          submission={currentSubmission} 
          onTextHighlight={setHighlightedText} 
        />
      </div>

      {/* Center Panel - Rubric */}
      <div className="lg:col-span-5 h-full overflow-y-auto">
        <RubricPanel
          rubric={rubric}
          submission={currentSubmission}
          highlightedText={highlightedText}
          evaluations={currentEvaluations}
          onEvaluationChange={updateEvaluation}
          commentBank={commentBank}
          onAddComment={handleAddComment}
          onUpdateComment={handleUpdateComment}
          onDeleteComment={handleDeleteComment}
        />
      </div>
      
      {/* Right Panel - Analytics */}
      <div className="lg:col-span-3 h-full">
        <LiveAnalyticsDashboard allEvaluations={evaluations} rubric={rubric} submissionsGradedCount={Object.keys(evaluations).length} />
      </div>

      {/* Footer Navigation */}
      <div className="lg:col-span-12 flex justify-between items-center p-4 bg-white dark:bg-gray-800 rounded-lg shadow-md mt-4">
        <Button onClick={onBack} variant="secondary">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Selection
        </Button>
        <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-500 dark:text-gray-400">
                Submission {currentIndex + 1} of {submissions.length}
            </span>
            <Button onClick={handlePrevious} disabled={currentIndex === 0}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
            </Button>
            <Button onClick={handleNext} disabled={!isCurrentSubmissionGraded} >
                {currentIndex === submissions.length - 1 ? 'Finish & View Analytics' : 'Save & Next'}
                <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
        </div>
      </div>
    </div>
  );
};

export default GradingWorkspace;
