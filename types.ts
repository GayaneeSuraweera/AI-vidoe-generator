export enum VideoAspectRatio {
  SixteenNine = '16:9',
  NineSixteen = '9:16',
}

export interface ApiResponse {
  success: boolean;
  message?: string;
  videoUri?: string;
}

export type OperationType = Awaited<ReturnType<ReturnType<any>['models']['generateVideos']>>;