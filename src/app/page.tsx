"use client";
import ApplicationCard from "@/components/ApplicationCard";
import FormField from "@/components/FormField";
import FilterBar from "@/components/FilterBar";
import StatisticsCards from "@/components/StatisticsCards";
import {
    FormErrors,
    JobApplication,
    JobStatus,
    statusLabels,
    statusOptions,
    terminalStatuses,
} from "@/types/JobApplication";
import { useState, useEffect } from "react";
import {
    applicationFields,
    applicationLabels,
    applicationMessages,
} from "@/constants/application";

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
    const [saveStatus, setSaveStatus] =
        useState<JobApplication["status"]>("SAVED");
    const [notes, setNotes] = useState<string>("");
    const [appliedAt, setAppliedAt] = useState<string>("");
    const [nextActionAt, setNextActionAt] = useState<string>("");
    const [searchQuery, setSearchQuery] = useState("");
    const normalizedQuery = searchQuery.trim().toLowerCase();
    // filter btn
    const [selectedStatus, setSelectedStatus] = useState<
        JobStatus | "ALL" | "FOLLOW_UP"
    >("ALL");
    // check next action before today
    const isFollowUpDue = (application: JobApplication) => {
        if (!application.nextActionAt) return false;
        const nextActionDate = new Date(application.nextActionAt);
        const nextActionDateOnly = new Date(
            nextActionDate.getFullYear(),
            nextActionDate.getMonth(),
            nextActionDate.getDate(),
        );
        return (
            !terminalStatuses.includes(application.status) &&
            nextActionDateOnly <= today
        );
    };

    const statistics = [
        {
            label: "總職缺",
            value: applications.length,
            className: "border-zinc-600 bg-zinc-800",
        },
        {
            label: "已投遞",
            value: applications.filter(
                (application) => application.status === "APPLIED",
            ).length,
            className: "border-purple-700 bg-purple-950",
        },
        {
            label: "面試中",
            value: applications.filter(
                (application) => application.status === "INTERVIEWING",
            ).length,
            className: "border-blue-600 bg-blue-950",
        },
        {
            label: "需要跟進",
            value: applications.filter(isFollowUpDue).length,
            className: "border-pink-700 bg-pink-950",
        },
        {
            label: "已錄取",
            value: applications.filter(
                (application) => application.status === "OFFERED",
            ).length,
            className: "border-green-600 bg-green-950",
        },
    ];

    const filteredApplications =
        selectedStatus === "ALL"
            ? applications
            : selectedStatus === "FOLLOW_UP"
                ? applications.filter(isFollowUpDue)
                : applications.filter(
                    (application) => application.status === selectedStatus,
                );

    const searchedApplications =
        normalizedQuery === ""
            ? filteredApplications
            : filteredApplications.filter(
                (application) =>
                    application.company.toLowerCase().includes(normalizedQuery) ||
                    application.position.toLowerCase().includes(normalizedQuery),
            );

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [formErrors, setFormErrors] = useState<FormErrors>({});

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setErrorMessage(null);
        setFormErrors({});

        if (company.trim() === "") {
            setFormErrors({ company: applicationMessages.companyRequired });
            return;
        }
        if (position.trim() === "") {
            setFormErrors({ position: applicationMessages.positionRequired });
            return;
        }

        const applicationInput = {
            company: company.trim(),
            position: position.trim(),
            status: saveStatus,
            url: jobUrl?.trim() || null,
            notes: notes?.trim() || null,
            appliedAt: appliedAt?.trim() || null,
            nextActionAt: nextActionAt?.trim() || null,
        };
        const response = await fetch("/api/applications", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(applicationInput),
        });
        if (!response.ok) {
            const errorData: {
                error?: string;
                issues?: { message: string; path?: string[]; }[];
            } = await response.json();
            if (errorData.issues?.[0]?.path?.length) {
                const fieldName = errorData.issues[0].path[0] as keyof FormErrors;
                setFormErrors(() => ({ [fieldName]: errorData.issues?.[0]?.message }));
                return;
            }
            setErrorMessage(
                errorData.issues?.[0]?.message ?? errorData.error ?? "新增職缺失敗",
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
        newStatus: JobStatus,
    ) => {
        const response = await fetch(`/api/applications/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus }),
        });

        if (!response.ok) {
            const errorData: { error?: string; issues?: { message: string; }[]; } =
                await response.json();
            setErrorMessage(
                errorData.issues?.[0]?.message ?? errorData.error ?? "調整職缺狀態失敗",
            );
            return;
        }

        const updatedApplication: JobApplication = await response.json();
        // 新值需要根據舊值計算
        setApplications((currentApplications) =>
            currentApplications.map((application) =>
                application.id === updatedApplication.id
                    ? updatedApplication
                    : application,
            ),
        );
    };

    const handleDeleteJob = async (id: JobApplication["id"]) => {
        const response = await fetch(`/api/applications/${id}`, {
            method: "DELETE",
        });
        if (!response.ok) {
            const errorData: { error?: string; issues?: { message: string; }[]; } =
                await response.json();
            setErrorMessage(
                errorData?.issues?.[0]?.message ?? errorData.error ?? "刪除職缺失敗!",
            );
            return;
        }

        setApplications((currentApplications) =>
            currentApplications.filter((application) => application.id !== id),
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
                    <form
                        className="flex flex-wrap gap-4"
                        onSubmit={handleSubmit}
                        noValidate
                    >
                        <FormField
                            label={applicationLabels.company}
                            id={applicationFields.company}
                            value={company}
                            errorMessage={formErrors.company}
                            onChange={(e) => {
                                setCompany(e.target.value);
                                setFormErrors((formErrors) => ({
                                    ...formErrors,
                                    company: undefined,
                                }));
                            }}
                        // required
                        />
                        <FormField
                            label={applicationLabels.position}
                            id={applicationFields.position}
                            value={position}
                            errorMessage={formErrors.position}
                            onChange={(e) => {
                                setPosition(e.target.value);
                                setFormErrors((formErrors) => ({
                                    ...formErrors,
                                    position: undefined,
                                }));
                            }}
                        // required
                        />
                        <FormField
                            label={applicationLabels.url}
                            id={applicationFields.url}
                            value={jobUrl ?? ""}
                            errorMessage={formErrors.url}
                            onChange={(e) => {
                                setJobUrl(e.target.value);
                                setFormErrors((formErrors) => ({
                                    ...formErrors,
                                    url: undefined,
                                }));
                            }}
                            type="url"
                        />
                        <FormField
                            label={applicationLabels.appliedAt}
                            id={applicationFields.appliedAt}
                            value={appliedAt ?? ""}
                            errorMessage={formErrors.appliedAt}
                            onChange={(e) => {
                                setAppliedAt(e.target.value);
                                setFormErrors((formErrors) => ({
                                    ...formErrors,
                                    appliedAt: undefined,
                                }));
                            }}
                            type="date"
                        />
                        <FormField
                            label={applicationLabels.nextActionAt}
                            id={applicationFields.nextActionAt}
                            value={nextActionAt ?? ""}
                            errorMessage={formErrors.nextActionAt}
                            onChange={(e) => {
                                setNextActionAt(e.target.value);
                                setFormErrors((formErrors) => ({
                                    ...formErrors,
                                    nextActionAt: undefined,
                                }));
                            }}
                            type="date"
                        />
                        <div>
                            <label htmlFor={applicationFields.notes} className="text-sm text-zinc-400">
                                {applicationLabels.notes}
                            </label>
                            <textarea
                                id={applicationFields.notes}
                                className="flex flex-col gap-2 border border-zinc-600 bg-zinc-800 rounded-md min-h-10"
                                placeholder=" ..."
                                onChange={(e) => {
                                    setNotes(e.target.value);
                                    setFormErrors((formErrors) => ({
                                        ...formErrors,
                                        notes: undefined,
                                    }));
                                }}
                                value={notes}
                            ></textarea>
                            {formErrors.notes && (
                                <p className="text-sm text-red-600" role="alert">
                                    {formErrors.notes}
                                </p>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <label htmlFor={applicationFields.status} className="text-sm text-zinc-300">
                                {applicationLabels.status}
                            </label>
                            <select
                                id={applicationFields.status}
                                name={applicationFields.status}
                                value={saveStatus}
                                onChange={(e) =>
                                    setSaveStatus(e.target.value as JobApplication["status"])
                                }
                            >
                                {statusOptions.map((status) => (
                                    <option key={status} value={status}>
                                        {statusLabels[status]}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div className="ml-auto">
                            <button
                                className="rounded-md px-3 py-2 w-30 h-10 text-sm font-medium bg-blue-300 text-white"
                                type="submit"
                            >
                                新增職缺
                            </button>
                        </div>
                        {errorMessage && (
                            <p className="text-sm text-red-600">{errorMessage}</p>
                        )}
                    </form>
                    <div className="flex flex-cols gap-2">
                        <label
                            htmlFor="searchQuery"
                            className="min-w-8 text-sm text-zinc-300"
                        >
                            搜尋
                        </label>
                        <input
                            className="w-full rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
                            id="searchQuery"
                            placeholder="搜尋公司或職位"
                            type="search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <FilterBar
                            selectedStatus={selectedStatus}
                            onSelect={setSelectedStatus}
                        />
                    </div>
                    <StatisticsCards statistics={statistics} />

                    {searchedApplications.length === 0 ? (
                        <p>目前沒有符合條件的職缺</p>
                    ) : (
                        <p>共有 {searchedApplications.length} 筆職缺資料</p>
                    )}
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
