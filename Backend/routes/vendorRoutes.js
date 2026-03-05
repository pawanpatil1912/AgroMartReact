import express from 'express';
import {
    addEquipment,
    getMyEquipment,
    updateEquipment,
    deleteEquipment,
    getRequests,
    updateRequestStatus
} from '../controllers/vendorController.js';
import { protect, vendor } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.use(protect, vendor);

router.route('/equipment')
    .post(upload.single('image'), addEquipment)
    .get(getMyEquipment);

router.route('/equipment/:id')
    .put(updateEquipment)
    .delete(deleteEquipment);

router.route('/requests')
    .get(getRequests);

router.route('/requests/:id')
    .put(updateRequestStatus);

export default router;
