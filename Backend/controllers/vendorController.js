import Equipment from '../models/Equipment.js';
import Request from '../models/Request.js';

// @desc    Add new equipment
// @route   POST /api/vendor/equipment
// @access  Private/Vendor
export const addEquipment = async (req, res) => {
    try {
        const { name, description, price, type } = req.body;

        // Handle image from multer, or allow manual URL fallback if needed
        let imagePath = 'https://via.placeholder.com/300x200?text=Equipment';
        if (req.file) {
            imagePath = `/${req.file.path.replace(/\\/g, '/')}`; // Normalize backslashes for cross-platform
        } else if (req.body.image) {
            imagePath = req.body.image;
        }

        const equipment = new Equipment({
            name,
            description,
            price,
            type,
            image: imagePath,
            vendorId: req.user._id,
        });

        const createdEquipment = await equipment.save();
        res.status(201).json(createdEquipment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get vendor's equipment
// @route   GET /api/vendor/equipment
// @access  Private/Vendor
export const getMyEquipment = async (req, res) => {
    try {
        const equipments = await Equipment.find({ vendorId: req.user._id });
        res.json(equipments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update equipment
// @route   PUT /api/vendor/equipment/:id
// @access  Private/Vendor
export const updateEquipment = async (req, res) => {
    try {
        const { name, description, price, status, image } = req.body;

        const equipment = await Equipment.findOne({ _id: req.params.id, vendorId: req.user._id });

        if (equipment) {
            equipment.name = name || equipment.name;
            equipment.description = description || equipment.description;
            equipment.price = price || equipment.price;
            equipment.status = status || equipment.status;
            equipment.image = image || equipment.image;

            const updatedEquipment = await equipment.save();
            res.json(updatedEquipment);
        } else {
            res.status(404).json({ message: 'Equipment not found or not authorized' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Delete equipment
// @route   DELETE /api/vendor/equipment/:id
// @access  Private/Vendor
export const deleteEquipment = async (req, res) => {
    try {
        const equipment = await Equipment.findOne({ _id: req.params.id, vendorId: req.user._id });

        if (equipment) {
            await Equipment.deleteOne({ _id: equipment._id });
            res.json({ message: 'Equipment removed' });
        } else {
            res.status(404).json({ message: 'Equipment not found or not authorized' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get all requests for vendor's equipment
// @route   GET /api/vendor/requests
// @access  Private/Vendor
export const getRequests = async (req, res) => {
    try {
        const requests = await Request.find({ vendorId: req.user._id })
            .populate('equipmentId', 'name')
            .populate('farmerId', 'name email');
        res.json(requests);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update request status
// @route   PUT /api/vendor/requests/:id
// @access  Private/Vendor
export const updateRequestStatus = async (req, res) => {
    try {
        const { status } = req.body; // 'accepted' or 'rejected'
        const request = await Request.findOne({ _id: req.params.id, vendorId: req.user._id });

        if (request) {
            if (status === 'accepted' && request.startDate && request.endDate) {
                const overlapping = await Request.findOne({
                    equipmentId: request.equipmentId,
                    status: 'accepted',
                    _id: { $ne: request._id },
                    startDate: { $lte: request.endDate },
                    endDate: { $gte: request.startDate }
                });
                if (overlapping) {
                    return res.status(400).json({ message: 'Cannot accept: Equipment is already booked during these dates' });
                }
            }

            request.status = status;
            const updatedRequest = await request.save();
            res.json(updatedRequest);
        } else {
            res.status(404).json({ message: 'Request not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
