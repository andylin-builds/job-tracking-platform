"use client";
import { DateTimeFormat } from "@/lib/formatDate";
import { ApplicationEvent, ApplicationEventType, JobApplication, statusColor } from "@/types/JobApplication";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

const eventLabels: Record<ApplicationEventType, string> = {
    APPLIED: "已投遞",
    FOLLOW_UP: "跟進",
    INTERVIEW: "面試",
    NOTE: "備註",
};

const eventOptions: ApplicationEventType[] = ["APPLIED", "FOLLOW_UP", "INTERVIEW", "NOTE"];

export default function ApplicationDetailPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [application, setApplication] = useState<JobApplication | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const params = useParams<{ id: string; }>();
    const id = params.id;
    const [events, setEvents] = useState<ApplicationEvent[]>([]);
    const [eventStatus, setEventStatus] = useState<ApplicationEventType>('APPLIED');
    const [note, setNote] = useState<string>("");

    const [isEditing, setIsEditing] = useState(false);
    const [editError, setEditError] = useState("");
    const [company, setCompany] = useState("");
    const [position, setPosition] = useState("");

    const handleEditSubmit = async () => {
        if (company.trim() === "") {
            setEditError("公司名稱不可空白");
            return;
        }
        if (position.trim() === "") {
            setEditError("職位不可空白");
            return;
        }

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
        }
    };

    const [eventError, setEventError] = useState<string>("");
    const [isSubmittingEvent, setIsSubmittingEvent] = useState(false);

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
                        <form
                            className="grid grid-cols-1 gap-4 md:grid-cols-2"
                            onSubmit={(event) => {
                                event.preventDefault();
                                handleEditSubmit();
                            }}
                        >
                            <div className="flex flex-col gap-2">
                                <label className="text-sm text-zinc-400" htmlFor="company">公司名稱</label>
                                <input
                                    className="w-50 rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
                                    id="company"
                                    name="company"
                                    value={company}
                                    onChange={(e) => setCompany(e.target.value)}
                                />
                            </div>

                            <div className="flex flex-col gap-2">
                                <label className="text-sm text-zinc-400" htmlFor="position">職位</label>
                                <input
                                    className="w-50 rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
                                    id="position"
                                    name="position"
                                    value={position}
                                    onChange={(e) => setPosition(e.target.value)}
                                />
                            </div>

                            <div className="flex justify-end gap-3 md:col-span-2">
                                <button
                                    className="rounded-md bg-red-700 px-4 py-2 font-medium"
                                    type="button"
                                    onClick={() => setIsEditing(false)}
                                >取消</button>
                                <button
                                    className="rounded-md bg-emerald-600 px-4 py-2 font-medium"
                                    type="submit"
                                >確認</button>
                            </div>
                        </form>
                    ) : (
                        <div>
                            {/** 原本職缺欄位 */}
                            <div className="flex flex-wrap items-center gap-6">
                                <h1 className="text-3xl font-bold">
                                    公司名稱：{application.company}
                                </h1>
                                <span className={`${statusColor[application.status]} px-4 py-2`}>狀態：{application.status}</span>
                            </div>
                            <h2 className="text-lg text-zinc-300">職位：{application.position}</h2>
                        </div>
                    )}
                </header>
                <div>
                    <div className="flex flex-col gap-2">
                        <article className="rounded-lg border border-zinc-700 bg-zinc-900 p-6">
                            <h2 className="text-xl font-semibold text-zinc-100">
                                職缺資訊
                            </h2>
                            <dl>
                                <div className="flex items-center justify-between border-b border-zinc-700 py-3">
                                    <dt className="text-sm text-zinc-400">應徵日期：</dt>
                                    <dd className="text-right text-zinc-100">{application.appliedAt ? DateTimeFormat(application.appliedAt) : "尚未應徵"}</dd>
                                </div>

                                <div className="flex items-center justify-between border-b border-zinc-700 py-3">
                                    <dt className="text-sm text-zinc-400">跟進日期：</dt>
                                    <dd className="text-right text-zinc-100">{application.nextActionAt ? DateTimeFormat(application.nextActionAt) : "尚未設定"}</dd>
                                </div>

                                <div className="flex items-center justify-between py-3">
                                    <dt className="text-sm text-zinc-400">職缺連結：</dt>
                                    <dd className="max-w-[65%] text-right text-zinc-100">
                                        {application.url
                                            ? <a
                                                className="inline-flex min-w-24 items-center justify-center rounded-md bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                href={application.url}>查看職缺</a>
                                            : <span className="rounded-md min-w-24 px-4 py-2 text-sm bg-zinc-800 text-white text-center">尚無連結</span>}
                                    </dd>
                                </div>
                            </dl>
                        </article>
                    </div>
                </div>
                <div>
                    <article className="rounded-lg border border-zinc-700 bg-zinc-900 p-6">
                        <h2 className="text-lg font-semibold">備註</h2>
                        <p className="mt-3 whitespace-pre-wrap text-zinc-300">
                            {application.notes ?? "無備註"}
                        </p>
                    </article>
                </div>
                <div>
                    <section className="rounded-lg border border-zinc-700 bg-zinc-900 p-6">
                        <h2 className="text-lg font-semibold text-zinc-100">事件時間軸</h2>
                        <form className="grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={handleApplicationEvent} noValidate>
                            <div className="flex flex-col gap-2">
                                <label htmlFor="eventsOption">新增事件：</label>
                                <select
                                    id="eventsOption"
                                    name="eventsOption"
                                    value={eventStatus}
                                    onChange={(e) => (setEventStatus(e.target.value as ApplicationEventType))}
                                >{eventOptions.map((status) => (
                                    <option key={status} value={status}>{eventLabels[status]}</option>
                                ))}</select>
                            </div>
                            <div className="flex flex-col gap-2">
                                <label htmlFor="eventNote">備註：</label>
                                <textarea
                                    className="min-h-24 w-full rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
                                    id="eventNote"
                                    placeholder="備註..."
                                    value={note}
                                    onChange={(e) => setNote(e.target.value)}
                                ></textarea>
                            </div>
                            <button
                                className="rounded-md bg-sky-500 px-3 py-2 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50"
                                type="submit"
                                disabled={isSubmittingEvent}
                            >{isSubmittingEvent ? "新增中..." : "新增事件"}
                            </button>
                        </form>
                        {eventError && (<p className="mt-3 text-sm text-red-400" role="alert">{eventError}</p>)}
                        {events.length === 0
                            ? (<p className="mt-4 text-sm text-zinc-400">目前還沒有事件紀錄</p>)
                            : (
                                <div className="mt-6 flex flex-col gap-5 border-l border-zinc-700 pl-6">
                                    {events.map((event) => (
                                        <article
                                            key={event.id}
                                            className="relative rounded-lg border border-zinc-700 bg-zinc-800 p-4"
                                        >
                                            <span className="absolute -left-[31px] top-5 h-3 w-3 rounded-full border-2 border-zinc-900 bg-cyan-400" />

                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <h3 className="font-semibold text-cyan-300">{eventLabels[event.type]}</h3>
                                                <time
                                                    dateTime={event.occurredAt}
                                                    className="text-sm text-zinc-400"
                                                >{DateTimeFormat(event.occurredAt)}</time>
                                            </div>

                                            <p className="mt-3 whitespace-pre-wrap text-sm text-zinc-300">
                                                {event.note ?? "沒有備註"}
                                            </p>
                                        </article>
                                    ))}
                                </div>
                            )}
                    </section>
                </div>
            </main>
        </div>
    );
}
