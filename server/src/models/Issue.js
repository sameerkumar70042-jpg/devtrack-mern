import mongoose from 'mongoose';

export const ISSUE_STATUSES = ['Open', 'In Progress', 'Resolved'];
export const ISSUE_PRIORITIES = ['Low', 'Medium', 'High'];

const issueSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    status: {
      type: String,
      enum: {
        values: ISSUE_STATUSES,
        message: 'Status must be one of: Open, In Progress, Resolved',
      },
      default: 'Open',
      index: true,
    },
    priority: {
      type: String,
      enum: {
        values: ISSUE_PRIORITIES,
        message: 'Priority must be one of: Low, Medium, High',
      },
      default: 'Medium',
      index: true,
    },
    tags: {
      type: [
        {
          type: String,
          trim: true,
          maxlength: [30, 'Each tag cannot exceed 30 characters'],
        },
      ],
      default: [],
      validate: {
        validator: (arr) => arr.length <= 10,
        message: 'An issue can have at most 10 tags',
      },
    },
    assignee: {
      type: String,
      required: [true, 'Assignee name is required'],
      trim: true,
      minlength: [2, 'Assignee name must be at least 2 characters'],
      maxlength: [60, 'Assignee name cannot exceed 60 characters'],
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Compound index speeds up filtered + newest-first dashboard queries
issueSchema.index({ status: 1, priority: 1, createdAt: -1 });

// Expose consistent JSON output (keep _id for MongoDB compatibility, add id alias)
issueSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

const Issue = mongoose.model('Issue', issueSchema);

export default Issue;
