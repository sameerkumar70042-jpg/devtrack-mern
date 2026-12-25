import { Router } from 'express';
import {
  createIssue,
  deleteIssue,
  getIssueById,
  getIssues,
  getIssueStats,
  updateIssue,
} from '../controllers/issueController.js';
import {
  validateCreateIssue,
  validateListQuery,
  validateObjectId,
  validateUpdateIssue,
} from '../middleware/validateIssue.js';

const router = Router();

// Register /stats BEFORE /:id so Express does not treat "stats" as an ObjectId param
router.get('/stats', getIssueStats);

router
  .route('/')
  .get(validateListQuery, getIssues)
  .post(validateCreateIssue, createIssue);

router
  .route('/:id')
  .get(validateObjectId, getIssueById)
  .put(validateObjectId, validateUpdateIssue, updateIssue)
  .patch(validateObjectId, validateUpdateIssue, updateIssue)
  .delete(validateObjectId, deleteIssue);

export default router;
