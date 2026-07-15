export interface Article {
  id: string;
  title: string;
  category: string;
  date: string;
  author: string;
  image: string;
  excerpt: string;
  content: string;
}

export interface Program {
  id: string;
  title: string;
  category: 'Pelajar' | 'Mahasiswa' | 'Beasiswa Hafidz';
  quota: number;
  image: string;
  description: string;
  jenjang: string;
  durasi: string;
  lokasi: string;
  status: 'OPEN' | 'CLOSED';
  requirements: string[];
}

export interface Partner {
  id: string;
  name: string;
  logo: string;
}

export interface Alumni {
  id: string;
  name: string;
  role: string;
  image: string;
  quote: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface SelectionStage {
  id: string;
  name: string;
  status: 'done' | 'active' | 'pending';
  dateText?: string;
}

export interface ApplicantStatus {
  registrationNumber: string;
  name: string;
  programName: string;
  registrationDate: string;
  scholarshipType: string;
  nearestLocation: string;
  statusMessage: string;
  statusDetail: string;
  isVerified: boolean;
  history: SelectionStage[];
  statusDateLimit?: string;
  jenjang?: string;
}
