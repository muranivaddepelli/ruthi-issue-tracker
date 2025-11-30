const express = require('express');
const router = express.Router();
const Joi = require('joi');
const auth = require('../middleware/auth');
const roles = require('../middleware/roles');
const Issue = require('../models/Issues');
const Audit = require('../models/Audit');
const User = require('../models/User');

const issueSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(''),
  priority: Joi.string().valid('Low','Medium','High').default('Medium'),
  assignee: Joi.string().optional()
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { error, value } = issueSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });
    const issue = await Issue.create({ ...value, reporter: req.user._id });
    res.status(201).json(issue);
  } catch (err) { next(err); }
});

router.get('/', auth, async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.priority) filter.priority = req.query.priority;

    if (req.user.role === 'User') {
      filter.reporter = req.user._id;
    }

    const issues = await Issue.find(filter)
      .populate('reporter','name email role')
      .populate('assignee','name email role')
      .sort({ createdAt: -1 });

    res.json(issues);
  } catch (err) { next(err); }
});

router.get('/:id', auth, async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id)
      .populate('reporter','name email role')
      .populate('assignee','name email role')
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'name email role' }
      })
      .populate({
        path: 'audit',
        populate: { path: 'by', select: 'name email role' }
      });

    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    if (req.user.role === 'User' && !issue.reporter._id.equals(req.user._id)) {
      return res.status(403).json({ message: 'Forbidden' });
    }

    res.json(issue);
  } catch (err) { next(err); }
});

router.put('/:id', auth, async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const allowed = ['title','description','priority'];
    const isOwner = issue.reporter.equals(req.user._id) || req.user.role === 'Admin' || (issue.assignee && issue.assignee.equals(req.user._id));
    if (!isOwner) return res.status(403).json({ message: 'Forbidden' });

    allowed.forEach(f => { if (req.body[f] !== undefined) issue[f] = req.body[f]; });
    await issue.save();

    res.json(issue);
  } catch (err) { next(err); }
});

router.patch('/:id/status', auth, roles(['Developer','Admin']), async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['Open','In-Progress','Resolved'].includes(status)) return res.status(400).json({ message: 'Invalid status' });
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const before = { status: issue.status };
    issue.status = status;
    await issue.save();

    const audit = await Audit.create({ issue: issue._id, action: 'status_changed', by: req.user._id, before, after: { status } });
    issue.audit.push(audit._id);
    await issue.save();

    const populated = await Issue.findById(issue._id)
      .populate('reporter','name email role')
      .populate('assignee','name email role')
      .populate({ path: 'audit', populate: { path: 'by', select: 'name email role' } });

    res.json(populated);
  } catch (err) { next(err); }
});

router.patch('/:id/assign', auth, roles('Admin'), async (req, res, next) => {
  try {
    const { assigneeId } = req.body;
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const assignee = await User.findById(assigneeId);
    if (!assignee) return res.status(404).json({ message: 'Assignee user not found' });

    const before = { assignee: issue.assignee };
    issue.assignee = assignee._id;
    await issue.save();

    const audit = await Audit.create({ issue: issue._id, action: 'assigned', by: req.user._id, before, after: { assignee: assignee._id } });
    issue.audit.push(audit._id);
    await issue.save();

    const populated = await Issue.findById(issue._id)
      .populate('reporter','name email role')
      .populate('assignee','name email role')
      .populate({ path: 'audit', populate: { path: 'by', select: 'name email role' } });

    res.json(populated);
  } catch (err) { next(err); }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const issue = await Issue.findById(req.params.id);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });
    if (!issue.reporter.equals(req.user._id) && req.user.role !== 'Admin') return res.status(403).json({ message: 'Forbidden' });
    await issue.remove();
    res.json({ message: 'Deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
