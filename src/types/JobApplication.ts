
export type JobStatus = "SAVED" | "APPLIED" | "INTERVIEWING" | "OFFERED" | "REJECTED" | "WITHDRAWN";

export const statusColor: Record<JobStatus, string> = {
    SAVED: "rounded-full px-2 py-1 text-sm bg-yellow-100 text-yellow-800",
    APPLIED: "rounded-full px-2 py-1 text-sm bg-purple-100 text-purple-800",
    INTERVIEWING: "rounded-full px-2 py-1 text-sm bg-blue-100 text-blue-800",
    OFFERED: "rounded-full px-2 py-1 text-sm bg-green-100 text-green-800",
    REJECTED: "rounded-full px-2 py-1 text-sm bg-red-100 text-red-800",
    WITHDRAWN: "rounded-full px-2 py-1 text-sm bg-gray-100 text-gray-800",
};

export type JobApplication = {
    id: number;
    company: string;
    position: string;
    status: JobStatus;
    url: string | null;
    appliedAt?: string | null;
    nextActionAt?: string | null;
    notes?: string | null;
    createdAt: string;
    updatedAt: string;
};

export type ApplicationEventType = 'APPLIED' | 'FOLLOW_UP' | 'INTERVIEW' | 'NOTE';

export type ApplicationEvent = {
    id: number;
    applicationId: number;
    type: ApplicationEventType;
    note: string | null;
    occurredAt: string;
    createdAt: string;
};
