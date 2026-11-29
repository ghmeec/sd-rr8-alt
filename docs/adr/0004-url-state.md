# 0004: The URL is the source of truth for list state (nuqs)

Status: Accepted
Decision: Shared nuqs parsers in features/products; loaders parse with createLoader, components use
useQueryStates (shallow:false). Human-friendly URL keys mapped to API params in the API layer.
Search and category are mutually exclusive (DummyJSON can't combine them).
Revisit: when the backend supports search within a category.
