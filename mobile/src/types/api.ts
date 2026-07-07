export interface ApiResponse<T> {
  data: T;
  message?: string;
  statusCode?: number;
  success?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface CreateFindingPayload {
  auditId: string;
  clauseId?: string;
  description: string;
  evidence?: string;
  severity: string;
  departmentId: string;
  responsibleUserId?: string;
  dueDate: string;
  electronicSignatureRequired?: boolean;
}

export interface CreateNcrPayload {
  auditId: string;
  findingId?: string;
  description: string;
  evidence?: string;
  riskLevel: string;
  responsibleOwnerId?: string;
  dueDate: string;
}

export interface CreateDigitalSignaturePayload {
  userId: string;
  sourceType: string;
  sourceId: string;
  signatureData: string;
  signatureType: string;
}

export interface SendEnvelopePayload {
  sourceType: string;
  sourceId: string;
  signerEmails: string[];
  message?: string;
  provider?: string;
}
