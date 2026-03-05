import User from '../models/User.js';
import Request from '../models/Request.js';
import Equipment from '../models/Equipment.js';

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
export const getUsers = async (req, res) => {
    try {
        const users = await User.find({}).select('-password');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteUser = async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (user) {
            await User.deleteOne({ _id: user._id });
            res.json({ message: 'User removed' });
        } else {
            res.status(404).json({ message: 'User not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get platform stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getStats = async (req, res) => {
    try {
        const userCount = await User.countDocuments();
        const equipmentCount = await Equipment.countDocuments();
        const requestCount = await Request.countDocuments();

        res.json({
            users: userCount,
            equipments: equipmentCount,
            requests: requestCount
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
