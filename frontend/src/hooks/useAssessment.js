import { createContext, useContext } from 'react';

export const AssessmentContext = createContext(null);

export function useAssessment() {
  const context = useContext(AssessmentContext);
  if (!context) throw new Error('useAssessment precisa estar dentro de AssessmentProvider');
  return context;
}
