// UI visibility only, based on the published dependencies and persisted answers.
// Percentages, acceptance of answers and completion remain exclusively server decisions.
export function stepAvailability(steps, executionState) {
  const answers = executionState.answers;
  const reachable = {};
  for (const step of steps) {
    const conditions = step.requires.map((dependency) => {
      if (reachable[dependency.step_id] === false) return false;
      const answer = answers[dependency.step_id];
      if (reachable[dependency.step_id] !== true || !answer) return null;
      return dependency.option_id == null || answer.option_id === dependency.option_id;
    });
    reachable[step.id] = conditions.includes(false) ? false : conditions.includes(null) ? null : true;
  }
  let earlierRequiredPending = false;
  return steps.map((step) => {
    const available = reachable[step.id] === true && !earlierRequiredPending;
    if (step.required && reachable[step.id] !== false && !answers[step.id]) earlierRequiredPending = true;
    return { step, reachable: reachable[step.id], available };
  });
}

// Re-display only feedback authored in the API content for an already persisted answer.
// No grading, generated feedback or evaluation of free text occurs here.
export function savedStepFeedback(step, answer) {
  if (!answer) return [];
  const selected = step.options.find((option) => option.id === answer.option_id);
  return [step.feedback, selected?.feedback].filter(Boolean);
}
