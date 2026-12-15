# Issue Rules

**Roles:** 👑 Owner · 🛡️ Admin · 👤 Member

## Summary

| Action              | 👤 Member       | 🛡️ Admin / 👑 Owner |
| ------------------- | --------------- | ------------------- |
| Create (any column) | ✅              | ✅                  |
| Move (same board)   | ✅              | ✅                  |
| Update              | own issues only | ✅ any              |
| Delete              | own issues only | ✅ any              |
| Assign / unassign   | see below       | ✅ anyone           |

## Create

- Any member, in any column. Creator comes from the logged-in user.
- Optional assignee, who must be an accepted workspace member.
- No assignee means the card is unassigned and shows a badge.

## Update and delete

- Admins and owners: any issue.
- Members: only issues they created.
- Update never changes the assignee. That only happens through the assignment endpoint.

## Move

- Any workspace member.
- The target section must be on the **same board** as the issue, and that board must belong to the workspace.
- Only section and position change. Moving never assigns the card.

## Assign

`POST /issues/:issueId/assignment` with `{ action: "assign" | "unassign", assignToId }`

| Scenario                                   | 👤 Member                      | 🛡️ Admin / 👑 Owner |
| ------------------------------------------ | ------------------------------ | ------------------- |
| Assign an unassigned card to self          | ✅                             | ✅                  |
| Assign to someone else                     | if creator or current assignee | ✅                  |
| Assign a card held by someone else to self | only if creator                | ✅                  |
| Unassign self                              | ✅                             | ✅                  |
| Unassign someone else                      | ❌                             | ✅                  |

- The assignee must be an accepted member of the workspace, any role.
- Assigning the current assignee again, or unassigning an unassigned card, is a no-op.

```typescript
"assign:self-takeover": { owner: "any", admin: "any", member: ["creator"] },
```
