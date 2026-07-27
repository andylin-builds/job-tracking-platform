import type { JobStatus } from "@/types/JobApplication";

const allowedStatusTransitions: Record<JobStatus, readonly JobStatus[]> = {
    SAVED: ["APPLIED", "WITHDRAWN"],
    APPLIED: ["INTERVIEWING", "OFFERED", "REJECTED", "WITHDRAWN"],
    INTERVIEWING: ["OFFERED", "REJECTED", "WITHDRAWN"],
    OFFERED: [],
    REJECTED: [],
    WITHDRAWN: [],
};

type StatusTransitionProps = {
    currentStatus: JobStatus;
    nextStatus: JobStatus;
};

export default function isAllowedStatusTransition({
    currentStatus,
    nextStatus
}: StatusTransitionProps): boolean {
    return allowedStatusTransitions[currentStatus].includes(nextStatus);
}
