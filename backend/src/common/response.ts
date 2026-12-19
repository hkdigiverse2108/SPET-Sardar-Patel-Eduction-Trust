import type { Response } from 'express';

export class ApiResponse<T = any> {
  public success: boolean;
  public status: number;
  public message: string;
  public data: T;
  public error?: any;

  constructor(status: number, message: string, data: T, error?: any) {
    this.success = status >= 200 && status < 300;
    this.status = status;
    this.message = message;
    this.data = data;
    if (error !== undefined) this.error = error;
  }
}

export function sendSuccess<T>(res: Response, status: number, message: string, data: T) {
  return res.status(status).json(new ApiResponse(status, message, data));
}

export function sendError(res: Response, status: number, message: string, error?: any) {
  return res.status(status).json(new ApiResponse(status, message, null, error));
}
