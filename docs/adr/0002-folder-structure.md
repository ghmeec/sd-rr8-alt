# 0002: routes → features → shared

Status: Accepted
Decision: Routes are thin (wire URL → feature). Features own a business area and expose a public
index.ts. Shared has no business logic. Imports only point "down"; features never import each other.
Consequences: features can be owned/tested/deleted as units; URL structure is cheap to change.
