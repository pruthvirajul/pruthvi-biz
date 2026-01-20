import { useState } from 'react';
import { ProgressIndicator } from './ProgressIndicator';
import { StepOne } from './steps/StepOne';
import { StepTwo } from './steps/StepTwo';
import { StepThree } from './steps/StepThree';

export interface FormData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  company: string;
  phone: string;
  role: string;
  teamSize: string;
}

export function SignupPanel() {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<FormData>({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    company: '',
    phone: '',
    role: '',
    teamSize: ''
  });

  const totalSteps = 3;

  const updateFormData = (data: Partial<FormData>) => {
    setFormData(prev => ({ ...prev, ...data }));
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    console.log('Form submitted:', formData);
    alert('Account created successfully! 🎉');
  };

  return (
    <div className="w-full lg:w-1/2 flex flex-col">
      {/* Header */}
      <div className="p-8 border-b border-gray-200">
        <div className="flex items-center justify-between max-w-md mx-auto">
          <h1 className="text-2xl text-gray-900">Create Account</h1>
          <p className="text-sm text-gray-600">
            Already have an account?{' '}
            <a href="#" className="text-blue-600 hover:text-blue-700">
              Sign in
            </a>
          </p>
        </div>
      </div>

      {/* Progress Indicator */}
      <ProgressIndicator currentStep={currentStep} totalSteps={totalSteps} />

      {/* Form Steps */}
      <div className="flex-1 overflow-y-auto p-8">
        <div className="max-w-md mx-auto">
          {currentStep === 1 && (
            <StepOne
              formData={formData}
              updateFormData={updateFormData}
              onNext={nextStep}
            />
          )}
          {currentStep === 2 && (
            <StepTwo
              formData={formData}
              updateFormData={updateFormData}
              onNext={nextStep}
              onBack={prevStep}
            />
          )}
          {currentStep === 3 && (
            <StepThree
              formData={formData}
              updateFormData={updateFormData}
              onSubmit={handleSubmit}
              onBack={prevStep}
            />
          )}
        </div>
      </div>
    </div>
  );
}
