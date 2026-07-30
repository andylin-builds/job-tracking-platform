"use client";
import ApplicationEventTimeline from "@/components/ApplicationEventTimeline";
import ApplicationInfoCard from "@/components/ApplicationInfoCard";
import EditApplicationForm from "@/components/EditApplicationForm";
import StatusBadge from "@/components/StatusBadge";
import { applicationMessages } from "@/constants/application";
import {
    ApplicationEvent,
    ApplicationEventType,
    FormErrors,
    JobApplication,
} from "@/types/JobApplication";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function ApplicationDetailPage() {
    const params = useParams<{ id: string; }>();
    const id = params.id;

    const [isLoading, setIsLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [isSubmittingEvent, setIsSubmittingEvent] = useState(false);
    const [isSubmittingEdit, setIsSubmittingEdit] = useState(false);

    const [loadError, setLoadError] = useState("");
    const [formErrors, setFormErrors] = useState<FormErrors>({});
    const [eventError, setEventError] = useState("");
    const [deleteEventId, setDeleteEventId] = useState<number | undefined>(
        undefined,
    );

    const [events, setEvents] = useState<ApplicationEvent[]>([]);
    const [eventStatus, setEventStatus] =
        useState<ApplicationEventType>("APPLIED");
    const [note, setNote] = useState("");

    const [application, setApplication] = useState<JobApplication | null>(null);
    const [company, setCompany] = useState<JobApplication["company"]>("");
    const [position, setPosition] = useState<JobApplication["position"]>("");
    const [url, setUrl] = useState("");
    const [appliedAt, setAppliedAt] = useState("");
    const [nextActionAt, setNextActionAt] = useState("");
    const [notes, setNotes] = useState("");

    const handleEditSubmit = async () => {
        setFormErrors({});

        if (company.trim() === "") {
            setFormErrors({ company: applicationMessages.companyRequired });
            return;
        }
        if (position.trim() === "") {
            setFormErrors({ position: applicationMessages.positionRequired });
            return;
        }

        setIsSubmittingEdit(true);

        const newApplicationData = {
            company: company.trim(),
            position: position.trim(),
            url: url.trim() || null,
            notes: notes.trim() || null,
            appliedAt: appliedAt || null,
            nextActionAt: nextActionAt || null,
        };

        try {
            const response = await fetch(`/api/applications/${id}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newApplicationData),
            });

            if (!response.ok) {
                const errorData: {
                    error?: string;
                    issues?: { message: string; path?: string[]; }[];
                } = await response.json();

                if (errorData.issues?.[0]?.path?.length) {
                    const fieldName = errorData.issues[0].path[0] as keyof FormErrors;
                    setFormErrors(() => ({
                        [fieldName]: errorData.issues?.[0]?.message,
                    }));
                    return;
                }

                setFormErrors({
                    general:
                        errorData.issues?.[0]?.message ??
                        errorData.error ??
                        "更新職缺失敗，請稍後再試",
                });
                return;
            }

            const updatedApplication = await response.json();
            setApplication(updatedApplication);
            setIsEditing(false);
        } catch {
            setFormErrors({ general: "更新職缺失敗，請稍後再試" });
        } finally {
            setIsSubmittingEdit(false);
        }
    };

    const handleApplicationEvent = async (
        event: React.FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();
        setEventError("");
        setIsSubmittingEvent(true);
        const applicationEvent = { type: eventStatus, note: note.trim() || null };

        try {
            const response = await fetch(`/api/applications/${id}/events`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(applicationEvent),
            });

            if (!response.ok) {
                const errorData: {
                    error?: string;
                    issues?: { message: string; path?: string[]; }[];
                } = await response.json();

                throw new Error(
                    errorData.issues?.[0]?.message ??
                    errorData.error ??
                    "新增事件失敗，請稍後再試",
                );
            }

            const createdApplicationEvent: ApplicationEvent = await response.json();

            setEvents((currentEvent) => [createdApplicationEvent, ...currentEvent]);

            setNote("");
            setEventStatus("APPLIED");
        } catch (error) {
            setEventError(
                error instanceof Error ? error.message : "新增事件失敗，請稍後再試",
            );
        } finally {
            setIsSubmittingEvent(false);
        }
    };

    const handleDeleteEvent = async (eventId: number) => {
        if (!window.confirm("確定要刪除這筆事件嗎？")) {
            return;
        }
        setDeleteEventId(eventId);
        setEventError("");

        try {
            const response = await fetch(
                `/api/applications/${id}/events/${eventId}`,
                { method: "DELETE" },
            );

            if (!response.ok) {
                const errorData: {
                    error?: string;
                    issues?: { message: string; }[];
                } = await response.json();
                setEventError(
                    errorData.issues?.[0]?.message ?? errorData.error ?? "刪除事件失敗",
                );
                return;
            }

            setEvents((currentEvent) =>
                currentEvent.filter((event) => event.id !== eventId),
            );
        } catch {
            setEventError("刪除事件失敗，請稍後再試");
        } finally {
            setDeleteEventId(undefined);
        }
    };

    useEffect(() => {
        if (!id) return;

        async function loadDetail() {
            setIsLoading(true);
            setLoadError("");

            try {
                const [applicationResponse, eventResponse] = await Promise.all([
                    fetch(`/api/applications/${id}`),
                    fetch(`/api/applications/${id}/events`),
                ]);

                if (!applicationResponse.ok) {
                    throw new Error(
                        applicationResponse.status === 404 ? "查無此職缺" : "載入職缺失敗",
                    );
                }

                if (!eventResponse.ok) {
                    throw new Error("載入事件失敗");
                }

                const applicationData: JobApplication =
                    await applicationResponse.json();
                setApplication(applicationData);

                const eventsData: ApplicationEvent[] = await eventResponse.json();
                setEvents(eventsData);
            } catch (error) {
                setLoadError(
                    error instanceof Error ? error.message : "載入資料發生錯誤",
                );
            } finally {
                setIsLoading(false);
            }
        }

        loadDetail();
    }, [id]);

    if (isLoading) {
        return <p>載入職缺資料中...</p>;
    }

    if (loadError) {
        return <p className="px-4 py-4 text-lg">{loadError}</p>;
    }

    if (!application) {
        return <p>找不到職缺資料</p>;
    }

    return (
        <div>
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10">
                <div className="flex items-center justify-between gap-4">
                    <Link
                        href={"/"}
                        className="rounded-lg border border-zinc-700 p-2 bg-cyan-200 w-fit text-sm text-stone-900 hover:text-zinc-600"
                    >
                        返回職缺列表
                    </Link>
                    {!isEditing ? (
                        <button
                            className="rounded-md bg-emerald-600 font-medium px-4 py-2 ml-auto"
                            type="button"
                            onClick={() => {
                                setCompany(application.company);
                                setPosition(application.position);
                                setUrl(application.url ?? "");
                                setNotes(application.notes ?? "");
                                setAppliedAt(application.appliedAt?.slice(0, 10) ?? "");
                                setNextActionAt(application.nextActionAt?.slice(0, 10) ?? "");
                                setIsEditing(true);
                                // setEditError("");
                                setFormErrors({});
                            }}
                        >
                            {"編輯"}
                        </button>
                    ) : null}
                </div>
                <header className="flex flex-col gap-3">
                    {formErrors.general && (
                        <p className="mt-3 text-sm text-red-400" role="alert">
                            {formErrors.general}
                        </p>
                    )}
                    {isEditing ? (
                        <EditApplicationForm
                            company={company}
                            setCompany={setCompany}
                            position={position}
                            setPosition={setPosition}
                            url={url}
                            setUrl={setUrl}
                            appliedAt={appliedAt}
                            setAppliedAt={setAppliedAt}
                            nextActionAt={nextActionAt}
                            setNextActionAt={setNextActionAt}
                            notes={notes}
                            setNotes={setNotes}
                            isSubmitting={isSubmittingEdit}
                            onSubmit={handleEditSubmit}
                            onCancel={() => {
                                setIsEditing(false);
                                setFormErrors({});
                            }}
                            formErrors={formErrors}
                            onFormError={(fieldError) => {
                                setFormErrors((currentErrors) => ({
                                    ...currentErrors,
                                    ...fieldError,
                                }));
                            }}
                        />
                    ) : (
                        <div>
                            {/** 原本職缺欄位 */}
                            <div className="flex flex-wrap items-center gap-6">
                                <h1 className="text-3xl font-bold">
                                    公司名稱：{application.company}
                                </h1>
                                <StatusBadge status={application.status} />
                            </div>
                            <h2 className="text-lg text-zinc-300">
                                職位：{application.position}
                            </h2>
                        </div>
                    )}
                </header>
                <div>
                    <div className="flex flex-col gap-2">
                        <ApplicationInfoCard application={application} />
                    </div>
                </div>
                <div>
                    <article className="rounded-lg border border-zinc-700 bg-zinc-900 p-6">
                        <h2 className="text-lg font-semibold">職缺備註</h2>
                        <p className="mt-3 whitespace-pre-wrap text-zinc-300">
                            {application.notes?.trim() || "無備註"}
                        </p>
                    </article>
                </div>
                <div>
                    <ApplicationEventTimeline
                        eventStatus={eventStatus}
                        setEventStatus={setEventStatus}
                        onSubmit={handleApplicationEvent}
                        isSubmittingEvent={isSubmittingEvent}
                        note={note}
                        setNote={setNote}
                        eventError={eventError}
                        events={events}
                        onDelete={handleDeleteEvent}
                        deleteEventId={deleteEventId}
                    />
                </div>
            </main>
        </div>
    );
}
