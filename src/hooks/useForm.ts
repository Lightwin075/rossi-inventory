'use client';

import { useState, useEffect } from 'react';

type ValidationRule<T> = (value: T) => string | null;

interface FormField<T> {
  value: T;
  isValid: boolean;
  isDirty: boolean;
  error: string | null;
  validationRules: ValidationRule<T>[];
}

type FormFields<T> = {
  [K in keyof T]: FormField<T[K]>;
};

interface UseFormOptions {
  validateOnBlur?: boolean;
  validateOnChange?: boolean;
}

export function useForm<T extends Record<string, any>>(
  initialValues: T,
  options: UseFormOptions = {}
) {
  const { validateOnBlur = true, validateOnChange = true } = options;
  
  const initialFormFields: FormFields<T> = Object.keys(initialValues).reduce((acc, key) => {
    acc[key as keyof T] = {
      value: initialValues[key],
      isValid: true,
      isDirty: false,
      error: null,
      validationRules: []
    };
    return acc;
  }, {} as FormFields<T>);
  
  const [fields, setFields] = useState<FormFields<T>>(initialFormFields);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Check if form is valid
  const isFormValid = Object.values(fields).every(field => field.isValid);
  
  // Check if form is dirty
  const isFormDirty = Object.values(fields).some(field => field.isDirty);
  
  // Set field value
  const setFieldValue = <K extends keyof T>(field: K, value: T[K]) => {
    setFields(prev => {
      const newFields = { ...prev };
      newFields[field] = {
        ...newFields[field],
        value,
        isDirty: true
      };
      
      // Validate on change if enabled
      if (validateOnChange) {
        const error = validateField(newFields[field].validationRules, value);
        newFields[field] = {
          ...newFields[field],
          error,
          isValid: !error
        };
      }
      
      return newFields;
    });
  };
  
  // Set validation rules for a field
  const setFieldValidation = <K extends keyof T>(field: K, rules: ValidationRule<T[K]>[]) => {
    setFields(prev => ({
      ...prev,
      [field]: {
        ...prev[field],
        validationRules: rules
      }
    }));
  };
  
  // Validate a single field
  const validateField = <V>(rules: ValidationRule<V>[], value: V): string | null => {
    for (const rule of rules) {
      const error = rule(value);
      if (error) return error;
    }
    return null;
  };
  
  // Validate all fields
  const validateAllFields = (): boolean => {
    let isValid = true;
    
    setFields(prev => {
      const newFields = { ...prev };
      
      Object.keys(newFields).forEach(key => {
        const fieldKey = key as keyof T;
        const field = newFields[fieldKey];
        const error = validateField(field.validationRules, field.value);
        
        newFields[fieldKey] = {
          ...field,
          error,
          isValid: !error
        };
        
        if (error) {
          isValid = false;
        }
      });
      
      return newFields;
    });
    
    return isValid;
  };
  
  // Handle field blur
  const handleFieldBlur = <K extends keyof T>(field: K) => {
    if (!validateOnBlur) return;
    
    setFields(prev => {
      const newFields = { ...prev };
      const error = validateField(newFields[field].validationRules, newFields[field].value);
      
      newFields[field] = {
        ...newFields[field],
        error,
        isValid: !error
      };
      
      return newFields;
    });
  };
  
  // Reset form to initial values
  const resetForm = () => {
    setFields(initialFormFields);
    setIsSubmitting(false);
  };
  
  // Get form data as a plain object
  const getFormData = (): T => {
    return Object.keys(fields).reduce((acc, key) => {
      acc[key as keyof T] = fields[key as keyof T].value;
      return acc;
    }, {} as T);
  };
  
  // Handle form submission
  const handleSubmit = async (onSubmit: (data: T) => Promise<void> | void) => {
    // Validate all fields
    const isValid = validateAllFields();
    
    if (!isValid) return;
    
    setIsSubmitting(true);
    
    try {
      const formData = getFormData();
      await onSubmit(formData);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return {
    // Fields
    fields,
    setFieldValue,
    setFieldValidation,
    handleFieldBlur,
    
    // Form state
    isFormValid,
    isFormDirty,
    isSubmitting,
    
    // Actions
    validateAllFields,
    resetForm,
    getFormData,
    handleSubmit
  };
}