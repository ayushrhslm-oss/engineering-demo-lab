export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export function required(
  value: unknown,
  label: string,
  min = 1,
  max = 160,
): string {
  if (
    typeof value !== "string" ||
    value.trim().length < min ||
    value.trim().length > max
  )
    throw new ApiError(
      400,
      `${label} must contain ${min} to ${max} characters.`,
    );
  return value.trim();
}
