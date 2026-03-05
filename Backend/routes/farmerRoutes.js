import express from 'express';
import {
    getAvailableEquipment,
    createRequest,
    getMyRequests
} from '../controllers/farmerController.js';
import { protect, farmer } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, farmer);

router.route('/equipment').get(getAvailableEquipment);
router.route('/requests').post(createRequest).get(getMyRequests);

export default router;
