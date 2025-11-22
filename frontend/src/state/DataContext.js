import React, { createContext, useCallback, useContext } from 'react';

const DataContext = createContext();

export function DataProvider({ children }) {
  const fetchItems = useCallback(async (page = 1, limit = 20, query = '', signal) => {
    try {
      const url = new URL('http://localhost:3001/api/items');
      url.searchParams.append('page', page);
      url.searchParams.append('limit', limit);
      if (query) url.searchParams.append('q', query);

      const res = await fetch(url, { signal });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Server responded with ${res.status}: ${text}`);
      }

      return await res.json();
    } catch (err) {
      // network errors or aborted requests
      if (err.name === 'AbortError') {
        console.log('Fetch aborted');
        return null;
      }
      console.error('Fetch failed:', err.message);
      throw err; // let the consumer handle it
    }
  }, []);

  return (
    <DataContext.Provider value={{ fetchItems }}>
      {children}
    </DataContext.Provider>
  );
}

export const useData = () => useContext(DataContext);
