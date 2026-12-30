export type PolicySection = {
  readonly id: string
  readonly title: string
  readonly body: string
  readonly points?: readonly string[]
}

export type PolicyDocument = {
  readonly title: string
  readonly description: string
  /** The day the text last changed, as `YYYY-MM-DD`. */
  readonly updatedOn: string
  /** What someone who reads nothing else should know. */
  readonly summary: readonly string[]
  readonly sections: readonly PolicySection[]
}
