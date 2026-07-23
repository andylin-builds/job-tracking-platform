type Statistic = {
    label: string;
    value: number;
    className: string;
};

type StatisticsCardsProps = {
    statistics: Statistic[];
};

export default function StatisticsCards({ statistics }: StatisticsCardsProps) {
    return (
        <section
            aria-label="職缺統計"
            className="grid w-full grid-cols-2 gap-4 md:grid-cols-5"
        >
            {statistics.map((statistic) => (
                <article
                    key={statistic.label}
                    className={`rounded-lg border p-4 ${statistic.className}`}
                >
                    <h2 className="text-sm text-zinc-300 text-center">
                        {statistic.label}
                    </h2>
                    <p className="mt-2 text-3xl font-bold text-center">
                        {statistic.value}
                    </p>
                </article>
            ))}
        </section>
    );
}
