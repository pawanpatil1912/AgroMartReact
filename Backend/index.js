import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import connectDB from './config/db.js';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

import authRoutes from './routes/authRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import vendorRoutes from './routes/vendorRoutes.js';
import farmerRoutes from './routes/farmerRoutes.js';
import equipmentRoutes from './routes/equipmentRoutes.js';

dotenv.config();

connectDB().then(async () => {
    try {
        const adminExists = await User.findOne({ email: 'admin@gmail.com' });
        if (!adminExists) {
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('Admin@123', salt);
            await User.create({
                name: 'Admin',
                email: 'admin@gmail.com',
                password: hashedPassword,
                role: 'Admin'
            });
            console.log('Default Admin (admin@gmail.com) created successfully');
        }
    } catch (error) {
        console.error('Error seeding admin:', error);
    }
});

const app = express();

app.use(cors());
app.use(express.json());

import path from 'path';

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/vendor', vendorRoutes);
app.use('/api/farmer', farmerRoutes);
app.use('/api/equipment', equipmentRoutes);


const __dirname = path.resolve();
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

app.get('/', (req, res) => {
    res.send('API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`));
