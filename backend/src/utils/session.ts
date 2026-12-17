import type { Request } from "express";

export const regenerateSession = (
  req: Request
): Promise<void> => {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
};

export const saveSession = (
  req: Request
): Promise<void> => {
  return new Promise((resolve, reject) => {
    req.session.save((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
};