"use client";
import ApplicationEventTimeline from "@/components/ApplicationEventTimeline";
import ApplicationInfoCard from "@/components/ApplicationInfoCard";
import EditApplicationForm from "@/components/EditApplicationForm";
import StatusBadge from "@/components/StatusBadge";
import { ApplicationEvent, ApplicationEventType, JobApplication } from "@/types/JobApplication";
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

    const [errorMessage, setErrorMessage] = useState("");
    const [editError, setEditError] = useState("");
    const [eventError, setEventError] = useState("");

    const [events, setEvents] = useState<ApplicationEvent[]>([]);
    const [eventStatus, setEventStatus] = useState<ApplicationEventType>('APPLIED');

    const [application, setApplication] = useState<JobApplication | null>(null);
    const [company, setCompany] = useState("");
    const [position, setPosition] = useState("");
    const [note, setNote] = useState("");

    const handleEditSubmit = async () => {
        if (company.trim() === "") {
            setEditError("公司名稱不可空白");
            return;
        }
        if (position.trim() === "") {
            setEditError("職位不可空白");
            return;
        }

        setIsSubmittingEdit(true);
        const newApplicationData = { company, position };

        try {
            const response = await fetch(`/api/applications/${id}`, {
                method: 'PATCH',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newApplicationData)
            });

            if (!response.ok) {
                setEditError("更新職缺失敗，請稍後再試");
                return;
            }

            const updatedApplication = await response.json();
            setApplication(updatedApplication);
            setIsEditing(false);
        } catch {
            setEditError("更新職缺失敗，請稍後再試");
        } finally {
            setIsSubmittingEdit(false);
        }
    };

    const handleApplicationEvent = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setEventError("");
        setIsSubmittingEvent(true);
        const applicationEvent = { type: eventStatus, note: note.trim() || null };

        try {
            const response = await fetch(`/api/applications/${id}/events`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(applicationEvent)
            });

            if (!response.ok) {
                throw new Error("新增事件失敗");
            }

            const createdApplicationEvent: ApplicationEvent = await response.json();

            setEvents((currentEvent) => [
                createdApplicationEvent,
                ...currentEvent
            ]);

            setNote("");
            setEventStatus("APPLIED");
        } catch {
            setEventError("新增事件失敗，請稍後再試");
        } finally {
            setIsSubmittingEvent(false);
        }
    };

    useEffect(() => {
        if (!id) return;

        async function loadDetail() {
            setIsLoading(true);
            setErrorMessage("");

            try {
                const [applicationResponse, eventResponse] = await Promise.all([
                    fetch(`/api/applications/${id}`),
                    fetch(`/api/applications/${id}/events`),
                ]);

                if (!applicationResponse.ok) {
                    throw new Error(applicationResponse.status === 404 ? "查無此職缺" : "載入職缺失敗");
                }

                if (!eventResponse.ok) {
                    throw new Error("載入事件失敗");
                }

                const applicationData: JobApplication = await applicationResponse.json();
                setApplication(applicationData);

                const eventsData: ApplicationEvent[] = await eventResponse.json();
                setEvents(eventsData);
            } catch (error) {
                setErrorMessage(error instanceof Error ? error.message : "載入資料發生錯誤");
            } finally {
                setIsLoading(false);
            }
        }

        loadDetail();
    }, [id]);

    if (isLoading) {
        return <p>載入職缺資料中...</p>;
    }

    if (errorMessage) {
        return <p>{errorMessage}</p>;
    }

    if (!application) {
        return <p>找不到職缺資料</p>;
    }

    return (
        <div>
            <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10">
                <div className="flex items-center justify-between gap-4">
                    <Link href={"/"} className="rounded-lg border border-zinc-700 p-2 bg-cyan-200 w-fit text-sm text-stone-900 hover:text-zinc-600">返回職缺列表</Link>
                    {!isEditing ? (
                        <button
                            className="rounded-md bg-emerald-600 font-medium px-4 py-2 ml-auto"
                            type="button"
                            onClick={() => {
                                setCompany(application.company);
                                setPosition(application.position);
                                setIsEditing(true);
                                setEditError("");
                            }}
                        >{"編輯"}</button>
                    ) : null}
                </div>
                <header className="flex flex-col gap-3">
                    {editError && (<p className="mt-3 text-sm text-red-400" role="alert">{editError}</p>)}
                    {isEditing ? (
                        <EditApplicationForm
                            company={company}
                            position={position}
                            onSubmit={handleEditSubmit}
                            setCompany={setCompany}
                            setPosition={setPosition}
                            onCancel={() => setIsEditing(false)}
                            onClearError={() => setEditError("")}
                            isSubmitting={isSubmittingEdit}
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
                            <h2 className="text-lg text-zinc-300">職位：{application.position}</h2>
                        </div>
                    )}
                </header>
                <div>
                    <div className="flex flex-col gap-2">
                        <ApplicationInfoCard
                            application={application}
                        />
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
                    />
                </div>
            </main>
        </div>
    );
}
