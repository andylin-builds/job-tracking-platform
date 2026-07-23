import { JobApplication } from "@/types/JobApplication";
import FormField from "./FormField";

type EditApplicationFormProps = {
    company: JobApplication["company"];
    position: JobApplication["position"];
    onSubmit: () => void | Promise<void>;
    setCompany: (company: JobApplication["company"]) => void;
    setPosition: (position: JobApplication["position"]) => void;
    onCancel: () => void;
    isSubmitting: boolean;
    onClearError: () => void;
};

export default function EditApplicationForm({
    company,
    position,
    onSubmit,
    setCompany,
    setPosition,
    onCancel,
    onClearError,
    isSubmitting,
}: EditApplicationFormProps) {
    return <form
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
        onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
        }}
    >
        <FormField
            id="company"
            name="company"
            label="公司名稱："
            value={company}
            onChange={(e) => {
                setCompany(e.target.value);
                onClearError();
            }}
        />
        <FormField
            id="position"
            name="position"
            label="職位："
            value={position}
            onChange={(e) => {
                setPosition(e.target.value);
                onClearError();
            }}
        />
        <div className="flex justify-end gap-3 md:col-span-2">
            <button
                className="rounded-md bg-red-700 px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-50"
                type="button"
                disabled={isSubmitting}
                onClick={onCancel}
            >取消</button>
            <button
                className="rounded-md bg-emerald-600 px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-50"
                type="submit"
                disabled={isSubmitting}
            >{isSubmitting ? "儲存中..." : "確認"}</button>
        </div>
    </form>;
}
