export type ApplicationCreateRequest = {
  userId: number;
  petId: number;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  message: string | null;
};

export type ApplicationResponse = {
  id: number;
  userId: number;
  petId: number;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  message: string | null;
  status: string;
  reviewNotes: string | null;
  createdAt: string;
  updatedAt: string;
};
