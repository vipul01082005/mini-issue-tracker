import mongoose from 'mongoose';
import Issue from '../models/Issue.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const validateId = (id) => {
  if (!mongoose.isValidObjectId(id)) throw new ApiError(400, 'Invalid issue id');
};
export const listIssues = asyncHandler(async (req, res) => {
  const { search, status, priority, page, limit } = req.query;
  const filter = { owner: req.user._id };
  if (search) filter.title = { $regex: escapeRegex(search), $options: 'i' };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  const [issues, total] = await Promise.all([
    Issue.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
    Issue.countDocuments(filter)
  ]);
  res.json({ success: true, data: { issues, pagination: { page, limit, total, pages: Math.ceil(total / limit) } } });
});
export const createIssue = asyncHandler(async (req, res) => {
  const issue = await Issue.create({ ...req.body, owner: req.user._id });
  res.status(201).json({ success: true, data: { issue } });
});
export const getIssue = asyncHandler(async (req, res) => {
  validateId(req.params.id);
  const issue = await Issue.findOne({ _id: req.params.id, owner: req.user._id });
  if (!issue) throw new ApiError(404, 'Issue not found');
  res.json({ success: true, data: { issue } });
});
export const updateIssue = asyncHandler(async (req, res) => {
  validateId(req.params.id);
  const allowed = ['title', 'description', 'priority', 'status'];
  const updates = Object.fromEntries(Object.entries(req.body).filter(([key]) => allowed.includes(key)));
  const issue = await Issue.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id }, { $set: updates },
    { new: true, runValidators: true }
  );
  if (!issue) throw new ApiError(404, 'Issue not found');
  res.json({ success: true, data: { issue } });
});
export const deleteIssue = asyncHandler(async (req, res) => {
  validateId(req.params.id);
  const issue = await Issue.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!issue) throw new ApiError(404, 'Issue not found');
  res.json({ success: true, data: { message: 'Issue deleted' } });
});
