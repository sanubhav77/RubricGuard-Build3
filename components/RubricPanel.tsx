
import React from 'react';
import { RubricCriterion, Submission, CriterionEvaluation, CommentBankItem } from '../types';
import CriterionCard from './CriterionCard';

interface RubricPanelProps {
  rubric: RubricCriterion[];
  submission: Submission;
  highlightedText: string | null;
  evaluations: CriterionEvaluation[];
  onEvaluationChange: (evaluation: CriterionEvaluation) => void;
  commentBank: CommentBankItem[];
  onAddComment: (newComment: Omit<CommentBankItem, 'id' | 'usage_count'>) => void;
  onUpdateComment: (updatedComment: CommentBankItem) => void;
  onDeleteComment: (commentId: string) => void;
}

const RubricPanel: React.FC<RubricPanelProps> = (props) => {
  const { 
    rubric, 
    submission, 
    highlightedText, 
    evaluations, 
    onEvaluationChange,
    commentBank,
    onAddComment,
    onUpdateComment,
    onDeleteComment,
  } = props;

  return (
    <div className="space-y-4">
      {rubric.map(criterion => (
        <CriterionCard
          key={criterion.id}
          criterion={criterion}
          submission={submission}
          highlightedText={highlightedText}
          evaluation={evaluations.find(e => e.criterion_id === criterion.id)}
          onEvaluationChange={onEvaluationChange}
          rubric={rubric}
          commentBank={commentBank}
          onAddComment={onAddComment}
          onUpdateComment={onUpdateComment}
          onDeleteComment={onDeleteComment}
        />
      ))}
    </div>
  );
};

export default RubricPanel;
