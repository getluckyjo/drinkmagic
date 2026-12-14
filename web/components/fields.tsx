import type { ReactNode } from "react";
import { label } from "@/components/ui";

// Form fields with visible labels, hints and errors tied to the input for screen readers.

const control =
  "mt-2 w-full border border-ink bg-white px-3 py-3 text-[17px] text-ink placeholder:text-muted aria-[invalid=true]:border-2 aria-[invalid=true]:border-signal";

function Shell({
  id,
  text,
  hint,
  error,
  children,
}: {
  id: string;
  text: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={label}>
        {text}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-semibold">
          <span aria-hidden="true" className="mr-1 inline-block h-2 w-2 bg-signal" />
          {error}
        </p>
      )}
    </div>
  );
}

const describedBy = (id: string, hint?: string, error?: string) =>
  [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

export function TextField(props: {
  id: string;
  name: string;
  text: string;
  hint?: string;
  error?: string;
  defaultValue?: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  inputMode?: "text" | "email" | "decimal" | "numeric" | "tel" | "url";
  placeholder?: string;
}) {
  const { id, name, text, hint, error, ...rest } = props;
  return (
    <Shell id={id} text={text} hint={hint} error={error}>
      <input
        id={id}
        name={name}
        className={control}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...rest}
      />
    </Shell>
  );
}

export function TextArea(props: {
  id: string;
  name: string;
  text: string;
  hint?: string;
  error?: string;
  defaultValue?: string;
  required?: boolean;
  rows?: number;
}) {
  const { id, name, text, hint, error, rows = 4, ...rest } = props;
  return (
    <Shell id={id} text={text} hint={hint} error={error}>
      <textarea
        id={id}
        name={name}
        rows={rows}
        className={control}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...rest}
      />
    </Shell>
  );
}

export function SelectField(props: {
  id: string;
  name: string;
  text: string;
  options: ReadonlyArray<readonly [string, string]>;
  hint?: string;
  error?: string;
  defaultValue?: string;
  required?: boolean;
  placeholder?: string;
}) {
  const { id, name, text, hint, error, options, placeholder = "Choose…", ...rest } = props;
  return (
    <Shell id={id} text={text} hint={hint} error={error}>
      <select
        id={id}
        name={name}
        className={control}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, hint, error)}
        {...rest}
      >
        <option value="">{placeholder}</option>
        {options.map(([value, text]) => (
          <option key={value} value={value}>
            {text}
          </option>
        ))}
      </select>
    </Shell>
  );
}

export function Checkbox({
  id,
  name,
  children,
  error,
  required,
}: {
  id: string;
  name: string;
  children: ReactNode;
  error?: string;
  required?: boolean;
}) {
  return (
    <div>
      <div className="flex items-start gap-3">
        <input
          id={id}
          name={name}
          type="checkbox"
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="mt-1 h-5 w-5 shrink-0 accent-ink"
        />
        <label htmlFor={id} className="text-[15px] leading-[1.5]">
          {children}
        </label>
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm font-semibold">
          <span aria-hidden="true" className="mr-1 inline-block h-2 w-2 bg-signal" />
          {error}
        </p>
      )}
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  return (
    <p role="alert" className="border-l-4 border-signal bg-white px-4 py-3 font-semibold">
      {message}
    </p>
  );
}
