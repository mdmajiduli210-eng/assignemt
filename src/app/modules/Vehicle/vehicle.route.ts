import express from 'express';
import auth from '../../middlewares/auth';
import { VehicleControllers } from './vehicle.controller';

const router = express.Router();

router.post('/', auth('admin'), VehicleControllers.createVehicle);

router.get('/', VehicleControllers.getAllVehicles);

router.get('/:vehicleId', VehicleControllers.getSingleVehicle);

router.put('/:vehicleId', auth('admin'), VehicleControllers.updateVehicle);

router.delete('/:vehicleId', auth('admin'), VehicleControllers.deleteVehicle);

export const VehicleRoutes = router;
