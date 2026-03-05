import Equipment from '../models/Equipment.js';
import Request from '../models/Request.js';

// @desc    Get all available equipment
// @route   GET /api/farmer/equipment
// @access  Private/Farmer
export const getAvailableEquipment = async (req, res) => {
    try {
        const equipments = await Equipment.find({ status: 'available' })
            .populate('vendorId', 'name email');
        res.json(equipments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a request to rent/buy
// @route   POST /api/farmer/requests
// @access  Private/Farmer
export const createRequest = async (req, res) => {
    try {
        const { equipmentId, vendorId, type, startDate, endDate } = req.body;

        if (type === 'rent' && (!startDate || !endDate)) {
            return res.status(400).json({ message: 'Start and end dates are required for renting.' });
        }

        if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
            return res.status(400).json({ message: 'End date cannot be before start date.' });
        }

        const requestExists = await Request.findOne({
            equipmentId,
            farmerId: req.user._id,
            status: { $in: ['pending', 'accepted'] }
        });

        if (requestExists) {
            return res.status(400).json({ message: 'You already have a pending or accepted request for this equipment' });
        }

        if (startDate && endDate) {
            const overlapping = await Request.findOne({
                equipmentId,
                status: 'accepted',
                startDate: { $lte: endDate },
                endDate: { $gte: startDate }
            });
            if (overlapping) {
                return res.status(400).json({ message: 'Equipment is already booked for these dates' });
            }
        }

        const request = new Request({
            equipmentId,
            farmerId: req.user._id,
            vendorId,
            type,
            startDate,
            endDate
        });

        const createdRequest = await request.save();
        res.status(201).json(createdRequest);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get farmer's requests
// @route   GET /api/farmer/requests
// @access  Private/Farmer
export const getMyRequests = async (req, res) => {
    try {
        const requests = await Request.find({ farmerId: req.user._id })
            .populate('equipmentId', 'name price image type')
            .populate('vendorId', 'name email');
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
