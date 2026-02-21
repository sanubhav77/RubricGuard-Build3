
import React, { useState, useEffect, useCallback } from 'react';
import { RubricCriterion, Submission, CriterionEvaluation, ValidationStatus, AIFeedback, CommentBankItem } from '../types';
import { useDebounce } from '../hooks/useDebounce';
import { validateExplanation } from '../services/geminiService';
import { Card } from './common/Card';
import ValidationDetail from './ValidationDetail';
import CommentBankModal from './CommentBankModal';
import { CheckCircle, AlertTriangle, XCircle, Clock, Sparkles, MessageSquarePlus } from 'lucide-react';

interface CriterionCardProps {
  criterion: RubricCriterion;
  submission: Submission;
  highlightedText: string | null;
  evaluation?: CriterionEvaluation;
  onEvaluationChange: (evaluation: CriterionEvaluation) => void;
  rubric: RubricCriterion[];
  commentBank: CommentBankItem[];
  onAddComment: (newComment: Omit<CommentBankItem, 'id' | 'usage_count'>) => void;
  onUpdateComment: (updatedComment: CommentBankItem) => void;
  onDeleteComment: (commentId: string) => void;
}

const ValidationBadge: React.FC<{ status: ValidationStatus }> = ({ status }) => {
  switch (status) {
    case ValidationStatus.Validating:
      return <div className="flex items-center text-xs font-medium text-gray-500"><Clock className="w-3 h-3 mr-1 animate-spin" /> Validating...</div>;
    case ValidationStatus.Supported:
      return <div className="flex items-center text-xs font-medium text-success"><CheckCircle className="w-4 h-4 mr-1" /> Supported</div>;
    case ValidationStatus.PartiallySupported:
      return <div className="flex items-center text-xs font-medium text-warning"><AlertTriangle className="w-4 h-4 mr-1" /> Partially Supported</div>;
    case ValidationStatus.NotSupported:
      return <div className="flex items-center text-xs font-medium text-danger"><XCircle className="w-4 h-4 mr-1" /> Not Supported</div>;
    case ValidationStatus.Error:
        return <div className="flex items-center text-xs font-medium text-danger"><XCircle className="w-4 h-4 mr-1" /> Error</div>;
    default:
      return <div className="flex items-center text-xs font-medium text-gray-400"><Sparkles className="w-4 h-4 mr-1" /> Awaiting Input</div>;
  }
};

