import { filterButtonOptions, FilterStatus, statusLabels } from "@/types/JobApplication";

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
    return <button
        type="button"
        className={`rounded-md px-3 py-2 text-sm font-medium ${(selectedStatus === value)
            ? "bg-yellow-100 text-yellow-800 border border-yellow-300"
            : "bg-zinc-900 text-white"}`
        }
        onClick={() => onSelect(value)}
    >{label}</button>;
}

type FilterBarProps = {
    selectedStatus: FilterStatus;
    onSelect: (status: FilterStatus) => void;
};

export default function FilterBar({
    selectedStatus,
    onSelect,
}: FilterBarProps) {
    return (
        <div className="flex flex-wrap gap-2">
            {

                filterButtonOptions.map((status) => (
                    <FilterButton
                        key={status}
                        label={statusLabels[status]}
                        value={status}
                        selectedStatus={selectedStatus}
                        onSelect={onSelect}
                    />
                ))
            }
        </div>
    );
}
