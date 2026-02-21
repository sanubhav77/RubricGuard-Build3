
import React, { useState, useMemo, useEffect } from 'react';
import { CommentBankItem, RubricCriterion, Sentiment } from '../types';
import { Button } from './common/Button';
import { Select } from './common/Select';
import { X, Search, Trash2, Edit2, Save, PlusCircle, MessageSquarePlus } from 'lucide-react';
import { Card } from './common/Card';

interface CommentBankModalProps {
  isOpen: boolean;
  onClose: () => void;
  onInsertComment: (text: string) => void;
  rubric: RubricCriterion[];
  commentBank: CommentBankItem[];
  onAddComment: (newComment: Omit<CommentBankItem, 'id' | 'usage_count'>) => void;
  onUpdateComment: (updatedComment: CommentBankItem) => void;
  onDeleteComment: (commentId: string) => void;
  currentCriterionId?: string;
}

const CommentBankModal: React.FC<CommentBankModalProps> = (props) => {
  const {
    isOpen, onClose, onInsertComment, rubric, commentBank,
    onAddComment, onUpdateComment, onDeleteComment, currentCriterionId
  } = props;

  const [searchTerm, setSearchTerm] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState<Sentiment | 'All'>('All');
  const [criterionFilter, setCriterionFilter] = useState<string>('All');

  const [newCommentText, setNewCommentText] = useState('');
  const [newCommentSentiment, setNewCommentSentiment] = useState<Sentiment>(Sentiment.GrowthArea);
  const [newCommentCriterion, setNewCommentCriterion] = useState<string | null>(null);
  
  const [editingComment, setEditingComment] = useState<CommentBankItem | null>(null);

  useEffect(() => {
    if (currentCriterionId) {
        setCriterionFilter(currentCriterionId);
    }
  }, [currentCriterionId]);

  const filteredComments = useMemo(() => {
    return commentBank.filter(comment => {
      const matchesSearch = comment.text.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesSentiment = sentimentFilter === 'All' || comment.sentiment === sentimentFilter;
      const matchesCriterion = criterionFilter === 'All' || comment.criterion_id === criterionFilter;
      return matchesSearch && matchesSentiment && matchesCriterion;
    }).sort((a,b) => b.usage_count - a.usage_count);
  }, [commentBank, searchTerm, sentimentFilter, criterionFilter]);

  if (!isOpen) return null;

  const handleAddNewComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (newCommentText.trim() === '') return;
    onAddComment({
        text: newCommentText,
        sentiment: newCommentSentiment,
        criterion_id: newCommentCriterion,
    });
    setNewCommentText('');
  };

  const handleStartEdit = (comment: CommentBankItem) => {
      setEditingComment({ ...comment });
  };
  
  const handleSaveEdit = () => {
      if (editingComment) {
        onUpdateComment(editingComment);
        setEditingComment(null);
      }
  };

  // FIX: Changed component definition to React.FC to correctly handle the 'key' prop passed within the map function.
  const EditForm: React.FC<{comment: CommentBankItem}> = ({comment}) => (
     <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-md">
        <textarea 
            value={editingComment?.text}
            onChange={(e) => setEditingComment(prev => prev ? {...prev, text: e.target.value} : null)}
            className="w-full p-2 border rounded-md text-sm bg-white dark:bg-gray-700 text-black dark:text-white"
            rows={3}
        />
        <div className="flex justify-end space-x-2 mt-2">
            <Button size="sm" variant="secondary" onClick={() => setEditingComment(null)}>Cancel</Button>
            <Button size="sm" onClick={handleSaveEdit}>Save</Button>
        </div>
     </div>
  );

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-xl font-bold flex items-center"><MessageSquarePlus className="w-6 h-6 mr-2 text-primary"/>Comment Bank</h2>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"><X className="w-5 h-5"/></button>
        </div>

        <div className="flex-grow flex md:flex-row flex-col">
            {/* Left - List & Filters */}
            <div className="w-full md:w-3/5 p-4 border-r-0 md:border-r border-gray-200 dark:border-gray-700 flex flex-col">
                 {/* Filters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-4">
                    <Select value={criterionFilter} onChange={e => setCriterionFilter(e.target.value)}>
                        <option value="All">All Criteria</option>
                        {rubric.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                         <option value="">(No Criterion)</option>
                    </Select>
                     <Select value={sentimentFilter} onChange={e => setSentimentFilter(e.target.value as any)}>
                        <option value="All">All Sentiments</option>
                        <option value={Sentiment.Strength}>Strength</option>
                        <option value={Sentiment.GrowthArea}>Growth Area</option>
                    </Select>
                    <div className="relative sm:col-span-2">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search comments..." 
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="w-full p-2 pl-9 border rounded-md bg-white dark:bg-gray-900 text-black dark:text-white" 
                        />
                    </div>
                </div>

                {/* Comment List */}
                <div className="flex-grow overflow-y-auto space-y-2 pr-2">
                    {filteredComments.length > 0 ? filteredComments.map(comment => (
                       editingComment?.id === comment.id ? <EditForm key={comment.id} comment={comment}/> :
                        <Card 
                            key={comment.id} 
                            className="p-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer group"
                            
                        >
                            <div onClick={() => onInsertComment(comment.text)}>
                                <p className="text-sm text-gray-800 dark:text-gray-200">{comment.text}</p>
                                <div className="flex items-center text-xs mt-2 text-gray-400">
                                    <span className={`px-2 py-0.5 rounded-full ${comment.sentiment === Sentiment.Strength ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300'}`}>
                                        {comment.sentiment}
                                    </span>
                                    {comment.criterion_id && <span className="ml-2">| {rubric.find(r => r.id === comment.criterion_id)?.name}</span>}
                                </div>
                            </div>
                            <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleStartEdit(comment)} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600"><Edit2 className="w-3.5 h-3.5"/></button>
                                <button onClick={() => onDeleteComment(comment.id)} className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-danger"><Trash2 className="w-3.5 h-3.5"/></button>
                            </div>
                        </Card>
                    )) : (
                        <div className="text-center text-gray-500 py-8">No comments match your filters.</div>
                    )}
                </div>
            </div>

            {/* Right - Add New */}
            <div className="w-full md:w-2/5 p-4 bg-gray-50 dark:bg-gray-800/50">
                <form onSubmit={handleAddNewComment}>
                    <h3 className="text-lg font-semibold mb-3 flex items-center"><PlusCircle className="w-5 h-5 mr-2"/> Add New Comment</h3>
                    <div className="space-y-4">
                        <div>
                            <label className="text-sm font-medium">Comment Text</label>
                            <textarea 
                                value={newCommentText}
                                onChange={e => setNewCommentText(e.target.value)}
                                className="w-full p-2 border rounded-md mt-1 text-black dark:text-white bg-white dark:bg-gray-700"
                                rows={5}
                                placeholder="e.g., 'Excellent use of evidence to support the claim.'"
                            />
                        </div>
                         <div>
                            <label className="text-sm font-medium">Sentiment</label>
                             <Select value={newCommentSentiment} onChange={e => setNewCommentSentiment(e.target.value as Sentiment)} className="mt-1">
                                <option value={Sentiment.Strength}>Strength</option>
                                <option value={Sentiment.GrowthArea}>Growth Area</option>
                            </Select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Criterion (Optional)</label>
                             <Select value={newCommentCriterion ?? ''} onChange={e => setNewCommentCriterion(e.target.value || null)} className="mt-1">
                                <option value="">None</option>
                                {rubric.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                            </Select>
                        </div>
                        <Button type="submit" className="w-full">Save to Bank</Button>
                    </div>
                </form>
            </div>
        </div>
      </div>
    </div>
  );
};

export default CommentBankModal;
