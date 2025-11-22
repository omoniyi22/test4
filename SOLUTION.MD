

### Solution Summary

#### Backend

The backend is designed for simplicity and performance, using a JSON file for data storage. All file operations are handled asynchronously with `fs.promises` to prevent blocking the event loop. To avoid redundant calculations, the `/api/stats` endpoint caches its results and only recomputes them when the underlying data file is modified. Robust error handling is implemented, utilizing Express middleware to catch issues and return appropriate HTTP status codes, such as 400 for validation errors and 404 for missing resources. While this file-based approach is efficient for development and small datasets, it's acknowledged that a database would be a better fit for a production environment with larger data volumes.

#### Frontend

The frontend application is built for a responsive and efficient user experience. The main `Items` component uses server-side pagination and search to manage data loads, and it employs `@tanstack/react-virtual` to seamlessly render large lists by only displaying visible items. State is managed optimally with React hooks like `useState`, `useMemo`, and `useCallback` to minimize unnecessary re-renders. The `ItemDetail` component includes an abortable fetch to prevent memory leaks, and a `DataProvider` centralizes the data-fetching logic. The UI is styled with Chakra UI, ensuring a consistent and responsive design with clear loading and error states. A key trade-off is that the current client-side search is limited to the currently fetched page of items.