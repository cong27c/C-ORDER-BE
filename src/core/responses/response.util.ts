import { Response } from "express";

/**
 * Trả response thành công
 * @param res Express Response
 * @param data Dữ liệu trả về
 * @param message Thông điệp
 * @param status HTTP status code (mặc định 200)
 */
export const successResponse = <T>(
  res: Response,
  data: T,
  message = "Success",
  status = 200
) => {
  return res.status(status).json({
    success: true,
    message,
    data,
  });
};

/**
 * Trả response lỗi
 * @param res Express Response
 * @param message Thông điệp lỗi
 * @param status HTTP status code (mặc định 400)
 * @param errors Chi tiết lỗi (nếu có)
 */
export const errorResponse = (
  res: Response,
  message = "Error",
  status = 400,
  errors?: any
) => {
  return res.status(status).json({
    success: false,
    message,
    errors,
  });
};
