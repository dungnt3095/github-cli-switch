/** Đang ở đâu: mục của workspace, hoặc một tab của repo đang chọn. */
export type Section =
  | 'git'
  | 'notes'
  | 'pulls'
  | 'issues'
  | 'actions'
  | 'releases'
  | 'commands'
  | 'repo'
  | 'myPulls'
  | 'myIssues'
  | 'snippets'
  | 'settings';

/** Các mục chiếm cả vùng nội dung, không kèm danh sách repo. */
export const fullPage = (section: Section) =>
  section === 'settings' || section === 'snippets' || section === 'myPulls' || section === 'myIssues';
