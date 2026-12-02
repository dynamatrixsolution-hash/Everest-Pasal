// ==============================================================================
// EVEREST PASAL - ORDER DOMAIN ERRORS
// Typed HTTP-aware errors for Order, Checkout, Promo & Cancellation flows
// ==============================================================================

export class OrderDomainError extends Error {
  public readonly code: string;
  public readonly statusCode: number;

  constructor(code: string, message: string, statusCode: number = 400) {
    super(message);
    this.name = 'OrderDomainError';
    this.code = code;
    this.statusCode = statusCode;
  }
}
