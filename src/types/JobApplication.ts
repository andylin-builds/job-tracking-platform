export type JobStatus =
    | "SAVED"
    | "APPLIED"
    | "INTERVIEWING"
    | "OFFERED"
    | "REJECTED"
    | "WITHDRAWN";

export const statusColor: Record<JobStatus, string> = {
    SAVED: "rounded-md px-2 py-1 text-sm bg-yellow-100 text-yellow-800",
    APPLIED: "rounded-md px-2 py-1 text-sm bg-purple-100 text-purple-800",
    INTERVIEWING: "rounded-md px-2 py-1 text-sm bg-blue-100 text-blue-800",
    OFFERED: "rounded-md px-2 py-1 text-sm bg-green-100 text-green-800",
    REJECTED: "rounded-md px-2 py-1 text-sm bg-red-100 text-red-800",
    WITHDRAWN: "rounded-md px-2 py-1 text-sm bg-gray-100 text-gray-800",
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

export type FormErrors = Partial<
    Record<
        "company" | "position" | "url" | "notes" | "appliedAt" | "nextActionAt" | "general",
        string
    >
>;

export type ApplicationEventType =
    | "APPLIED"
    | "FOLLOW_UP"
    | "INTERVIEW"
    | "OFFERED"
    | "REJECTED"
    | "WITHDRAWN"
    | "NOTE";

export type ApplicationEvent = {
    id: number;
    applicationId: number;
    type: ApplicationEventType;
    note: string | null;
    occurredAt: string;
    createdAt: string;
};

// 篩選按鈕型別
export type FilterStatus = JobStatus | "ALL" | "FOLLOW_UP";

// 所有職缺陣列
export const statusOptions: readonly JobApplication["status"][] = [
    "SAVED",
    "APPLIED",
    "INTERVIEWING",
    "OFFERED",
    "REJECTED",
    "WITHDRAWN",
];

// 結束狀態
export const terminalStatuses: readonly JobStatus[] = [
    "OFFERED",
    "REJECTED",
    "WITHDRAWN",
];

// 篩選按鈕
export const filterButtonOptions: readonly FilterStatus[] = [
    "ALL",
    "SAVED",
    "APPLIED",
    "INTERVIEWING",
    "OFFERED",
    "REJECTED",
    "WITHDRAWN",
    "FOLLOW_UP",
];

// 狀態說明文字
export const statusLabels: Record<FilterStatus, string> = {
    ALL: "全部",
    SAVED: "已收藏",
    APPLIED: "已投遞",
    INTERVIEWING: "面試中",
    OFFERED: "已錄取",
    REJECTED: "已拒絕",
    WITHDRAWN: "已撤回",
    FOLLOW_UP: "需要跟進",
};

// 事件說明文字
export const eventLabels: Record<ApplicationEventType, string> = {
    APPLIED: "已投遞",
    FOLLOW_UP: "跟進",
    INTERVIEW: "面試",
    OFFERED: "錄取",
    REJECTED: "婉拒",
    WITHDRAWN: "已撤回",
    NOTE: "備註",
};

export const eventTypeByStatus: Partial<
    Record<JobStatus, ApplicationEventType>
> = {
    APPLIED: "APPLIED",
    INTERVIEWING: "INTERVIEW",
    OFFERED: "OFFERED",
    REJECTED: "REJECTED",
    WITHDRAWN: "WITHDRAWN",
};

// 事件陣列
export const eventOptions: readonly ApplicationEventType[] = [
    "APPLIED",
    "FOLLOW_UP",
    "INTERVIEW",
    "OFFERED",
    "REJECTED",
    "WITHDRAWN",
    "NOTE",
];
