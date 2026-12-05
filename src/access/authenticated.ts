type AuthenticatedArgs = {
  req: {
    user?: unknown | null
  }
}

export const authenticated = ({ req: { user } }: AuthenticatedArgs): boolean => {
  return Boolean(user)
}
