import { DateTimeFormat } from "@/lib/formatDate";
import { JobApplication, JobStatus, statusLabels, statusOptions } from "@/types/JobApplication";
import Link from "next/link";
import StatusBadge from "./StatusBadge";
import isAllowedStatusTransition from "@/lib/statusTransition";
import { applicationLabels } from "@/constants/application";

type ApplicationCardProps = {
    application: JobApplication;
    onStatusChange: (id: JobApplication["id"], newStatus: JobStatus) => void;
    onDeleteJob: (id: JobApplication["id"]) => void;
};

export default function ApplicationCard({
    application,
    onStatusChange,
    onDeleteJob
}: ApplicationCardProps) {
    const canChangeTo = (nextStatus: JobStatus) => {
        return application.status === nextStatus ||
            isAllowedStatusTransition({
                currentStatus: application.status,
                nextStatus,
            });
    };

    return <article className="w-full rounded-lg border p-4">
        <h2>{applicationLabels.company}：{application.company}</h2>
        <p>{applicationLabels.position}：{application.position}</p>
        <StatusBadge status={application.status} />
        <div className="flex flex-wrap gap-1">
            <label htmlFor={`jobStatus-${application.id}`}>更新職缺狀態：</label>
            <select
                id={`jobStatus-${application.id}`}
                name={`status-${application.id}`}
                value={application.status}
                onChange={(e) => onStatusChange(application.id, e.target.value as JobStatus)}>
                {
                    statusOptions.map((status) => (
                        <option key={status} value={status} disabled={!canChangeTo(status)}>{statusLabels[status]}</option>
                    ))
                }
            </select>
        </div>
        {application.notes && (<p className="text-sm px-2 py-2 font-medium text-white">{applicationLabels.notes}：{application.notes}</p>)}

        <p>{applicationLabels.appliedAt}：{application.appliedAt ? DateTimeFormat(application.appliedAt) : "尚未應徵"}</p>
        {application.nextActionAt && (
            <p>{applicationLabels.nextActionAt}：{DateTimeFormat(application.nextActionAt)}</p>
        )}
        <div className="rounded-md px-2 px-1 bg-zine-300">
            <Link href={`/applications/${application.id}`}>查看詳情</Link>
        </div>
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
