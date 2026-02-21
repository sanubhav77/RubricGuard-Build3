
import React, { useState, useMemo } from 'react';
import { Assignment, Submission, Course } from '../types';
import { Button } from './common/Button';
import { Card } from './common/Card';
import { Select } from './common/Select';
import { BookOpen, Users } from 'lucide-react';

interface AssignmentSelectionProps {
  courses: Course[];
  assignments: Assignment[];
  submissions: Submission[];
  onStartGrading: (assignmentId: string) => void;
}

const AssignmentSelection: React.FC<AssignmentSelectionProps> = ({ courses, assignments, submissions, onStartGrading }) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(courses[0]?.id || '');
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('');

  const filteredAssignments = useMemo(() => {
    return assignments.filter(a => a.course === selectedCourseId);
  }, [selectedCourseId, assignments]);
  
  const selectedAssignment = useMemo(() => {
    return assignments.find(a => a.id === selectedAssignmentId);
  }, [selectedAssignmentId, assignments]);

  const submissionCount = useMemo(() => {
    return submissions.filter(s => s.assignment_id === selectedAssignmentId).length;
  }, [selectedAssignmentId, submissions]);
  
  const handleStart = () => {
    if (selectedAssignmentId) {
      onStartGrading(selectedAssignmentId);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <div className="p-6">
          <h2 className="text-2xl font-bold mb-2">Grading Session Setup</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Select a course and assignment to begin.</p>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="course-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Course</label>
              <Select id="course-select" value={selectedCourseId} onChange={(e) => {
                  setSelectedCourseId(e.target.value);
                  setSelectedAssignmentId('');
              }}>
                {courses.map(course => (
                  <option key={course.id} value={course.id}>{course.name}</option>
                ))}
              </Select>
            </div>
            
            <div>
              <label htmlFor="assignment-select" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Assignment</label>
              <Select id="assignment-select" value={selectedAssignmentId} onChange={(e) => setSelectedAssignmentId(e.target.value)} disabled={!selectedCourseId}>
                <option value="" disabled>Select an assignment</option>
                {filteredAssignments.map(assignment => (
                  <option key={assignment.id} value={assignment.id}>{assignment.title}</option>
                ))}
              </Select>
            </div>
          </div>

          {selectedAssignment && (
            <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg border border-gray-200 dark:border-gray-600">
              <h3 className="text-lg font-semibold">{selectedAssignment.title}</h3>
              <div className="flex items-center text-gray-500 dark:text-gray-400 mt-2 space-x-4">
                <div className="flex items-center">
                   <BookOpen className="w-4 h-4 mr-2" />
                  <span>Rubric v{selectedAssignment.rubric_version}</span>
                </div>
                 <div className="flex items-center">
                   <Users className="w-4 h-4 mr-2" />
                  <span>{submissionCount} Submissions</span>
                </div>
              </div>
            </div>
          )}

          <div className="mt-8">
            <Button onClick={handleStart} disabled={!selectedAssignmentId} className="w-full">
              Start Grading Session
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default AssignmentSelection;
