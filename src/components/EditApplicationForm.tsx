import { FormErrors, JobApplication } from "@/types/JobApplication";
import FormField from "./FormField";

type EditApplicationFormProps = {
    company: JobApplication["company"];
    position: JobApplication["position"];
    url: string;
    notes: string;
    appliedAt: string;
    nextActionAt: string;
    onSubmit: () => void | Promise<void>;
    setCompany: (company: JobApplication["company"]) => void;
    setPosition: (position: JobApplication["position"]) => void;
    setUrl: (url: string) => void;
    setAppliedAt: (appliedAt: string) => void;
    setNextActionAt: (nextActionAt: string) => void;
    setNotes: (notes: string) => void;
    onCancel: () => void;
    formErrors: FormErrors;
    onFormError: (formError: FormErrors) => void;
    isSubmitting: boolean;
};

export default function EditApplicationForm({
    company,
    position,
    url,
    notes,
    appliedAt,
    nextActionAt,
    onSubmit,
    setCompany,
    setPosition,
    setUrl,
    setAppliedAt,
    setNextActionAt,
    setNotes,
    onCancel,
    formErrors,
    onFormError,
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
            label="公司"
            value={company}
            onChange={(e) => {
                setCompany(e.target.value);
                onFormError({ company: undefined });
            }}
            errorMessage={formErrors.company}
        />
        <FormField
            id="position"
            name="position"
            label="職位"
            value={position}
            onChange={(e) => {
                setPosition(e.target.value);
                onFormError({ position: undefined });
            }}
            errorMessage={formErrors.position}
        />
        <FormField
            id="appliedAt"
            name="appliedAt"
            label="應徵日期"
            value={appliedAt}
            onChange={(e) => {
                setAppliedAt(e.target.value);
                onFormError({ appliedAt: undefined });
            }}
            errorMessage={formErrors.appliedAt}
            type="date"
        />
        <FormField
            id="nextActionAt"
            name="nextActionAt"
            label="跟進日期"
            value={nextActionAt}
            onChange={(e) => {
                setNextActionAt(e.target.value);
                onFormError({ nextActionAt: undefined });
            }}
            errorMessage={formErrors.nextActionAt}
            type="date"
        />
        <FormField
            id="url"
            name="url"
            label="職缺連結"
            value={url}
            onChange={(e) => {
                setUrl(e.target.value);
                onFormError({ url: undefined });
            }}
            errorMessage={formErrors.url}
            type="url"
        />
        <div>
            <label htmlFor="notes" className="text-sm text-zinc-400">職缺備註</label>
            <textarea
                id="notes"
                className="flex flex-col gap-2 border border-zinc-600 bg-zinc-800 rounded-md min-h-10"
                placeholder=" ..."
                onChange={(e) => {
                    setNotes(e.target.value);
                    onFormError({ notes: undefined });
                }}
                value={notes}
            ></textarea>
            {formErrors.notes && (<p className="text-sm text-red-600" role="alert">{formErrors.notes}</p>)}
        </div>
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
