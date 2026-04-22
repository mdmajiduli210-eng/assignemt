import express from 'express';
import auth from '../../middlewares/auth';
import { UserControllers } from './user.controller';

const router = express.Router();

router.get('/', auth('admin'), UserControllers.getAllUsers);

router.put('/:userId', auth('admin', 'customer'), UserControllers.updateUser);

router.delete('/:userId', auth('admin'), UserControllers.deleteUser);

export const UserRoutes = router;
