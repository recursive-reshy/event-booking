// Where to go back to after signing in; the gate puts it in the navigation state.
export const returnPath = ( state: unknown ): string => {
  const from = ( state as { from?: unknown } | null )?.from
  return typeof from === 'string' ? from : '/'
}
