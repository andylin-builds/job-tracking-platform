"use client";
import { JobApplication, JobStatus, statusColor } from "@/types/JobApplication";
import { useState } from "react";

const initialApplications: JobApplication[] = [
    {
        id: 0,
        company: 'Google',
        position: 'Frontend Engineer',
        appliedAt: '2025/10/11',
        status: 'REJECTED',
        url: 'https://google.com',
    },
    {
        id: 1,
        company: 'NVIDIA',
        position: 'Frontend Engineer',
        status: 'SAVED',
        url: 'https://nvidia.com',
    },
    {
        id: 2,
        company: 'TSMC',
        position: 'Frontend Engineer',
        status: 'APPLIED',
        appliedAt: '2025/10/1',
        url: 'https://tsmc.com',
    }
];

function ApplicationCard({
    application,
    onStatusChange,
    onDeleteJob
}: {
    application: JobApplication;
    onStatusChange: (id: JobApplication['id'], newStatus: JobStatus) => void;
    onDeleteJob: (id: JobApplication['id']) => void;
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
        <p>應徵日期：{application.appliedAt ?? '尚未應徵'}</p>
        <div className="flex flex-wrap gap-4">
            {application.url !== ''
                ? <a
                    className="inline-flex min-w-24 items-center justify-center rounded-md bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700"
                    href={application.url}
                    target="_blank"
                    rel="noopener noreferrer">查看職缺</a>
                : <span className="rounded-md min-w-24 px-3 py-2 text-sm bg-zinc-800 text-white">尚無連結</span>
            }
            <button
                type="button"
                className="rounded-md px-3 py-2 text-sm font-medium min-w-24 bg-red-900 text-white"
                onClick={() => onDeleteJob(application.id)}
            >刪除職缺</button>
        </div>


    </article>;
}

type FilterStatus = JobStatus | 'ALL';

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
        type='button'
        className={`rounded-md px-3 py-2 text-sm font-medium ${isSelect
            ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
            : "bg-zinc-900 text-white"}`
        }
        onClick={() => onSelect(value)}
    >{label}</button>;
}

type InputBarProps = {
    label: string;
    inputId: string;
    inputValue: string;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "id" | "value">;

function FormField({
    label,
    inputId,
    inputValue,
    ...inputProps
}: InputBarProps) {
    return <div className="flex flex-col gap-2">
        <label htmlFor={inputId}>{label}</label>
        <input
            className="w-40 rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
            id={inputId}
            value={inputValue}
            {...inputProps}
        />
    </div>;

}

// 所有職缺狀態
const statusOptions: JobApplication['status'][] = ['SAVED', 'APPLIED', 'INTERVIEWING', 'OFFERED', 'REJECTED', 'WITHDRAWN'] as const;
// 篩選按鈕
const filterButtonOptions: (JobApplication['status'] | 'ALL')[] = ['ALL', 'SAVED', 'APPLIED', 'INTERVIEWING', 'OFFERED', 'REJECTED', 'WITHDRAWN'] as const;
// 狀態說明文字
const statusLabels: Record<JobApplication['status'] | 'ALL', string> = {
    ALL: '全部',
    SAVED: '已收藏',
    APPLIED: '已投遞',
    INTERVIEWING: '面試中',
    OFFERED: '已錄取',
    REJECTED: '已拒絕',
    WITHDRAWN: '已撤回',
};

export default function Home() {
    const [applications, setApplications] = useState<JobApplication[]>(initialApplications);
    const [company, setCompany] = useState<JobApplication['company']>('');
    const [position, setPosition] = useState<JobApplication['position']>('');
    const [jobUrl, setJobUrl] = useState<JobApplication['url']>('');
    const [saveStatus, setSaveStatus] = useState<JobApplication['status']>('SAVED');
    const [selectedStatus, setSelectedStatus] = useState<JobStatus | 'ALL'>('ALL');
    const filteredApplications = selectedStatus === 'ALL'
        ? applications
        : applications.filter((application) => (application.status === selectedStatus));

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (company.trim() !== '' && position.trim() !== '') {
            const newApplication: JobApplication = {
                id: Date.now(),
                company: company.trim(),
                position: position.trim(),
                status: saveStatus,
                url: jobUrl.trim(),
            };
            setApplications((currentApplications) => [
                ...currentApplications,
                newApplication,
            ]);
            setCompany('');
            setPosition('');
            setJobUrl('');
            setSelectedStatus("ALL");
            setSaveStatus('SAVED');
        }
    };

    const handleStatusChange = (
        id: JobApplication['id'],
        newStatus: JobStatus
    ) => {
        // 新值需要根據舊值計算
        setApplications((currentApplications) =>
            currentApplications.map((application) =>
                application.id === id
                    ? { ...application, status: newStatus }
                    : application
            )
        );
    };

    const handleDeleteJob = (id: JobApplication['id']) =>
        setApplications((currentApplications) =>
            currentApplications.filter((application) => application.id !== id)
        );

    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
                <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
                    <h1>我的求職追蹤</h1>
                    <form className="flex flex-wrap gap-4" onSubmit={handleSubmit}>
                        <FormField
                            label="公司："
                            inputId="company"
                            inputValue={company}
                            onChange={(e) => setCompany(e.target.value)}
                            required
                        />
                        <FormField
                            label="職位："
                            inputId="position"
                            inputValue={position}
                            onChange={(e) => setPosition(e.target.value)}
                            required
                        />
                        <FormField
                            label="連結："
                            inputId="url"
                            inputValue={jobUrl}
                            onChange={(e) => setJobUrl(e.target.value)}
                            type="url"
                        />
                        <div className="flex flex-wrap gap-2">
                            <label htmlFor="jobStatus">狀態：</label>
                            <select
                                id="jobStatus"
                                name="status"
                                value={saveStatus}
                                onChange={(e) => setSaveStatus(e.target.value as JobApplication['status'])}>
                                {
                                    statusOptions.map((status) => (
                                        <option key={status} value={status}>{statusLabels[status]}</option>
                                    ))
                                }
                            </select>
                        </div>
                        <button
                            className="rounded-md px-3 py-2 w-30 h-10 text-sm font-medium bg-zinc-900 text-white"
                            type="submit">新增職缺
                        </button>
                    </form>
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
                    {filteredApplications.length === 0
                        ? (<p>目前沒有符合條件的職缺</p>)
                        : <p>共有 {filteredApplications.length} 筆申請</p>
                    }
                    <section className="flex w-full flex-col gap-4">
                        {filteredApplications.map((app) => (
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
