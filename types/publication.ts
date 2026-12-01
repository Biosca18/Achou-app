export type PublicationType = "LOST" | "FOUND";

export type NewPublicationForm = {
  type: PublicationType;
  title: string;
  description: string;
  category: string;
  location: string;
};

export type PublicationStatus = "ACTIVE" | "RESOLVED";

export type Publication = {
  id: string;
  type: PublicationType;
  status: PublicationStatus;
  title: string;
  description: string;
  category: string;
  location: string;
  occurredAt: string;
  photoPath: string;
  receptionName: string;
  receptionInstructions: string;
  createdAt: string;
  updatedAt: string;
};
