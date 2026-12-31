/**
 * Project-type questions for the Contact Us form.
 * Shared by the form (rendering) and the contact API (validation), so options
 * only ever need to be edited here.
 */

export type ProjectQuestion = {
  id: string;
  label: string;
  /** Only show when another question's answer includes this option. */
  showWhen?: { id: string; includes: string };
} & (
  | { kind: 'single' | 'select' | 'multi'; options: string[] }
  | { kind: 'text'; placeholder?: string }
);

export interface ProjectTypeConfig {
  label: string;
  questions: ProjectQuestion[];
}

export type ProjectAnswers = Record<string, string | string[]>;

export const MAX_TEXT_ANSWER_LENGTH = 120;

const YES_NO = ['Yes', 'No'];
const YES_NO_UNSURE = ['Yes', 'No', 'Not sure'];
const HOME_AGES = ['Pre-1940', '1940–1989', '1990 onwards', 'Not sure'];

export const PROJECT_TYPES: ProjectTypeConfig[] = [
  {
    label: 'New home',
    questions: [
      { id: 'storeys', label: 'Storeys', kind: 'single', options: ['Single', 'Double', 'Split level', 'Not sure'] },
      { id: 'bedrooms', label: 'Bedrooms', kind: 'single', options: ['2', '3', '4', '5+'] },
      { id: 'bathrooms', label: 'Bathrooms', kind: 'single', options: ['1', '2', '3', '4+'] },
      { id: 'garage', label: 'Garage', kind: 'single', options: ['None', 'Carport', 'Single', 'Double', 'Triple'] },
      { id: 'livingAreas', label: 'Living areas', kind: 'single', options: ['1', '2', '3+'] },
      {
        id: 'extraSpaces',
        label: 'Extra spaces',
        kind: 'multi',
        options: ['Study', 'Alfresco', 'Butler’s pantry', 'Theatre', 'Guest suite', 'Pool'],
      },
      {
        id: 'landStatus',
        label: 'Land status',
        kind: 'select',
        options: ['Own it', 'Under contract', 'Still looking', 'Knock-down rebuild'],
      },
      { id: 'blockSlope', label: 'Block slope', kind: 'select', options: ['Flat', 'Sloping', 'Not sure'] },
      { id: 'blockSize', label: 'Approximate block size', kind: 'text', placeholder: 'e.g. 450 m²' },
    ],
  },
  {
    label: 'Extension',
    questions: [
      {
        id: 'extensionType',
        label: 'Type of extension',
        kind: 'select',
        options: ['Ground floor', 'Second storey', 'Garage or carport', 'Alfresco or verandah', 'Granny flat'],
      },
      {
        id: 'addedArea',
        label: 'Approximate added area',
        kind: 'select',
        options: ['Under 30 m²', '30–60 m²', '60–100 m²', '100+ m²', 'Not sure'],
      },
      {
        id: 'spacesToAdd',
        label: 'Spaces to add',
        kind: 'multi',
        options: ['Bedroom', 'Bathroom', 'Living', 'Kitchen', 'Study', 'Laundry'],
      },
      { id: 'existingHome', label: 'Existing home', kind: 'select', options: ['Single storey', 'Double storey'] },
      { id: 'homeAge', label: 'Approximate age of home', kind: 'select', options: HOME_AGES },
      { id: 'existingPlans', label: 'Existing plans available?', kind: 'select', options: YES_NO },
      { id: 'heritageArea', label: 'Heritage or character area?', kind: 'select', options: YES_NO_UNSURE },
    ],
  },
  {
    label: 'Renovation',
    questions: [
      {
        id: 'areas',
        label: 'Areas to renovate',
        kind: 'multi',
        options: ['Kitchen', 'Bathroom', 'Laundry', 'Living', 'Bedrooms', 'Facade', 'Whole house'],
      },
      {
        id: 'structuralChanges',
        label: 'Structural changes (such as removing walls)?',
        kind: 'select',
        options: YES_NO_UNSURE,
      },
      { id: 'homeAge', label: 'Age of home', kind: 'select', options: HOME_AGES },
      { id: 'livingThere', label: 'Living there during works?', kind: 'select', options: ['Yes', 'No', 'Undecided'] },
      { id: 'existingPlans', label: 'Existing plans available?', kind: 'select', options: YES_NO },
    ],
  },
  {
    label: 'Commercial',
    questions: [
      {
        id: 'buildingType',
        label: 'Building type',
        kind: 'select',
        options: ['Office', 'Retail', 'Warehouse or industrial', 'Hospitality', 'Medical', 'Childcare', 'Mixed use'],
      },
      {
        id: 'workType',
        label: 'Work type',
        kind: 'select',
        options: ['New build', 'Fit-out', 'Alteration or addition', 'Change of use'],
      },
      { id: 'floorArea', label: 'Approximate floor area', kind: 'text', placeholder: 'e.g. 250 m²' },
      { id: 'occupants', label: 'Expected staff or occupants', kind: 'text', placeholder: 'e.g. 12 staff' },
      { id: 'carParks', label: 'Car parks required', kind: 'text', placeholder: 'e.g. 8' },
      { id: 'siteStatus', label: 'Site status', kind: 'select', options: ['Owned', 'Leased', 'Under negotiation'] },
    ],
  },
  {
    label: 'Other',
    questions: [
      {
        id: 'services',
        label: 'Service needed',
        kind: 'multi',
        options: [
          'Townhouses or units',
          'Land division',
          'Granny flat',
          'Shed',
          'Pergola or deck',
          'As-built drawings',
          'Council or planning drawings',
        ],
      },
      {
        id: 'dwellings',
        label: 'Number of dwellings',
        kind: 'text',
        placeholder: 'e.g. 4',
        showWhen: { id: 'services', includes: 'Townhouses or units' },
      },
    ],
  },
];

export function getProjectType(label: string): ProjectTypeConfig | undefined {
  return PROJECT_TYPES.find((type) => type.label === label);
}

export function isQuestionVisible(
  question: ProjectQuestion,
  answers: ProjectAnswers
): boolean {
  if (!question.showWhen) return true;
  const answer = answers[question.showWhen.id];
  return Array.isArray(answer)
    ? answer.includes(question.showWhen.includes)
    : answer === question.showWhen.includes;
}

/**
 * Turns submitted answers into "Label: answer" lines. Input is untrusted:
 * unknown questions and options that are not on the list are dropped.
 */
export function formatProjectAnswers(
  projectType: string,
  rawAnswers: unknown,
  sanitizeText: (value: unknown, maxLen: number) => string
): string {
  const config = getProjectType(projectType);
  if (!config || !rawAnswers || typeof rawAnswers !== 'object') return '';
  const answers = rawAnswers as ProjectAnswers;

  const lines: string[] = [];
  for (const question of config.questions) {
    if (!isQuestionVisible(question, answers)) continue;
    const raw: unknown = answers[question.id];
    let value = '';
    if (question.kind === 'text') {
      value = typeof raw === 'string' ? sanitizeText(raw, MAX_TEXT_ANSWER_LENGTH) : '';
    } else if (question.kind === 'multi') {
      value = Array.isArray(raw)
        ? question.options.filter((option) => raw.includes(option)).join(', ')
        : '';
    } else if (typeof raw === 'string' && question.options.includes(raw)) {
      value = raw;
    }
    if (value) lines.push(`${question.label.replace(/\?$/, '')}: ${value}`);
  }
  return lines.join('\n');
}
