
import React from 'react';
import { AIFeedback } from '../types';
import { Button } from './common/Button';

interface ValidationDetailProps {
  feedback: AIFeedback;
  onAccept: () => void;
  onOverride: () => void;
}

const ValidationDetail: React.FC<ValidationDetailProps> = ({ feedback, onAccept, onOverride }) => {
  return (
    <div className="mt-4 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600 space-y-4 animate-fade-in">
      <div>
        <h5 className="text-sm font-semibold text-gray-800 dark:text-gray-200">AI Reasoning</h5>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">{feedback.reasoning}</p>
      </div>

      <div>
        <h5 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Referenced Excerpt</h5>
        <blockquote className="text-sm text-gray-600 dark:text-gray-300 mt-1 italic border-l-2 pl-2 border-gray-300 dark:border-gray-500">
          "{feedback.referencedExcerpt}"
        </blockquote>
      </div>

      <div>
        <h5 className="text-sm font-semibold text-gray-800 dark:text-gray-200">Suggested Refinement</h5>
        <div className="mt-1 p-3 bg-green-50 dark:bg-green-900/20 rounded-md">
            <p className="text-sm text-gray-800 dark:text-gray-200">{feedback.suggestedRefinement}</p>
        </div>
      </div>
      
      <div className="flex items-center justify-end space-x-2 pt-2">
        <Button onClick={onOverride} variant="secondary" size="sm">
            Override
        </Button>
        <Button onClick={onAccept} variant="success" size="sm">
            Accept Suggestion
        </Button>
      </div>
    </div>
  );
};

export default ValidationDetail;
