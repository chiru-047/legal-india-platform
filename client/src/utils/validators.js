export const validators = {
  isRequired: (value) => value ? undefined : 'This field is required',
  isEmail: (value) => 
    /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(value) 
      ? undefined 
      : 'Invalid email address',
  minLength: (min) => (value) =>
    value && value.length >= min ? undefined : `Must be at least ${min} characters`
};
