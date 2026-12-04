# `apps/client` Refactoring Checklist

A practical checklist for refactoring `apps/client` around clean component architecture, thin pages, component-owned data, DRY, and the conventions in `.agents/skills/coding-standards-client/SKILL.md`.

---

## 1. Thin Pages (`app/**/page.tsx`)

Pages should only handle route params, page-level layout/headings, and composing feature components—matching the pattern already used in `app/(settings)/settings/profile/page.tsx`.

- [x] **Remove data fetching, permission hooks, and inline sub-components from pages:**
  - [x] `app/(app)/w/[workspaceId]/page.tsx`: Extract board grid, `CreateBoardForm` trigger, empty state, and `BoardCardSkeleton` grid into a feature component (`components/board/BoardsList.tsx`).
  - [x] `app/(app)/w/[workspaceId]/b/[boardId]/page.tsx`: Extract `useBoard`, `useWorkspacePermission`, `BoardPageSkeleton`, section list, and empty state into a feature component (`components/board/BoardView.tsx`).
  - [x] `app/(app)/w/[workspaceId]/settings/page.tsx`: Extract `useWorkspaces`, `useDeleteWorkspace`, `useWorkspacePermission`, and the workspace header/delete confirmation into `components/workspace/WorkspaceSettings.tsx`, leaving the page as a thin layout shell.
  - [x] `app/(settings)/settings/invitations/page.tsx`: Move `InvitationActions`, `useWorkspaceInvitations`, and the list/skeleton rendering into `components/workspace/InvitationsList.tsx`.
  - [x] `app/(settings)/settings/memberships/page.tsx`: Move `LeaveWorkspaceButton`, `useWorkspaces`, and the list/skeleton rendering into `components/workspace/MembershipsList.tsx`.
- [x] **Standardize page/error/layout exports:**
  - [x] Ensure all `page.tsx`, `layout.tsx`, and `error.tsx` files use the standard default export names (`RoutePage`, `RouteLayout`, `RouteError`)—renamed `WorkspaceIdError` (`app/(app)/w/[workspaceId]/error.tsx`) and `SettingsError` (`app/(settings)/settings/error.tsx`) to `RouteError`.

---

## 2. Components Own Their Data

