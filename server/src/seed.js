import 'dotenv/config';
import { connectDB, disconnectDB } from './config/db.js';
import Issue from './models/Issue.js';

const hoursAgo = (hours) => new Date(Date.now() - hours * 60 * 60 * 1000);

const SAMPLE_ISSUES = [
  {
    title: 'Fix JWT refresh race condition on concurrent requests',
    description:
      'When two API calls receive a 401 simultaneously, both trigger a refresh-token rotation request. The second call fails with an invalid token error and logs the user out unexpectedly. Implement a single in-flight refresh promise queue inside the Axios response interceptor.',
    status: 'Open',
    priority: 'High',
    tags: ['auth', 'bug', 'frontend'],
    assignee: 'Aarav Mehta',
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(6),
  },
  {
    title: 'Add MongoDB compound index for filtered issue queries',
    description:
      'The dashboard list endpoint scans the full issues collection when filtering by status and priority together. Add a compound index on { status: 1, priority: 1, createdAt: -1 } and verify query plans with explain("executionStats").',
    status: 'In Progress',
    priority: 'High',
    tags: ['database', 'performance', 'backend'],
    assignee: 'Priya Nair',
    createdAt: hoursAgo(18),
    updatedAt: hoursAgo(4),
  },
  {
    title: 'Webhook retry queue drops payloads after 503 timeout',
    description:
      'Outbound Slack notifications fail silently if the target endpoint responds with HTTP 503 during deployment windows. Add exponential backoff (3 retries max) and persist dead-letter events for inspection.',
    status: 'Open',
    priority: 'High',
    tags: ['backend', 'reliability', 'webhooks'],
    assignee: 'Daniel Kim',
    createdAt: hoursAgo(28),
    updatedAt: hoursAgo(28),
  },
  {
    title: 'Implement keyboard shortcut (Cmd/Ctrl+K) to focus search',
    description:
      'Developers navigating the issue board frequently switch between filters and search. Add a global keyboard listener that focuses the search input on Cmd+K / Ctrl+K and clears focus on Escape.',
    status: 'In Progress',
    priority: 'Medium',
    tags: ['ux', 'accessibility', 'frontend'],
    assignee: 'Sofia Martinez',
    createdAt: hoursAgo(40),
    updatedAt: hoursAgo(12),
  },
  {
    title: 'Standardize API validation error payload format',
    description:
      'Ensure all 400 Bad Request responses return { success: false, message, errors: [{ field, message }] } so client forms can highlight specific invalid inputs cleanly without string parsing.',
    status: 'Resolved',
    priority: 'High',
    tags: ['api', 'validation', 'backend'],
    assignee: 'Sameer Kulkarni',
    createdAt: hoursAgo(72),
    updatedAt: hoursAgo(20),
  },
  {
    title: 'Fix horizontal overflow on mobile filter toolbar',
    description:
      'On viewports narrower than 390px, the priority and sort dropdowns extend past the container edge causing horizontal scrolling. Update the flex/grid wrapping rules and test in Chrome DevTools responsive mode.',
    status: 'Open',
    priority: 'Medium',
    tags: ['ui', 'responsive', 'css'],
    assignee: 'Sofia Martinez',
    createdAt: hoursAgo(52),
    updatedAt: hoursAgo(52),
  },
  {
    title: 'Add CSV export button for resolved sprint issues',
    description:
      'Product leads want to export filtered issue lists at sprint review. Generate a properly escaped RFC 4180 CSV client-side containing title, status, priority, assignee, tags, and created date.',
    status: 'Open',
    priority: 'Low',
    tags: ['feature', 'export', 'frontend'],
    assignee: 'Liam OConnor',
    createdAt: hoursAgo(84),
    updatedAt: hoursAgo(84),
  },
  {
    title: 'Configure Helmet security headers and CORS allowlist',
    description:
      'Harden Express middleware by enabling Helmet default headers and restricting CORS origins to the configured CLIENT_ORIGIN environment variable instead of wildcard access.',
    status: 'Resolved',
    priority: 'Medium',
    tags: ['security', 'backend', 'devops'],
    assignee: 'Priya Nair',
    createdAt: hoursAgo(110),
    updatedAt: hoursAgo(60),
  },
  {
    title: 'Update onboarding README with Docker Compose quickstart',
    description:
      'New interns spend time setting up local MongoDB services manually. Document a quick troubleshooting note for Atlas vs. local MongoDB and clarify required .env variables.',
    status: 'In Progress',
    priority: 'Low',
    tags: ['docs', 'dx'],
    assignee: 'Liam OConnor',
    createdAt: hoursAgo(96),
    updatedAt: hoursAgo(30),
  },
  {
    title: 'Prevent double-submit on Create Issue modal',
    description:
      'Slow network connections allow users to click "Create Issue" twice, inserting duplicate records. Disable the submit button while the mutation is in flight and display an inline loading spinner.',
    status: 'Resolved',
    priority: 'Medium',
    tags: ['bug', 'ux', 'frontend'],
    assignee: 'Aarav Mehta',
    createdAt: hoursAgo(135),
    updatedAt: hoursAgo(90),
  },
];

async function seedDatabase() {
  try {
    await connectDB();

    const deleted = await Issue.deleteMany({});
    console.log(`[seed] Cleared ${deleted.deletedCount} existing issue(s)`);

    const inserted = await Issue.insertMany(SAMPLE_ISSUES, {
      ordered: true,
      timestamps: false,
    });
    console.log(`[seed] Inserted ${inserted.length} sample issues successfully`);
  } catch (err) {
    console.error('[seed] Failed to seed database:', err.message);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

seedDatabase();
