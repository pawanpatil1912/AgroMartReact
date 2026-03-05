import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import Equipment from '../models/Equipment.js';

const router = express.Router();

// @desc    Toggle like on equipment
// @route   POST /api/equipment/:id/like
// @access  Private
router.post('/:id/like', protect, async (req, res) => {
    try {
        const equipment = await Equipment.findById(req.params.id);

        if (!equipment) {
            return res.status(404).json({ message: 'Equipment not found' });
        }

        // Check if user has already liked the equipment
        const alreadyLikedIndex = equipment.likes.findIndex(
            (userId) => userId.toString() === req.user._id.toString()
        );

        if (alreadyLikedIndex !== -1) {
            // Un-like
            equipment.likes.splice(alreadyLikedIndex, 1);
        } else {
            // Like
            equipment.likes.push(req.user._id);
        }

        await equipment.save();
        res.status(200).json({ likes: equipment.likes });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @desc    Add comment to equipment
// @route   POST /api/equipment/:id/comment
// @access  Private
router.post('/:id/comment', protect, async (req, res) => {
    try {
        const { text } = req.body;
        const equipment = await Equipment.findById(req.params.id);

        if (!equipment) {
            return res.status(404).json({ message: 'Equipment not found' });
        }

        const newComment = {
            user: req.user._id,
            name: req.user.name,
            text,
        };

        equipment.comments.push(newComment);
        await equipment.save();

        res.status(201).json({ comments: equipment.comments });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default router;
