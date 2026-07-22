"use client";
import { DateTimeFormat } from "@/lib/formatDate";
import { JobApplication, statusColor } from "@/types/JobApplication";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";


export default function ApplicationDetailPage() {
    const [isLoading, setIsLoading] = useState(true);
    const [application, setApplication] = useState<JobApplication | null>(null);
    const [errorMessage, setErrorMessage] = useState("");
    const params = useParams<{ id: string; }>();
    const id = params.id;

    useEffect(() => {
        if (!id) return;

        const fetchApplication = async () => {
            try {
                const response = await fetch(`/api/applications/${id}`);

                if (response.status === 404) {
                    setErrorMessage("查無此職缺");
                    return;
                }

                if (!response.ok) {
                    throw new Error("載入職缺失敗");
                }
                const data: JobApplication = await response.json();
                setApplication(data);
            } catch {
                setErrorMessage("載入職缺時發生錯誤");
            } finally {
                setIsLoading(false);
            }
        };
        fetchApplication();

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
                <div>
                    <Link href={"/"} className="rounded-lg border border-zinc-700 p-2 bg-cyan-200 w-fit text-sm text-stone-900 hover:text-zinc-600">{"返回職缺列表"}</Link>
                </div>
                <header className="flex flex-col gap-3">
                    <div className="flex flex-wrap items-center gap-6">
                        <h1 className="text-3xl font-bold">
                            公司名稱：{application.company}
                        </h1>
                        <span className={`${statusColor[application.status]} px-4 py-2`}>狀態：{application.status}</span>
                    </div>
                    <h2 className="text-lg text-zinc-300">職位：{application.position}</h2>
                </header>
                <div>
                    <div className="flex flex-col gap-2">
                        <article className="mt-6 rounded-lg border border-zinc-700 bg-zinc-900 p-6">
                            <h2 className="mb-4 text-xl font-semibold text-zinc-100">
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
                                            : <span className="rounded-md min-w-24 py-2 text-sm bg-zinc-800 text-white text-center">尚無連結</span>}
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
                        <h2 className="text-lg font-semibold">事件時間軸</h2>
                        <div className="mt-4 flex flex-col gap-4 border-l border-zinc-700 pl-4">
                            {/* 每一筆事件 */}
                        </div>
                    </section>
                </div>
            </main>
        </div>
    );
}
