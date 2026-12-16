
import type { Request, Response } from "express";
import {
  registerPatient,
  loginUser
} from "../services/auth.service.js";
import {
  registerSchema,
  loginSchema
} from "../validators/auth.validator.js";

export async function register(req: Request, res: Response) {
  try {
    const validation = registerSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten()
      });
    }

    const patient = await registerPatient(validation.data);

    return res.status(201).json({
      success: true,
      message: "Patient registered successfully",
      data: patient
    });
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Registration failed";

    return res.status(400).json({
      success: false,
      message
    });
  }
}

export async function login(req: Request, res: Response) {
  try {
    const validation = loginSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten()
      });
    }

    const result = await loginUser(
      validation.data.email,
      validation.data.password
    );

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: result
    });
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : "Login failed";

    return res.status(401).json({
      success: false,
      message
    });
  }
}
