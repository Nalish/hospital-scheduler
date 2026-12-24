
declare global {
  namespace Express {
    interface User {
      id: string;
      userId: string;
      role: "PATIENT" | "DOCTOR" | "ADMIN";
    }

    interface Request {
      user?: User;
    }
  }
}

export {};
