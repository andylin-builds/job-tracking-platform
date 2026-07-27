import { applicationLabels } from "@/constants/application";
import { JobStatus, statusColor, statusLabels } from "@/types/JobApplication";

type StatusBadgeProps = {
    status: JobStatus;
};

export default function StatusBadge({ status }: StatusBadgeProps) {
    return (
        <span className={statusColor[status]}>{applicationLabels.status}：{statusLabels[status]}</span>
    );
}
