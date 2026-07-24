import { DateTimeFormat } from "@/lib/formatDate";
import { ApplicationEvent, ApplicationEventType, eventLabels, eventOptions } from "@/types/JobApplication";

type ApplicationEventTimelineProps = {
    eventStatus: ApplicationEventType;
    setEventStatus: (event: ApplicationEventType) => void;
    onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
    isSubmittingEvent: boolean;
    note: string;
    setNote: (note: string) => void;
    eventError: string;
    events: ApplicationEvent[];
    onDelete: (id: number) => void;
    deleteEventId?: number;
};

export default function ApplicationEventTimeline({
    eventStatus,
    setEventStatus,
    onSubmit,
    isSubmittingEvent,
    note,
    setNote,
    eventError,
    events,
    onDelete,
    deleteEventId,

}: ApplicationEventTimelineProps) {
    return <section className="rounded-lg border border-zinc-700 bg-zinc-900 p-6">
        <h2 className="text-lg font-semibold text-zinc-100">事件時間軸</h2>
        <form className="grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={onSubmit} noValidate>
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
                    placeholder=" ..."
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
                                {event.note?.trim() || "沒有備註"}
                            </p>

                            <div className="flex justify-end gap-2">
                                <button
                                    className="rounded-md px-2 py-1 bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
                                    onClick={() => onDelete(event.id)}
                                    type="button"
                                    disabled={deleteEventId === event.id}
                                >{deleteEventId === event.id ? "刪除中..." : "刪除"}</button>
                            </div>
                        </article>
                    ))}
                </div>
            )}
    </section>;

}
