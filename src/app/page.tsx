"use client";
import { JobApplication, JobStatus, statusColor } from "@/types/JobApplication";
import { useState, useEffect } from "react";

function DateTimeFormat(timeString: string): string {
    return new Intl.DateTimeFormat("zh-TW", {
        year: "numeric",
        month: "numeric",
        day: "numeric",
        timeZone: "Asia/Taipei",
    }).format(new Date(timeString));
}

function ApplicationCard({
    application,
    onStatusChange,
    onDeleteJob
}: {
    application: JobApplication;
    onStatusChange: (id: JobApplication["id"], newStatus: JobStatus) => void;
    onDeleteJob: (id: JobApplication["id"]) => void;
}) {
    return <article className="w-full rounded-lg border p-4">
        <h2>公司名稱：{application.company}</h2>
        <p>職位：{application.position}</p>
        <span className={statusColor[application.status]}>狀態：{application.status}</span>
        <div className="flex flex-wrap gap-1">
            <label htmlFor={`jobStatus-${application.id}`}>更新職缺狀態：</label>
            <select
                id={`jobStatus-${application.id}`}
                name={`status-${application.id}`}
                value={application.status}
                onChange={(e) => onStatusChange(application.id, e.target.value as JobStatus)}>
                {
                    statusOptions.map((status) => (
                        <option key={status} value={status}>{statusLabels[status]}</option>
                    ))
                }
            </select>
        </div>
        {application.notes && (<p className="text-sm px-2 py-2 font-medium text-white">備註：{application.notes}</p>)}

        <p>應徵日期：{application.appliedAt ? DateTimeFormat(application.appliedAt) : "尚未應徵"}
        </p>
        {application.nextActionAt && (
            <p>跟進日期：{DateTimeFormat(application.nextActionAt)}</p>
        )}
        <div className="flex flex-wrap gap-4">
            {application.url !== "" && application.url !== null
                ? <a
                    className="inline-flex min-w-24 items-center justify-center rounded-md bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700"
                    href={application.url}
                    target="_blank"
                    rel="noopener noreferrer">查看職缺</a>
                : <span className="rounded-md min-w-24 py-2 text-sm bg-zinc-800 text-white text-center">尚無連結</span>
            }
            <button
                type="button"
                className="rounded-md px-3 py-2 text-sm font-medium min-w-24 bg-red-900 text-white"
                onClick={() => onDeleteJob(application.id)}
            >刪除職缺</button>
        </div>
    </article>;
}

type FilterStatus = JobStatus | "ALL" | "FOLLOW_UP";

type FilterButtonProps = {
    label: string;
    value: FilterStatus;
    selectedStatus: FilterStatus;
    onSelect: (status: FilterStatus) => void;
};

function FilterButton({
    label,
    value,
    selectedStatus,
    onSelect,
}: FilterButtonProps) {
    const isSelect = selectedStatus === value;
    return <button
        type="button"
        className={`rounded-md px-3 py-2 text-sm font-medium ${isSelect
            ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
            : "bg-zinc-900 text-white"}`
        }
        onClick={() => onSelect(value)}
    >{label}</button>;
}

