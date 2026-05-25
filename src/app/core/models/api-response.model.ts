export interface ApiResponse<T> {
  timestamp: string;
  status: number;
  message: string;
  data: T;
  errorCode?: string;
}

export interface ApiErrorResponse {
  timestamp: string;
  status: number;
  message: string;
  errorCode?: string;
  data?: Record<string, string> | null;
}
