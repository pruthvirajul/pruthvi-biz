import { Briefcase, Users } from 'lucide-react';
import { FormData } from '../SignupPanel';

interface StepThreeProps {
  formData: FormData;
  updateFormData: (data: Partial<FormData>) => void;
  onSubmit: () => void;
  onBack: () => void;
}

const roles = [
  'Product Manager',
  'Designer',
  'Developer',
  'Marketing',
  'Sales',
  'Other'
];

const teamSizes = [
  'Just me',
  '2-10',
  '11-50',
  '51-200',
  '200+'
];

export function StepThree({ formData, updateFormData, onSubmit, onBack }: StepThreeProps) {
  return (
    <div className="space-y-6 animate-fadeIn">
      <div>
        <h2 className="text-xl text-gray-900 mb-2">Almost there!</h2>
        <p className="text-sm text-gray-600">
          Let us know more about your work to customize your experience
        </p>
      </div>

      {/* Role Selection */}
      <div>
        <label className="block text-sm text-gray-700 mb-3">
          <Briefcase className="inline w-4 h-4 mr-1 -mt-0.5" />
          What's your role?
        </label>
        <div className="grid grid-cols-2 gap-3">
          {roles.map((role) => (
            <button
              key={role}
              onClick={() => updateFormData({ role })}
              className={`px-4 py-3 border rounded-lg text-sm transition-all ${
                formData.role === role
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {/* Team Size Selection */}
      <div>
        <label className="block text-sm text-gray-700 mb-3">
          <Users className="inline w-4 h-4 mr-1 -mt-0.5" />
          What's your team size?
        </label>
        <div className="space-y-2">
          {teamSizes.map((size) => (
            <button
              key={size}
              onClick={() => updateFormData({ teamSize: size })}
              className={`w-full px-4 py-3 border rounded-lg text-sm text-left transition-all ${
                formData.teamSize === size
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-gray-300 hover:border-gray-400'
              }`}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-4">
        <button
          onClick={onBack}
          className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
        >
          Back
        </button>
        <button
          onClick={onSubmit}
          className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Create Account
        </button>
      </div>

      <p className="text-xs text-center text-gray-500">
        You can change these preferences anytime in your settings
      </p>
    </div>
  );
}
