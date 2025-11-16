
import React from 'react';
import { Language } from '../types';

interface LanguageSelectorProps {
  label: string;
  languages: Language[];
  value: string;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  disabled: boolean;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ label, languages, value, onChange, disabled }) => {
  return (
    <div>
      <label htmlFor={label} className="block text-sm font-medium text-gray-400">
        {label}
      </label>
      <select
        id={label}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-600 bg-gray-700 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md disabled:opacity-70 disabled:cursor-not-allowed"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code}>
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
};

export default LanguageSelector;
