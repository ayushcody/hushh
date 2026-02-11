import express from 'express';
import { userService } from '../services/user.service';

const router = express.Router();

// GET /api/user
// Get profile for current user
router.get('/', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'] as string || 'user-001';
        const user = await userService.getUserById(userId);

        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(user);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// PUT /api/user
// Update profile for current user
router.put('/', async (req, res) => {
    try {
        const userId = req.headers['x-user-id'] as string || 'user-001';
        const updates = req.body;

        const updatedUser = await userService.updateUser(userId, updates);

        if (!updatedUser) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json(updatedUser);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
