import { type UseFormRegister, type FieldErrors, type FieldValues, type Path } from 'react-hook-form';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';

type FieldType = 'input' | 'select' | 'textarea';

interface FormFieldProps<T extends FieldValues> {
  name: Path<T>;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  label?: string;
  type?: FieldType;
  htmlType?: string;
  placeholder?: string;
  options?: { value: string; label: string }[];
  icon?: React.ReactNode;
  helperText?: string;
  rows?: number;
  required?: boolean;
  autoComplete?: string;
  className?: string;
  registerOptions?: Parameters<UseFormRegister<T>>[1];
}

export function FormField<T extends FieldValues>({
  name,
  register,
  errors,
  label,
  type = 'input',
  htmlType,
  placeholder,
  options,
  icon,
  helperText,
  rows,
  required,
  autoComplete,
  className,
  registerOptions,
}: FormFieldProps<T>) {
  const error = errors[name]?.message as string | undefined;

  const commonProps = {
    label,
    error,
    placeholder,
    required,
    autoComplete,
    className,
    ...register(name, registerOptions),
  };

  if (type === 'select') {
    return (
      <Select
        {...commonProps}
        options={options || []}
      />
    );
  }

  if (type === 'textarea') {
    return (
      <Textarea
        {...commonProps}
        rows={rows}
      />
    );
  }

  return (
    <Input
      {...commonProps}
      type={htmlType}
      icon={icon}
      helperText={helperText}
    />
  );
}
