import { z } from 'zod'

export const signupDto = z.object({
  name: z
    .string()
    .min(1, {
      error: 'form.errors.firstName.required',
    })
    .max(64, {
      error: 'form.errors.firstName.maxLength',
    }),
  password: z
    .string()
    .trim()
    .min(1, {
      error: 'form.errors.password.required',
    })
    .min(8, {
      error: 'form.errors.password.minLength',
    }),
  agree: z.coerce.boolean().refine((value) => value === true, {
    error: 'form.terms.required',
  }),
});
