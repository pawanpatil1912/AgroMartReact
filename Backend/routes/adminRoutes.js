import express from 'express';
import { getUsers, deleteUser, getStats } from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, admin);

router.route('/users').get(getUsers);
router.route('/users/:id').delete(deleteUser);
router.route('/stats').get(getStats);

export default router;
