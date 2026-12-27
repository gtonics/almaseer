export type FormState = {
  status: 'idle' | 'success' | 'invalid' | 'failed' | 'limited' | 'email';
  /** Field name to error code. Codes are turned into sentences by the dictionary. */
  errors?: Record<string, string>;
  values?: Record<string, string>;
  reference?: string;
  /** The finished message, for the visitor to send if the website could not. */
  mail?: { subject: string; text: string };
};
export const initialFormState: FormState = { status: 'idle' };
