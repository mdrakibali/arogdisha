let waiting = ""

/**
 * Carries the problem typed on the home page to the assistant page in memory.
 * It must not travel in the address, where logs and browser history keep it.
 */
export function passProblem(problem: string) {
  waiting = problem
}

export function takeProblem() {
  const problem = waiting
  waiting = ""
  return problem
}
