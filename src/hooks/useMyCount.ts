import { useGhList } from './useGhList';

/** Số trên thanh điều hướng và trang Của tôi dùng chung hai danh sách của tài khoản đang xem. */
export function useMyCount(login: string | null) {
  const myPulls = useGhList('myPulls', '', login);
  const myIssues = useGhList('myIssues', '', login);
  const count = (myPulls.items?.length ?? 0) + (myIssues.items?.length ?? 0);
  const reload = () => {
    myPulls.reload();
    myIssues.reload();
  };
  return { myPulls, myIssues, count, reload };
}
