'use client';

import { Check, ChevronDown } from 'lucide-react';
import {
  MAX_TEXT_ANSWER_LENGTH,
  isQuestionVisible,
  type ProjectAnswers,
  type ProjectQuestion,
  type ProjectTypeConfig,
} from '@/lib/projectQuestions';

const FIELD_CLASS =
  'w-full px-6 py-3.5 text-sm bg-white border border-[#E5E5E5] rounded-full text-black placeholder-black/40 focus:outline-none focus:border-[#7D141B] transition-colors';

interface ChoicePillProps {
  type: 'radio' | 'checkbox';
  name: string;
  label: string;
  checked: boolean;
  required?: boolean;
  onChange: () => void;
}

export function ChoicePill({
  type,
  name,
  label,
  checked,
  required,
  onChange,
}: ChoicePillProps) {
  return (
    <label
      className={`relative inline-flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#7D141B]/40 ${
        checked
          ? 'border-[#7D141B] bg-[#7D141B] text-white font-semibold'
          : 'border-[#E5E5E5] bg-white text-black hover:border-[#7D141B]'
      }`}
    >
      <input
        type={type}
        name={name}
        value={label}
        checked={checked}
        required={required}
        onChange={onChange}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
      />
      {type === 'checkbox' && (
        <span
          aria-hidden="true"
          className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
            checked ? 'border-white' : 'border-black/30'
          }`}
        >
          {checked && <Check className="w-3 h-3 stroke-[3]" />}
        </span>
      )}
      <span>{label}</span>
    </label>
  );
}

interface ProjectQuestionFieldsProps {
  config: ProjectTypeConfig;
  answers: ProjectAnswers;
  onChange: (questionId: string, value: string | string[]) => void;
}

export default function ProjectQuestionFields({
  config,
  answers,
  onChange,
}: ProjectQuestionFieldsProps) {
  const renderQuestion = (question: ProjectQuestion) => {
    const fieldId = `project-${question.id}`;
    const answer = answers[question.id];

    if (question.kind === 'single' || question.kind === 'multi') {
      const selected = Array.isArray(answer) ? answer : [];
      return (
        <fieldset key={question.id} className="sm:col-span-2 min-w-0">
          <legend className="block text-xs font-bold text-black mb-2">
            {question.label}
            {question.kind === 'multi' && (
              <span className="font-medium text-black/60"> (tick any)</span>
            )}
          </legend>
          <div className="flex flex-wrap gap-2">
            {question.options.map((option) =>
              question.kind === 'single' ? (
                <ChoicePill
                  key={option}
                  type="radio"
                  name={fieldId}
                  label={option}
                  checked={answer === option}
                  onChange={() => onChange(question.id, option)}
                />
              ) : (
                <ChoicePill
                  key={option}
                  type="checkbox"
                  name={fieldId}
                  label={option}
                  checked={selected.includes(option)}
                  onChange={() =>
                    onChange(
                      question.id,
                      selected.includes(option)
                        ? selected.filter((item) => item !== option)
                        : [...selected, option]
                    )
                  }
                />
              )
            )}
          </div>
        </fieldset>
      );
    }

    const value = typeof answer === 'string' ? answer : '';
    return (
      <div key={question.id} className="flex flex-col justify-end gap-2">
        <label htmlFor={fieldId} className="block text-xs font-bold text-black">
          {question.label}
        </label>
        {question.kind === 'text' ? (
          <input
            id={fieldId}
            type="text"
            maxLength={MAX_TEXT_ANSWER_LENGTH}
            value={value}
            onChange={(e) => onChange(question.id, e.target.value)}
            placeholder={question.placeholder}
            className={FIELD_CLASS}
          />
        ) : (
          <div className="relative">
            <select
              id={fieldId}
              value={value}
              onChange={(e) => onChange(question.id, e.target.value)}
              className={`${FIELD_CLASS} appearance-none pr-11 cursor-pointer`}
            >
              <option value="">Please select</option>
              {question.options.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-black/60 pointer-events-none absolute right-5 top-1/2 -translate-y-1/2" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="p-5 sm:p-6 rounded-3xl border border-[#E5E5E5] bg-white space-y-5">
      <p className="text-sm text-black/70">
        <strong className="text-black">{config.label} details.</strong> Answer
        what you can and skip anything you’re unsure about.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {config.questions
          .filter((question) => isQuestionVisible(question, answers))
          .map(renderQuestion)}
      </div>
    </div>
  );
}
