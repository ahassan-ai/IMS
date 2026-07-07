import { render, screen } from '@testing-library/react';
import { useForm } from 'react-hook-form';
import { FormField } from './FormField';

function TestForm({ children }: { children: React.ReactNode }) {
  const { register, formState: { errors } } = useForm<{ test: string }>();
  return <form>{children({ register, errors })}</form>;
}

type FormRender = (args: { register: ReturnType<typeof useForm<{ test: string }>>['register']; errors: ReturnType<typeof useForm<{ test: string }>>['formState']['errors'] }) => React.ReactNode;

function renderFormField(renderFn: FormRender) {
  return render(<TestForm>{renderFn}</TestForm>);
}

describe('FormField', () => {
  it('renders an input by default', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={errors} label="Name" />
    ));
    expect(screen.getByLabelText('Name')).toBeInTheDocument();
    expect(screen.getByLabelText('Name').tagName).toBe('INPUT');
  });

  it('renders a select with options', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={errors} label="Type" type="select" options={[{ value: 'a', label: 'Option A' }]} />
    ));
    expect(screen.getByLabelText('Type').tagName).toBe('SELECT');
    expect(screen.getByText('Option A')).toBeInTheDocument();
  });

  it('renders a textarea', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={errors} label="Description" type="textarea" rows={4} />
    ));
    const el = screen.getByLabelText('Description');
    expect(el.tagName).toBe('TEXTAREA');
    expect(el).toHaveAttribute('rows', '4');
  });

  it('displays error message', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={{ test: { message: 'Required', type: 'required' } } as any} label="Name" />
    ));
    expect(screen.getByRole('alert')).toHaveTextContent('Required');
  });

  it('passes register props to input', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={errors} label="Name" placeholder="Enter name" required />
    ));
    const input = screen.getByPlaceholderText('Enter name');
    expect(input).toHaveAttribute('name', 'test');
    expect(input).toBeRequired();
  });

  it('renders required indicator', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={errors} label="Email" required />
    ));
    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('applies htmlType to input', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={errors} label="Password" htmlType="password" />
    ));
    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });

  it('renders without label', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={errors} placeholder="No label" />
    ));
    expect(screen.getByPlaceholderText('No label')).toBeInTheDocument();
  });

  it('renders with helperText when no error', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={errors} label="Field" helperText="Some help" />
    ));
    expect(screen.getByText('Some help')).toBeInTheDocument();
  });

  it('does not show helperText when there is error', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={{ test: { message: 'Error', type: 'required' } } as any} label="Field" helperText="Some help" />
    ));
    expect(screen.queryByText('Some help')).not.toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Error');
  });

  it('applies custom className', () => {
    renderFormField(({ register, errors }) => (
      <FormField name="test" register={register} errors={errors} label="Name" className="custom-class" />
    ));
    expect(screen.getByLabelText('Name').closest('.custom-class')).toBeInTheDocument();
  });
});
