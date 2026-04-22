import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { VehicleServices } from './vehicle.service';

const createVehicle = catchAsync(async (req: Request, res: Response) => {
  const result = await VehicleServices.createVehicleInDB(req.body);

  sendResponse(res, {
    statusCode: 201,
    success: true,
    message: 'Vehicle created successfully',
    data: result,
  });
});

const getAllVehicles = catchAsync(async (req: Request, res: Response) => {
  const result = await VehicleServices.getAllVehiclesFromDB();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: result.length > 0 ? 'Vehicles retrieved successfully' : 'No vehicles found',
    data: result,
  });
});

const getSingleVehicle = catchAsync(async (req: Request, res: Response) => {
  const { vehicleId } = req.params;
  const result = await VehicleServices.getSingleVehicleFromDB(vehicleId as string);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Vehicle retrieved successfully',
    data: result,
  });
});

const updateVehicle = catchAsync(async (req: Request, res: Response) => {
  const { vehicleId } = req.params;
  const result = await VehicleServices.updateVehicleInDB(vehicleId as string, req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Vehicle updated successfully',
    data: result,
  });
});

const deleteVehicle = catchAsync(async (req: Request, res: Response) => {
  const { vehicleId } = req.params;
  const result = await VehicleServices.deleteVehicleFromDB(vehicleId as string);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Vehicle deleted successfully',
    data: undefined,
  });
});

export const VehicleControllers = {
  createVehicle,
  getAllVehicles,
  getSingleVehicle,
  updateVehicle,
  deleteVehicle,
};
