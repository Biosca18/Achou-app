export class AppError extends Error {
  constructor(
    public override readonly name: string,
    message: string,
    public readonly action: string,
    public readonly statusCode: number,
  ) {
    super(message);
  }
}