const CriterionCard: React.FC<CriterionCardProps> = (props) => {
  const { 
      criterion, submission, highlightedText, evaluation, onEvaluationChange,
      rubric, commentBank, onAddComment, onUpdateComment, onDeleteComment
  } = props;

  const [score, setScore] = useState<number | null>(evaluation?.score ?? null);
  const [explanation, setExplanation] = useState<string>(evaluation?.explanation ?? '');
  const [currentHighlightedText, setCurrentHighlightedText] = useState<string | null>(evaluation?.highlighted_text ?? null);
  const [validationStatus, setValidationStatus] = useState<ValidationStatus>(evaluation?.validation_status ?? ValidationStatus.NotValidated);
  const [aiFeedback, setAIFeedback] = useState<AIFeedback | null>(evaluation?.ai_feedback ?? null);
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [isCommentBankOpen, setIsCommentBankOpen] = useState(false);

  const debouncedScore = useDebounce(score, 700);
  const debouncedExplanation = useDebounce(explanation, 700);

  useEffect(() => {
    if (highlightedText) {
      setCurrentHighlightedText(prev => prev ? `${prev}\n"${highlightedText}"` : `"${highlightedText}"`);
    }
  }, [highlightedText]);

  const triggerValidation = useCallback(async () => {
    if (debouncedScore !== null && debouncedExplanation.trim().length > 10) {
      setValidationStatus(ValidationStatus.Validating);
      try {
        const result = await validateExplanation(
          submission.content,
          criterion,
          debouncedScore,
          debouncedExplanation,
          currentHighlightedText
        );
        const newStatus = result.validationStatus === "Error" ? ValidationStatus.Error :
                          result.validationStatus === "Supported" ? ValidationStatus.Supported :
                          result.validationStatus === "Partially Supported" ? ValidationStatus.PartiallySupported :
                          ValidationStatus.NotSupported;

        setValidationStatus(newStatus);
        setAIFeedback(result.ai_feedback);
        // FIX: Removed redundant check against ValidationStatus.Validating which caused a type error.
        // The newStatus is derived from the API response and will never be 'Validating'.
        setIsDetailVisible(newStatus !== ValidationStatus.Supported);
      } catch (error) {
        setValidationStatus(ValidationStatus.Error);
        setAIFeedback({
            reasoning: 'Failed to get feedback from AI.',
            referencedExcerpt: '',
            suggestedRefinement: ''
        });
      }
    } else {
        setValidationStatus(ValidationStatus.NotValidated);
    }
  }, [debouncedScore, debouncedExplanation, submission.content, criterion, currentHighlightedText]);

  useEffect(() => {
    triggerValidation();
  }, [debouncedScore, debouncedExplanation, triggerValidation]);

  useEffect(() => {
    const newEvaluation: CriterionEvaluation = {
      id: `${submission.id}-${criterion.id}`,
      submission_id: submission.id,
      criterion_id: criterion.id,
      score,
      explanation,
      highlighted_text: currentHighlightedText,
      validation_status: validationStatus,
      ai_feedback: aiFeedback,
      override_flag: evaluation?.override_flag || false,
    };
    onEvaluationChange(newEvaluation);
  }, [score, explanation, currentHighlightedText, validationStatus, aiFeedback, submission.id, criterion.id, onEvaluationChange, evaluation?.override_flag]);

  const handleAcceptSuggestion = () => {
    if (aiFeedback?.suggestedRefinement) {
        setExplanation(aiFeedback.suggestedRefinement);
        setIsDetailVisible(false);
    }
  };

  const handleOverride = () => {
     onEvaluationChange({ ...evaluation!, override_flag: true });
     setIsDetailVisible(false);
  }

  const handleInsertComment = (text: string) => {
    setExplanation(prev => prev ? `${prev} ${text}` : text);
    setIsCommentBankOpen(false);
  };

  return (
    <>
      <Card>
        <div className="p-4">
          <div className="flex justify-between items-start">
              <div>
                  <h4 className="font-semibold">{criterion.name}</h4>
                  <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{criterion.description}</p>
              </div>
              <div 
                  className={`flex items-center space-x-2 text-lg font-semibold tabular-nums p-2 rounded-md ${
                      score !== null && score > criterion.max_points * 0.7 ? 'text-success' : 
                      score !== null && score > criterion.max_points * 0.4 ? 'text-warning' : 'text-danger'
                  }`}
              >
                  <input
                      type="number"
                      value={score ?? ''}
                      onChange={(e) => setScore(e.target.value === '' ? null : Math.max(0, Math.min(criterion.max_points, parseInt(e.target.value))))}
                      placeholder="--"
                      className="w-16 p-1 text-center bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md font-mono [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none text-black dark:text-white"
                  />
                  <span>/ {criterion.max_points}</span>
              </div>
          </div>
          
          <div className="mt-4">
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Explanation</label>
              <button onClick={() => setIsCommentBankOpen(true)} className="flex items-center text-xs text-primary hover:underline font-medium">
                  <MessageSquarePlus className="w-3 h-3 mr-1" />
                  Comment Bank
              </button>
            </div>
            <textarea
              rows={4}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Justify the score based on the rubric and submission..."
              className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-primary focus:border-primary bg-white dark:bg-gray-900 text-black dark:text-white"
            />
          </div>

          {currentHighlightedText && (
            <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 border-l-4 border-primary rounded">
              <p className="text-xs font-semibold text-primary mb-1">Evidence</p>
              <blockquote className="text-sm text-gray-700 dark:text-gray-300 italic whitespace-pre-wrap">{currentHighlightedText}</blockquote>
              <button onClick={() => setCurrentHighlightedText(null)} className="text-xs text-danger mt-1">Clear</button>
            </div>
          )}

          <div className="mt-4 flex justify-end items-center">
              <ValidationBadge status={validationStatus} />
          </div>
          
          {isDetailVisible && aiFeedback && (
              <ValidationDetail 
                  feedback={aiFeedback}
                  onAccept={handleAcceptSuggestion}
                  onOverride={handleOverride}
              />
          )}
        </div>
      </Card>
      {isCommentBankOpen && (
        <CommentBankModal
          isOpen={isCommentBankOpen}
          onClose={() => setIsCommentBankOpen(false)}
          onInsertComment={handleInsertComment}
          rubric={rubric}
          commentBank={commentBank}
          onAddComment={onAddComment}
          onUpdateComment={onUpdateComment}
          onDeleteComment={onDeleteComment}
          currentCriterionId={criterion.id}
        />
      )}
    </>
  );
};

export default CriterionCard;
