
import { Course, Assignment, Submission, RubricCriterion, CommentBankItem, Sentiment } from './types';

const courses: Course[] = [
    { id: 'BUS302', name: 'Business 302' },
];

const assignments: Assignment[] = [
  { id: 'A1', course: 'BUS302', title: 'Case Analysis 1', rubric_version: 'v1.0' }
];

const submissions: Submission[] = [
  { id: 'S1', assignment_id: 'A1', student_id: 'STU001', content: "The firm should pivot to subscription pricing because it aligns with current market trends toward service-based economies. This shift would create a predictable, recurring revenue stream, increasing the company's valuation and financial stability. Key competitors have already adopted this model, and failure to adapt could result in significant market share loss. The primary challenge will be communicating the value proposition to existing customers who are used to one-time purchases.", grading_order: 1 },
  { id: 'S2', assignment_id: 'A1', student_id: 'STU002', content: "While the analysis correctly identifies market trends, the recommendation to switch to a subscription model overlooks key operational hurdles. The company's current logistics and billing systems are not equipped to handle recurring payments and continuous service delivery. A phased rollout, starting with a pilot program for a new customer segment, would be a more prudent approach. This would allow the company to test the model, gather data, and build the necessary infrastructure before a full-scale launch.", grading_order: 2 },
  { id: 'S3', assignment_id: 'A1', student_id: 'STU003', content: "The recommendation to pivot to a subscription model is compelling but lacks supporting data. The analysis should include a financial model projecting the impact on revenue, customer acquisition cost, and lifetime value. Furthermore, it fails to address the potential for customer churn, which is a critical factor in the success of subscription businesses. Without this quantitative analysis, the recommendation remains a high-level strategic idea rather than an actionable business plan.", grading_order: 3 }
];

const rubricCriteria: RubricCriterion[] = [
  { id: 'C1', assignment_id: 'A1', name: 'Argument Clarity', description: 'Clear thesis and logical structure', max_points: 25 },
  { id: 'C2', assignment_id: 'A1', name: 'Evidence Use', description: 'Effective integration of sources', max_points: 25 }
];

const commentBankItems: CommentBankItem[] = [
  { id: 'CB1', text: "The thesis is exceptionally clear and provides a strong roadmap for the analysis.", criterion_id: 'C1', sentiment: Sentiment.Strength, usage_count: 5 },
  { id: 'CB2', text: "To enhance clarity, consider rephrasing the main argument to be more direct and concise.", criterion_id: 'C1', sentiment: Sentiment.GrowthArea, usage_count: 8 },
  { id: 'CB3', text: "Excellent integration of sources. The evidence provided directly supports the claims.", criterion_id: 'C2', sentiment: Sentiment.Strength, usage_count: 4 },
  { id: 'CB4', text: "The connection between the evidence and the argument could be made more explicit.", criterion_id: 'C2', sentiment: Sentiment.GrowthArea, usage_count: 10 },
  { id: 'CB5', text: "This is a well-structured and persuasive piece of writing.", criterion_id: null, sentiment: Sentiment.Strength, usage_count: 2 },
];

export const SEED_DATA = {
    courses,
    assignments,
    submissions,
    rubricCriteria,
    commentBankItems,
}
