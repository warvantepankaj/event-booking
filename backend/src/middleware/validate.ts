import type { RequestHandler } from "express";
import type { ZodType } from "zod";

export const validate = (
  schema: ZodType
): RequestHandler => {
  return async (req, res, next): Promise<void> => {
    const validatedData = await schema.parseAsync({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    res.locals.validated = validatedData;

    next();
  };
};