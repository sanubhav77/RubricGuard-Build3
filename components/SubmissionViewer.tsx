
import React, { useCallback } from 'react';
import { Submission } from '../types';
import { Card } from './common/Card';

interface SubmissionViewerProps {
  submission: Submission;
  onTextHighlight: (text: string | null) => void;
}

const SubmissionViewer: React.FC<SubmissionViewerProps> = ({ submission, onTextHighlight }) => {
  const handleSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      onTextHighlight(selection.toString());
    } else {
      onTextHighlight(null);
    }
  }, [onTextHighlight]);

  return (
    <Card className="h-full flex flex-col">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="font-semibold">Submission by Student {submission.student_id}</h3>
        <p className="text-sm text-gray-500 dark:text-gray-400">Select text to use as evidence in your explanation.</p>
      </div>
      <div 
        className="p-6 prose dark:prose-invert max-w-none flex-grow overflow-y-auto"
        onMouseUp={handleSelection}
        onDoubleClick={handleSelection}
      >
        <p>{submission.content}</p>
      </div>
    </Card>
  );
};

export default SubmissionViewer;
