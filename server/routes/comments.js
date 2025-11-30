const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Issue = require('../models/Issues');
const Comment = require('../models/Comment');

router.post('/:issueId', auth, async (req, res, next) => {
  try {
    const { text, parent } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ message: 'Comment text required' });

    const issue = await Issue.findById(req.params.issueId);
    if (!issue) return res.status(404).json({ message: 'Issue not found' });

    const isReporter = issue.reporter.equals(req.user._id);
    if (req.user.role === 'User' && !isReporter) {
      return res.status(403).json({ message: 'Only reporter can comment' });
    }

    const comment = await Comment.create({ text, author: req.user._id, issue: issue._id, parent: parent || null });
    issue.comments.push(comment._id);
    await issue.save();

    await comment.populate('author', 'name email role');
    res.status(201).json(comment);
  } catch (err) { next(err); }
});

module.exports = router;
