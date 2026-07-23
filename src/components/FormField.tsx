import { InputHTMLAttributes } from "react";

type FormFieldProps = {
    label: string;
    errorMessage?: string;
} & Omit<InputHTMLAttributes<HTMLInputElement>, "id"> & {
    id: string;
};


export default function FormField({
    id,
    label,
    value,
    errorMessage,
    ...inputProps
}: FormFieldProps) {
    const errorId = `${id}-error`;

    return <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-sm text-zinc-300">{label}</label>
        <input
            {...inputProps}
            aria-invalid={Boolean(errorMessage)}
            aria-describedby={errorMessage ? errorId : undefined}
            className="w-50 rounded-md border border-zinc-600 bg-zinc-800 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-400/30"
            id={id}
            value={value}
        />
        {errorMessage && (
            <p id={errorId} className="text-sm text-red-600" role="alert">
                {errorMessage}
            </p>
        )}
    </div>;
}
