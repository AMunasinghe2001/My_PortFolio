import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import App from './App';
import { AuthProvider } from './context/AuthContext';

vi.mock('./api/axios', () => ({
  __esModule: true,
  default: {
    get: () => Promise.resolve({ data: {} }),
    post: () => Promise.resolve({ data: {} }),
    put: () => Promise.resolve({ data: {} }),
  },
}));
vi.mock('./Components/Project/MarkdownRenderer', () => ({ default: () => null }));
vi.mock('./Components/PublicSite', () => ({ default: () => <h1>Anushanga Munasinghe</h1> }));

describe('App', () => {
  it('renders the public portfolio home page', () => {
    render(<MemoryRouter initialEntries={['/']}><AuthProvider><App /></AuthProvider></MemoryRouter>);
    expect(screen.getByRole('heading', { name: /anushanga munasinghe/i })).toBeDefined();
  });
});