Feature components should fetch the data and permissions they need directly via TanStack Query hooks (relying on TanStack Query's shared cache for deduplication) rather than receiving them as drilled props from pages or parent lists.

- [x] **Move query hooks from pages into feature components:**
  - [x] `BoardsList` owns `useWorkspaceBoards(workspaceId)` and `useWorkspacePermission(workspaceId, "board:create")`.
  - [x] `BoardView` owns `useBoard(workspaceId, boardId)` and `useWorkspacePermission(workspaceId, "section:create")`.
  - [x] `InvitationsList` owns `useWorkspaceInvitations()` and `InvitationActions` owns `useProcessWorkspaceInvitation()`.
  - [x] `MembershipsList` owns `useWorkspaces()` and `LeaveWorkspaceButton` owns `useWorkspacePermission` + `useLeaveWorkspace()`.
- [x] **Colocate permission checks with the actions that use them:**
  - [x] `components/workspace/UserActionsMenu.tsx`: Call `useWorkspacePermission(workspaceId, "user:change-role")` and `useWorkspacePermission(workspaceId, "workspace:transfer")` inside `UserActionsMenu` instead of requiring `UsersList` to pass `canChangeRole` and `canTransfer` as props.
- [x] **Add proper loading state for workspace settings:**
  - [x] `components/workspace/WorkspaceSettings.tsx` handles `isPending` explicitly with `WorkspaceSettingsSkeleton` and `isError && !workspaces` with an error throw.

---

## 3. Component Organization & Dead Code Cleanup

Keep components grouped by domain, split oversized files, and remove unused code.

- [x] **Remove dead / superseded components:**
  - [x] Delete `components/workspace/ChangeRole.tsx`, `components/workspace/RemoveUser.tsx`, and `components/workspace/TransferOwnership.tsx` (superseded by `components/workspace/UserActionsMenu.tsx` and currently unreferenced).
- [x] **Remove unused imports:**
  - [x] Remove unused `SidebarMenuSkeleton` import in `components/user/UserProfileMenu.tsx`.
- [x] **Fix file & folder placement / naming:**
  - [x] `components/navigation/WorkspaceBoard.tsx` moved/renamed to `components/navigation/appsidebar/WorkspaceBoards.tsx` for consistency with `WorkspaceSwitcher.tsx` and `LogoNameTrigger.tsx`.
  - [x] Standardize `skeletons/` placement across domains (see Section 4).
- [x] **Split large multi-responsibility components:**
  - [x] `components/workspace/UsersList.tsx`: Split into `UserIdentityCell.tsx`, `UsersTable.tsx`, `UsersMobileCards.tsx`, and `skeletons/UsersListSkeleton.tsx`.
  - [x] `components/user/forms/UpdateUserForm.tsx`: Extracted `components/user/skeletons/UpdateUserFormSkeleton.tsx`.
  - [x] `components/workspace/UserActionsMenu.tsx`: Consolidated action config across desktop/mobile triggers.
- [x] **Simplify over-flexible component props:**
  - [x] `components/board/cards/BoardCard.tsx`: Narrowed `BoardCardProps` to require `board: BoardItem` (plus optional `className` / `workspaceId`).

---

## 4. DRY (Don't Repeat Yourself)

Eliminate duplicated UI blocks, skeleton patterns, error boundaries, and auth loaders.

- [x] **Unify skeleton architecture & placement:**
  - [x] Standardized on `<domain>/skeletons/*Skeleton.tsx` components and migrated all inline `isPending` skeleton JSX out of:
    - `components/board/skeletons/BoardViewSkeleton.tsx` (from `app/(app)/w/[workspaceId]/b/[boardId]/page.tsx`)
    - `components/workspace/skeletons/SettingsListSkeleton.tsx` (from `invitations/page.tsx` & `memberships/page.tsx`)
    - `components/workspace/skeletons/WorkspaceSettingsSkeleton.tsx`
    - `components/navigation/appsidebar/skeletons/WorkspaceBoardsSkeleton.tsx` (from `WorkspaceBoards.tsx`)
    - `components/user/skeletons/UserProfileMenuSkeleton.tsx` (from `UserProfileMenu.tsx`)
    - `components/user/skeletons/UpdateUserFormSkeleton.tsx` (from `UpdateUserForm.tsx`)
    - `components/workspace/skeletons/UsersListSkeleton.tsx` (from `UsersList.tsx`)
- [x] **Deduplicate `UsersList.tsx` desktop & mobile rendering:**
  - [x] Extracted shared `components/workspace/UserIdentityCell.tsx`.
- [x] **Deduplicate `UserActionsMenu.tsx` desktop & mobile menus:**
  - [x] Extracted shared `actions` config array driving both desktop `DropdownMenu` and mobile `Button`s.
- [x] **Deduplicate route error boundaries:**
  - [x] Extracted `components/common/RouteErrorFallback.tsx` and rendered it from both `app/(app)/w/[workspaceId]/error.tsx` and `app/(settings)/settings/error.tsx`.
- [x] **Deduplicate auth route-guard loader:**
  - [x] Extracted `components/common/FullPageLoader.tsx` and used it in both `GuestRoute.tsx` and `ProtectedRoute.tsx`.

---

## 5. Additional Engineering & Code Quality Principles

- [x] **Consistent Query Error Handling:**
  - [x] Standardized `if (isError && !data) throw error;` in `UsersList.tsx` and all extracted feature components.
- [ ] **Consistent Function & Export Style (`coding-standards-client`):**
  - [x] Converted modified/created pages and components (`BoardCardSkeleton`, `GuestRoute`, `ProtectedRoute`, `RoutePage`, `RouteError`, `UserActionsMenu`, etc.) to arrow functions.
  - [ ] Remaining untouched files with `function` declarations (`WorkspaceSwitcher.tsx`, `UpdateWorkspaceForm.tsx`, etc.) can be converted opportunistically when touched.
- [x] **Type Safety:**
  - [x] Simplified `BoardCardProps` to require `board: BoardItem`.
