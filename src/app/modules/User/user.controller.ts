import { Request, Response } from 'express';
import catchAsync from '../../utils/catchAsync';
import sendResponse from '../../utils/sendResponse';
import { UserServices } from './user.service';
import AppError from '../../errors/AppError';

const getAllUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await UserServices.getAllUsersFromDB();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Users retrieved successfully',
    data: result,
  });
});

const updateUser = catchAsync(async (req: Request, res: Response) => {
  const { userId } = req.params;
  const user = req.user;

  // Admin can update anyone, Customer can only update themselves
  if (user.role !== 'admin' && user.id !== Number(userId)) {
    throw new AppError(403, 'You are not authorized to update this user');
  }

  const result = await UserServices.updateUserInDB(userId as string, req.body);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'User updated successfully',
    data: result,
  });
});

const deleteUser = catchAsync(async (req: Request, res: Response) => {
  const { userId } = req.params;
  const result = await UserServices.deleteUserFromDB(userId as string);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'User deleted successfully',
    data: undefined,
  });
});

export const UserControllers = {
  getAllUsers,
  updateUser,
  deleteUser,
};
