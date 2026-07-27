import { applicationLabels } from "@/constants/application";
import { DateTimeFormat } from "@/lib/formatDate";
import { JobApplication } from "@/types/JobApplication";

type ApplicationInfoCardProps = {
    application: JobApplication;
};

export default function ApplicationInfoCard({
    application
}: ApplicationInfoCardProps) {
    return <article className="rounded-lg border border-zinc-700 bg-zinc-900 p-6">
        <h2 className="text-xl font-semibold text-zinc-100">
            職缺資訊
        </h2>
        <dl>
            <div className="flex items-center justify-between border-b border-zinc-700 py-3">
                <dt className="text-sm text-zinc-400">{applicationLabels.appliedAt}</dt>
                <dd className="text-right text-zinc-100">{application.appliedAt ? DateTimeFormat(application.appliedAt) : "尚未應徵"}</dd>
            </div>

            <div className="flex items-center justify-between border-b border-zinc-700 py-3">
                <dt className="text-sm text-zinc-400">{applicationLabels.nextActionAt}</dt>
                <dd className="text-right text-zinc-100">{application.nextActionAt ? DateTimeFormat(application.nextActionAt) : "尚未設定"}</dd>
            </div>

            <div className="flex items-center justify-between py-3">
                <dt className="text-sm text-zinc-400">{applicationLabels.url}</dt>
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
    </article>;

}
