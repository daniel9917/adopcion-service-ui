export type ApplicationCreateRequest = {
  petId: number;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  message: string | null;
};

export type ApplicationStatus = 'PENDING' | 'NEEDS_INFO' | 'APPROVED' | 'REJECTED' | 'COMPLETED';

export type ApplicationPatchRequest = {
  status: ApplicationStatus;
  applicantName?: string | null;
  applicantEmail?: string | null;
  applicantPhone?: string | null;
  message?: string | null;
};

export type AdoptionApplicationReviewNoteCreateRequest = {
  note: string;
};

export type AdoptionApplicationReviewNoteResponse = {
  id: number;
  note: string;
  createdBy: string;
  createdAt: string;
};

export type ApplicationResponse = {
  applicationId: number;
  userId: number;
  petId: number;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  message: string | null;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
};

export type ApplicationPage = {
  content: ApplicationResponse[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  numberOfElements: number;
  first: boolean;
  last: boolean;
  empty: boolean;
};
