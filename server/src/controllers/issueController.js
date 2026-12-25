import Issue from '../models/Issue.js';

/**
 * Escapes regex metacharacters so user search input is treated as literal text
 * and cannot trigger invalid regex errors or expensive backtracking (ReDoS).
 */
function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/issues/stats
 * Computes dashboard counts in a single MongoDB aggregation round-trip.
 */
export async function getIssueStats(_req, res, next) {
  try {
    const [result] = await Issue.aggregate([
      {
        $facet: {
          total: [{ $count: 'count' }],
          byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
          highPriority: [
            { $match: { priority: 'High' } },
            { $count: 'count' },
          ],
          highPriorityUnresolved: [
            { $match: { priority: 'High', status: { $ne: 'Resolved' } } },
            { $count: 'count' },
          ],
        },
      },
    ]);

    const statusCounts = { Open: 0, 'In Progress': 0, Resolved: 0 };
    for (const item of result.byStatus) {
      if (item._id in statusCounts) {
        statusCounts[item._id] = item.count;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        total: result.total[0]?.count ?? 0,
        open: statusCounts.Open,
        inProgress: statusCounts['In Progress'],
        resolved: statusCounts.Resolved,
        highPriority: result.highPriority[0]?.count ?? 0,
        highPriorityUnresolved: result.highPriorityUnresolved[0]?.count ?? 0,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/issues
 * Lists issues with optional search, status/priority filtering, and sorting.
 */
export async function getIssues(req, res, next) {
  try {
    const { search, status, priority, sort = 'newest' } = req.validatedQuery || req.query;

    const match = {};
    if (status) match.status = status;
    if (priority) match.priority = priority;

    if (search) {
      const safePattern = new RegExp(escapeRegex(search), 'i');
      match.$or = [
        { title: safePattern },
        { description: safePattern },
        { tags: safePattern },
        { assignee: safePattern },
      ];
    }

    let issues;

    if (sort === 'priority_desc' || sort === 'priority_asc') {
      // Map priority labels to numeric weights because alphabetical sort yields High < Low < Medium
      const direction = sort === 'priority_desc' ? -1 : 1;
      const docs = await Issue.aggregate([
        { $match: match },
        {
          $addFields: {
            priorityWeight: {
              $switch: {
                branches: [
                  { case: { $eq: ['$priority', 'High'] }, then: 3 },
                  { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
                  { case: { $eq: ['$priority', 'Low'] }, then: 1 },
                ],
                default: 0,
              },
            },
          },
        },
        { $sort: { priorityWeight: direction, createdAt: -1 } },
        { $project: { priorityWeight: 0 } },
      ]);

      issues = docs.map((doc) => ({ ...doc, id: String(doc._id) }));
    } else {
      const sortOrder = sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };
      issues = await Issue.find(match).sort(sortOrder);
    }

    res.status(200).json({
      success: true,
      count: issues.length,
      data: issues,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/issues/:id
 * Fetches a single issue by ObjectId.
 */
export async function getIssueById(req, res, next) {
  try {
    const issue = await Issue.findById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found',
      });
    }

    res.status(200).json({
      success: true,
      data: issue,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/issues
 * Creates a new issue using validated request payload.
 */
export async function createIssue(req, res, next) {
  try {
    const issue = await Issue.create(req.validatedBody);

    res.status(201).json({
      success: true,
      message: 'Issue created successfully',
      data: issue,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT / PATCH /api/issues/:id
 * Updates one or more fields on an existing issue.
 */
export async function updateIssue(req, res, next) {
  try {
    const issue = await Issue.findByIdAndUpdate(
      req.params.id,
      { $set: req.validatedBody },
      { new: true, runValidators: true }
    );

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Issue updated successfully',
      data: issue,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/issues/:id
 * Permanently removes an issue by ObjectId.
 */
export async function deleteIssue(req, res, next) {
  try {
    const issue = await Issue.findByIdAndDelete(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Issue deleted successfully',
      data: { id: issue.id },
    });
  } catch (err) {
    next(err);
  }
}
