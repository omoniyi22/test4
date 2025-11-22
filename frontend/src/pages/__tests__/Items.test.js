import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Items from '../components/Items';
import { BrowserRouter } from 'react-router-dom';
import { rest } from 'msw';
import { setupServer } from 'msw/node';

const mockItems = [
  { id: 1, name: 'Item 1', category: 'Electronics', price: 100 },
  { id: 2, name: 'Item 2', category: 'Furniture', price: 200 }
];

const server = setupServer(
  rest.get('http://localhost:3001/api/items', (req, res, ctx) => {
    return res(ctx.json({ items: mockItems, total: 2 }));
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

test('renders items list and pagination', async () => {
  render(
    <BrowserRouter>
      <Items />
    </BrowserRouter>
  );

  expect(screen.getByText(/loading/i)).toBeInTheDocument();

  await waitFor(() => {
    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  // Check pagination
  expect(screen.getByText(/page 1 \/ 1/i)).toBeInTheDocument();
});

test('search filters items', async () => {
  render(
    <BrowserRouter>
      <Items />
    </BrowserRouter>
  );

  await waitFor(() => screen.getByText('Item 1'));

  const searchInput = screen.getByPlaceholderText(/search this page/i);
  fireEvent.change(searchInput, { target: { value: 'Item 2' } });

  expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
  expect(screen.getByText('Item 2')).toBeInTheDocument();
});

test('handles server error', async () => {
  server.use(
    rest.get('http://localhost:3001/api/items', (req, res, ctx) => {
      return res(ctx.status(500));
    })
  );

  render(
    <BrowserRouter>
      <Items />
    </BrowserRouter>
  );

  await waitFor(() => {
    expect(screen.getByText(/failed to fetch/i)).toBeInTheDocument();
  });
});
