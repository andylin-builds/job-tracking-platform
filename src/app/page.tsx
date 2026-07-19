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


function ApplicationCard({ application }: { application: JobApplication; }) {
    return <article className="w-full rounded-lg border p-4">
        <h2>公司名稱：{application.company}</h2>
        <p>職位：{application.position}</p>
        <span className={statusColor[application.status]}>狀態：{application.status}</span>
        <p>應徵日期：{application.appliedAt ?? '尚未應徵'}</p>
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


export default function Home() {
    const [applications, setApplications] = useState<JobApplication[]>(initialApplications);

    const [selectedStatus, setSelectedStatus] = useState<JobStatus | 'ALL'>('ALL');

    const filterApplications = selectedStatus === 'ALL'
        ? applications
        : applications.filter((application) => (application.status === selectedStatus));

    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
                <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
                    <h1>我的求職追蹤</h1>
                    <div className="flex flex-wrap gap-2">
                        <FilterButton
                            label="全部"
                            value="ALL"
                            selectedStatus={selectedStatus}
                            onSelect={setSelectedStatus}
                        />
                        <FilterButton
                            label="已收藏"
                            value="SAVED"
                            selectedStatus={selectedStatus}
                            onSelect={setSelectedStatus}
                        />
                        <FilterButton
                            label="面試中"
                            value="INTERVIEWING"
                            selectedStatus={selectedStatus}
                            onSelect={setSelectedStatus}
                        />
                        <FilterButton
                            label="已錄取"
                            value="OFFERED"
                            selectedStatus={selectedStatus}
                            onSelect={setSelectedStatus}
                        />
                        <FilterButton
                            label="已投遞"
                            value="APPLIED"
                            selectedStatus={selectedStatus}
                            onSelect={setSelectedStatus}
                        />
                        <FilterButton
                            label="已拒絕"
                            value="REJECTED"
                            selectedStatus={selectedStatus}
                            onSelect={setSelectedStatus}
                        />
                    </div>
                    {filterApplications.length === 0
                        ? (<p>目前沒有符合條件的職缺</p>)
                        : <p>共有 {filterApplications.length} 筆申請</p>
                    }
                    <section className="flex w-full flex-col gap-4">
                        {filterApplications.map((app) => (
                            <ApplicationCard key={app.id} application={app} />
                        ))}
                    </section>
                </div>
            </main>
        </div>
    );
}
