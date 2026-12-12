import { useCallback, useMemo, useState } from 'react';
import type { z } from 'zod';

type Values = Record<string, unknown>;

/**
 * Form state validated live by a Zod object schema.
 *
 * A field is "touched" on its first interaction (a change or a blur) and is
 * validated from then on, on every keystroke. Untouched fields stay quiet
 * until `touchAll()` runs (on submit).
 */
export function useLiveForm<S extends z.ZodType<unknown, z.ZodTypeDef, Values>>(
  schema: S,
  initialValues: z.input<S>
) {
  const [values, setValues] = useState<z.input<S>>(initialValues);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const result = useMemo(() => schema.safeParse(values), [schema, values]);

  // First message per field, in schema order.
  const issues = useMemo(() => {
    const byField: Record<string, string> = {};
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = String(issue.path[0] ?? '');
        if (key && !(key in byField)) byField[key] = issue.message;
      }
    }
    return byField;
  }, [result]);

  const touch = useCallback((key: keyof z.input<S> & string) => {
    setTouched((current) =>
      current[key] ? current : { ...current, [key]: true }
    );
  }, []);

  const setValue = useCallback(
    <K extends keyof z.input<S> & string>(key: K, value: z.input<S>[K]) => {
      setValues((current) => ({ ...current, [key]: value }));
      setTouched((current) =>
        current[key] ? current : { ...current, [key]: true }
      );
    },
    []
  );

  const touchAll = useCallback(() => {
    setTouched(
      Object.fromEntries(Object.keys(values).map((key) => [key, true]))
    );
  }, [values]);

  return {
    values,
    setValue,
    touch,
    touchAll,
    /** Message to show for a field, only once it has been touched. */
    errorFor: (key: keyof z.input<S> & string): string | undefined =>
      touched[key] ? issues[key] : undefined,
    /** True when the field was touched and currently passes validation. */
    isFieldValid: (key: keyof z.input<S> & string): boolean =>
      Boolean(touched[key]) && !(key in issues),
    isValid: result.success,
    data: result.success ? (result.data as z.output<S>) : undefined,
  };
}
