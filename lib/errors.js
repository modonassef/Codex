import OpenAI from "openai";

// An error whose text is safe and useful to show in the app.
export class UserError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function explainApiError(error) {
  if (error instanceof UserError) return error;
  if (error instanceof OpenAI.APIConnectionError) return new UserError(502, "offline", "Couldn't reach OpenAI. Check the internet connection and try again.");
  if (error.status === 401) return new UserError(502, "bad_key", "OpenAI rejected the API key. Check OPENAI_API_KEY in .env and restart the app.");
  if (error.status === 429) return new UserError(502, "rate_limit", "OpenAI's rate limit was reached or the account has no credits left.");
  if (error.status === 403 || error.status === 404) return new UserError(502, "model_access", "This API key can't use the selected model. Check OPENAI_MODEL in .env.");
  return new UserError(502, "ai_failed", "OpenAI couldn't finish this request. Please try again.");
}