type FormFieldProps = {
    label: string;
    inputId: string;
    inputValue: string;
    errorMessage?: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "value">;

function FormField({
    label,
    inputId,
    inputValue,
    errorMessage,
    ...inputProps
}: FormFieldProps) {
    return <div className="flex flex-col gap-2">
        <label htmlFor={inputId}>{label}</label>
        <input
            className="w-50 rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
            id={inputId}
            value={inputValue}
            {...inputProps}
        />
        {errorMessage && (<p className="text-sm text-red-600" role="alert">{errorMessage}</p>)}
    </div>;
}

// 所有職缺狀態
const statusOptions: JobApplication["status"][] = ["SAVED", "APPLIED", "INTERVIEWING", "OFFERED", "REJECTED", "WITHDRAWN"] as const;
// 篩選按鈕
const filterButtonOptions: FilterStatus[] = ["ALL", "SAVED", "APPLIED", "INTERVIEWING", "OFFERED", "REJECTED", "WITHDRAWN", "FOLLOW_UP"] as const;
// 狀態說明文字
const statusLabels: Record<FilterStatus, string> = {
    ALL: "全部",
    SAVED: "已收藏",
    APPLIED: "已投遞",
    INTERVIEWING: "面試中",
    OFFERED: "已錄取",
    REJECTED: "已拒絕",
    WITHDRAWN: "已撤回",
    FOLLOW_UP: "需要跟進"
};
// 結束狀態
const terminalStatuses: JobStatus[] = ["OFFERED", "REJECTED", "WITHDRAWN"];

type FormErrors = Partial<Record<"company" | "position" | "url" | "notes" | "appliedAt" | "nextActionAt", string>>;

export default function Home() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    today.setHours(0, 0, 0, 0);
    // jobs data
    const [applications, setApplications] = useState<JobApplication[]>([]);
    // inputArea
    const [company, setCompany] = useState<JobApplication["company"]>("");
    const [position, setPosition] = useState<JobApplication["position"]>("");
    const [jobUrl, setJobUrl] = useState<JobApplication["url"]>("");
    const [saveStatus, setSaveStatus] = useState<JobApplication["status"]>("SAVED");
    const [notes, setNotes] = useState<string>("");
    const [appliedAt, setAppliedAt] = useState<string>("");
    const [nextActionAt, setNextActionAt] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState("");
    const normalizedQuery = searchQuery.trim().toLowerCase();
    // filter btn
    const [selectedStatus, setSelectedStatus] = useState<JobStatus | "ALL" | "FOLLOW_UP">("ALL");
    // check next action before today
    const isFollowUpDue = (application: JobApplication) => {
        if (!application.nextActionAt) return false;
        const nextActionDate = new Date(application.nextActionAt);
        const nextActionDateOnly = new Date(nextActionDate.getFullYear(), nextActionDate.getMonth(), nextActionDate.getDate());
        return (!terminalStatuses.includes(application.status) && nextActionDateOnly <= today);
    };

    const statistics = [
        { label: "總職缺", value: applications.length, className: "border-zinc-600 bg-zinc-800" },
        { label: "已投遞", value: applications.filter((application) => application.status === "APPLIED").length, className: "border-purple-700 bg-purple-950" },
        { label: "面試中", value: applications.filter((application) => application.status === "INTERVIEWING").length, className: "border-blue-600 bg-blue-950" },
        { label: "需要跟進", value: applications.filter(isFollowUpDue).length, className: "border-pink-700 bg-pink-950" },
        { label: "已錄取", value: applications.filter((application) => application.status === "OFFERED").length, className: "border-green-600 bg-green-950" }
    ];

    const filteredApplications =
        selectedStatus === "ALL" ? applications
            : selectedStatus === "FOLLOW_UP" ? applications.filter(isFollowUpDue)
                : applications.filter((application) => application.status === selectedStatus);

    const searchedApplications =
        normalizedQuery === "" ? filteredApplications
            : filteredApplications.filter((application) =>
                application.company.toLowerCase().includes(normalizedQuery) ||
                application.position.toLowerCase().includes(normalizedQuery));


    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);
        setFormErrors({});

        if (company.trim() === "") {
            setFormErrors({ company: "公司名稱不可空白" });
            return;
        }
        if (position.trim() === "") {
            setFormErrors({ position: "職位不可空白" });
            return;
        }

        const applicationInput = {
            company: company.trim(),
            position: position.trim(),
            status: saveStatus,
            url: jobUrl?.trim() || null,
            notes: notes?.trim() || null,
            appliedAt: appliedAt?.trim() || null,
        };
        const response = await fetch("/api/applications", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(applicationInput)
        });
        if (!response.ok) {
            const errorData: { error?: string; issues?: { message: string; path?: string[]; }[]; } = await response.json();
            if (errorData?.issues?.[0]?.path?.length) {
                const fieldName = errorData.issues[0].path[0] as keyof FormErrors;
                setFormErrors(() => ({ [fieldName]: errorData.issues?.[0]?.message }));
                return;
            }
            setErrorMessage(
                errorData?.issues?.[0]?.message
                ?? errorData.error
                ?? "新增職缺失敗"
            );
            return;
        }

        const createdApplication: JobApplication = await response.json();
        setApplications((app) => [...app, createdApplication]);
        setCompany("");
        setPosition("");
        setJobUrl("");
        setNotes("");
        setAppliedAt("");
        setNextActionAt("");
        setSelectedStatus("ALL");
        setSaveStatus("SAVED");
    };

    const handleStatusChange = async (
        id: JobApplication["id"],
        newStatus: JobStatus
    ) => {
        const response = await fetch(`/api/applications/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus })
        });

        if (!response.ok) {
            const errorData: { error?: string; issues?: { message: string; }[]; } = await response.json();
            setErrorMessage(
                errorData?.issues?.[0]?.message
                ?? errorData.error
                ?? "調整職缺狀態失敗"
            );
            return;
        }

        const updatedApplication: JobApplication = await response.json();
        // 新值需要根據舊值計算
        setApplications((currentApplications) =>
            currentApplications.map((application) =>
                application.id === updatedApplication.id
                    ? updatedApplication
                    : application
            )
        );
    };

    const handleDeleteJob = async (id: JobApplication["id"]) => {
        const response = await fetch(`/api/applications/${id}`, { method: "DELETE" });
        if (!response.ok) {
            const errorData: { error?: string; issues?: { message: string; }[]; } = await response.json();
            setErrorMessage(
                errorData?.issues?.[0]?.message
                ?? errorData.error
                ?? "刪除職缺失敗!"
            );
            return;
        }

        setApplications((currentApplications) =>
            currentApplications.filter((application) => application.id !== id)
        );
    };

    useEffect(() => {
        async function loadApplications() {
            try {
                const response = await fetch("/api/applications");
                const data = await response.json();
                setApplications(data);
            } catch (err) {
                setErrorMessage("資料讀取失敗!");
                console.warn("Load Applications Error: ", err);
            }
        }
        loadApplications();
    }, []);

    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans bg-white dark:bg-black">
            <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 dark:bg-black sm:items-start">
                <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
                    <h1>我的求職追蹤</h1>
                    <form className="flex flex-wrap gap-4" onSubmit={handleSubmit} noValidate>
                        <FormField
                            label="公司："
                            inputId="company"
                            inputValue={company}
                            errorMessage={formErrors.company}
                            onChange={(e) => {
                                setCompany(e.target.value);
                                setFormErrors((formErrors) => ({ ...formErrors, company: undefined }));
                            }}
                        // required
                        />
                        <FormField
                            label="職位："
                            inputId="position"
                            inputValue={position}
                            errorMessage={formErrors.position}
                            onChange={(e) => {
                                setPosition(e.target.value);
                                setFormErrors((formErrors) => ({ ...formErrors, position: undefined }));
                            }}
                        // required
                        />
                        <FormField
                            label="連結："
                            inputId="url"
                            inputValue={jobUrl ?? ""}
                            errorMessage={formErrors.url}
                            onChange={(e) => {
                                setJobUrl(e.target.value);
                                setFormErrors((formErrors) => ({ ...formErrors, url: undefined }));
                            }}
                            type="url"
                        />
                        <FormField
                            label="應徵日期"
                            inputId="appliedAt"
                            inputValue={appliedAt ?? ""}
                            errorMessage={formErrors.appliedAt}
                            onChange={(e) => {
                                setAppliedAt(e.target.value);
                                setFormErrors((formErrors) => ({ ...formErrors, appliedAt: undefined }));
                            }}
                            type="date"
                        />
                        <FormField
                            label="跟進日期"
                            inputId="nextActionAt"
                            inputValue={nextActionAt ?? ""}
                            errorMessage={formErrors.nextActionAt}
                            onChange={(e) => {
                                setNextActionAt(e.target.value);
                                setFormErrors((formErrors) => ({ ...formErrors, nextActionAt: undefined }));
                            }}
                            type="date"
                        />
                        <div>
                            <label htmlFor="notes">備註：</label>
                            <textarea
                                id="notes"
                                className="flex flex-col gap-2"
                                placeholder="為職缺加上備註"
                                onChange={(e) => {
                                    setNotes(e.target.value);
                                    setFormErrors((formErrors) => ({ ...formErrors, notes: undefined }));
                                }}
                                value={notes}
                            ></textarea>
                            {formErrors.notes && (<p className="text-sm text-red-600" role="alert">{formErrors.notes}</p>)}
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <label htmlFor="jobStatus">狀態：</label>
                            <select
                                id="jobStatus"
                                name="status"
                                value={saveStatus}
                                onChange={(e) => setSaveStatus(e.target.value as JobApplication["status"])}>
                                {
                                    statusOptions.map((status) => (
                                        <option key={status} value={status}>{statusLabels[status]}</option>
                                    ))
                                }
                            </select>
                        </div>
                        <button
                            className="rounded-md px-3 py-2 w-30 h-10 text-sm font-medium bg-blue-300 text-white"
                            type="submit">新增職缺
                        </button>
                        {errorMessage && (
                            <p className="text-sm text-red-600">{errorMessage}</p>
                        )}
                    </form>
                    <div className="flex flex-wrap gap-2">
                        <label htmlFor="searchQuery">搜尋：</label>
                        <input
                            className="w-50 rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
                            id="searchQuery"
                            placeholder="搜尋公司或職位"
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {
                            filterButtonOptions.map((status) => (
                                <FilterButton
                                    key={status}
                                    label={statusLabels[status]}
                                    value={status}
                                    selectedStatus={selectedStatus}
                                    onSelect={setSelectedStatus}
                                />
                            ))
                        }
                    </div>
                    <section aria-label="職缺統計" className="grid w-full grid-cols-2 gap-4 md:grid-cols-5">
                        {statistics.map((statistic) =>
                            <article
                                key={statistic.label}
                                className={`rounded-lg border p-4 ${statistic.className}`}>
                                <h2 className="text-sm text-zinc-300 text-center">{statistic.label}</h2>
                                <p className="mt-2 text-3xl font-bold text-center">{statistic.value}</p>
                            </article>
                        )}
                    </section>
                    {searchedApplications.length === 0
                        ? (<p>目前沒有符合條件的職缺</p>)
                        : <p>共有 {searchedApplications.length} 筆職缺資料</p>
                    }
                    <section className="flex w-full flex-col gap-4">
                        {searchedApplications.map((app) => (
                            <ApplicationCard
                                key={app.id}
                                application={app}
                                onStatusChange={handleStatusChange}
                                onDeleteJob={handleDeleteJob}
                            />
                        ))}
                    </section>
                </div>
            </main>
        </div>
    );
}
