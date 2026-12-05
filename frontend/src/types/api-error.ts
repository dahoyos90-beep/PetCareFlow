export class ApiError extends Error {
  readonly status: number;
  readonly path: string;

  constructor(
    status: number,
    message: string,
    path: string,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.path = path;
  }
}
