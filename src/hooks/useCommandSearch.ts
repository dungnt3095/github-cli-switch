import { useState } from 'react';

export function useCommandSearch() {
  const [search, setSearch] = useState('');
  return { search, setSearch, query: search.trim().toLowerCase() };
}
