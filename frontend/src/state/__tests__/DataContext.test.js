import React from 'react';
import { renderHook, act } from '@testing-library/react-hooks';
import { DataProvider, useData } from '../DataContext';

// Mock fetch globally
global.fetch = jest.fn();

describe('DataContext', () => {
  beforeEach(() => {
    fetch.mockClear();
  });

  test('fetchItems returns data when fetch succeeds', async () => {
    const mockResponse = { items: [{ id: 1, name: 'Test Item' }], total: 1 };
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    const wrapper = ({ children }) => <DataProvider>{children}</DataProvider>;
    const { result } = renderHook(() => useData(), { wrapper });

    let data;
    await act(async () => {
      data = await result.current.fetchItems(1, 20, '');
    });

    expect(data).toEqual(mockResponse);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/api/items?page=1&limit=20'),
      expect.any(Object)
    );
  });

  test('fetchItems throws error on server error', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 500,
      text: async () => 'Internal Server Error',
    });

    const wrapper = ({ children }) => <DataProvider>{children}</DataProvider>;
    const { result } = renderHook(() => useData(), { wrapper });

    await expect(result.current.fetchItems()).rejects.toThrow(
      /Server responded with 500/
    );
  });

  test('fetchItems returns null on AbortError', async () => {
    const abortError = new Error('Aborted');
    abortError.name = 'AbortError';
    fetch.mockRejectedValueOnce(abortError);

    const wrapper = ({ children }) => <DataProvider>{children}</DataProvider>;
    const { result } = renderHook(() => useData(), { wrapper });

    const data = await result.current.fetchItems();
    expect(data).toBeNull();
  });
});
