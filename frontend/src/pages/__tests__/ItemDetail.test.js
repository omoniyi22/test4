import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ItemDetail from '../components/ItemDetail';
import { BrowserRouter, MemoryRouter, Route, Routes } from 'react-router-dom';
import { rest } from 'msw';
import { setupServer } from 'msw/node';

const mockItem = { id: 1, name: 'Item 1', category: 'Electronics', price: 100 };

const server = setupServer(
  rest.get('http://localhost:3001/api/items/1', (req, res, ctx) => {
    return res(ctx.json(mockItem));
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

test('renders item details', async () => {
  render(
    <MemoryRouter initialEntries={['/items/1']}>
      <Routes>
        <Route path="/items/:id" element={<ItemDetail />} />
      </Routes>
    </MemoryRouter>
  );

  expect(screen.getByText(/loading/i)).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.getByText(mockItem.name)).toBeInTheDocument();
    expect(screen.getByText(/electronics/i)).toBeInTheDocument();
    expect(screen.getByText(/\$100/i)).toBeInTheDocument();
  });
});

test('shows error if item not found', async () => {
  server.use(
    rest.get('http://localhost:3001/api/items/1', (req, res, ctx) => res(ctx.status(404)))
  );

  render(
    <MemoryRouter initialEntries={['/items/1']}>
      <Routes>
        <Route path="/items/:id" element={<ItemDetail />} />
      </Routes>
    </MemoryRouter>
  );

  await waitFor(() => {
    expect(screen.getByText(/item not found/i)).toBeInTheDocument();
  });
});
