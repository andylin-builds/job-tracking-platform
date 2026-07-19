import { JobApplication, statusColor } from "@/types/JobApplication";

function ApplicationCard({ application }: { application: JobApplication; }) {
    return <article className="w-full rounded-lg border p-4">
        <h2>公司名稱：{application.company}</h2>
        <p>職位：{application.position}</p>
        <span className={statusColor[application.status]}>狀態：{application.status}</span>
        <p>應徵日期：{application.appliedAt ?? '尚未應徵'}</p>
    </article>;
}

export default function Home() {
    const applications: JobApplication[] = [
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

    return (
        <div className="flex flex-col flex-1 items-center justify-center bg-zinc-50 font-sans dark:bg-black">
            <main className="flex flex-1 w-full max-w-3xl flex-col items-center justify-between py-32 px-16 bg-white dark:bg-black sm:items-start">
                <div className="flex flex-col items-center gap-6 text-center sm:items-start sm:text-left">
                    <h1>我的求職追蹤</h1>
                    <p>共有 {applications.length} 筆申請</p>
                    <section className="flex w-full flex-col gap-4">
                        {applications.map((app) => (
                            <ApplicationCard key={app.id} application={app} />
                        ))}
                    </section>
                </div>
            </main>
        </div>
    );
}
