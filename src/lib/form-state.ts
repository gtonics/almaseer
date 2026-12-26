export type FormState = {
  status: 'idle' | 'success' | 'invalid' | 'failed' | 'limited';
  /** Field name to error code. Codes are turned into sentences by the dictionary. */
  errors?: Record<string, string>;
  values?: Record<string, string>;
  reference?: string;
};
export const initialFormState: FormState = { status: 'idle' };
