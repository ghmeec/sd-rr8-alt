# 0006: Route actions are the entry point for mutations; features update the cache

Status: Accepted
Decision: clientAction / useFetcher for page-bound mutations; features expose *AndCache functions
(API call + setQueryData/setQueriesData/invalidate). One zod schema shared by React Hook Form and the
action; JSON submissions; edits send only changed fields; optimistic inline edits from
fetcher.formData; absolute values, not deltas.
Note: DummyJSON doesn't persist writes, so list refetches show original data.
