import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AppRoutes } from '../App';
import { AuthProvider } from '../context/AuthContext';
import * as authService from '../services/authService';
import * as matchService from '../services/matchService';
import * as exchangeService from '../services/exchangeService';
import * as sessionService from '../services/sessionService';

vi.mock('../services/authService');
vi.mock('../services/matchService');
vi.mock('../services/exchangeService');
vi.mock('../services/sessionService');

function renderApp(initialEntries = ['/']) {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={initialEntries}>
        <AppRoutes />
      </MemoryRouter>
    </AuthProvider>
  );
}

describe('Frontend Authentication & Protected Routes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    authService.getCurrentUser.mockRejectedValue(new Error('Unauthenticated'));
    matchService.getMatches.mockResolvedValue({ matches: [], pagination: { total: 0 } });
    exchangeService.listExchangeRequests.mockResolvedValue([]);
    sessionService.listSessions.mockResolvedValue([]);
  });

  it('redirects unauthenticated users from protected /dashboard to /login', async () => {
    renderApp(['/dashboard']);
    expect(await screen.findByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('validates and submits the registration form and handles server errors', async () => {
    const user = userEvent.setup();
    authService.registerUser.mockRejectedValueOnce({ userMessage: 'Email already exists.' });

    renderApp(['/register']);
    await screen.findByRole('heading', { name: /create your skillswap account/i });

    await user.type(screen.getByLabelText(/full name/i), 'Maya Sharma');
    await user.type(screen.getByLabelText(/email address/i), 'maya@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Password123');
    await user.type(screen.getByLabelText(/confirm password/i), 'Password123');
    await user.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email already exists.');

    authService.registerUser.mockResolvedValueOnce({
      _id: 'u1',
      fullName: 'Maya Sharma',
      email: 'maya@example.com',
      onboardingCompleted: false,
      skillsOffered: [],
      skillsWanted: [],
    });

    await user.click(screen.getByRole('button', { name: /create account/i }));
    expect(
      await screen.findByRole('heading', { name: /complete your skillswap onboarding/i })
    ).toBeInTheDocument();
  });

  it('validates and submits the login form and displays error messages on failure', async () => {
    const user = userEvent.setup();
    authService.loginUser.mockRejectedValueOnce({ userMessage: 'Invalid email or password.' });

    renderApp(['/login']);
    await screen.findByRole('heading', { name: /welcome back/i });

    await user.type(screen.getByLabelText(/email address/i), 'maya@example.com');
    await user.type(screen.getByLabelText(/password/i), 'WrongPass1');
    await user.click(screen.getByRole('button', { name: /sign in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');

    authService.loginUser.mockResolvedValueOnce({
      _id: 'u1',
      fullName: 'Maya Sharma',
      email: 'maya@example.com',
      onboardingCompleted: true,
      skillsOffered: [{ _id: 's1', skillName: 'Python Programming', canonicalSlug: 'python-programming' }],
      skillsWanted: [{ _id: 's2', skillName: 'Graphic Design', canonicalSlug: 'graphic-design' }],
      reputation: { averageRating: 0, reviewCount: 0 },
    });

    await user.click(screen.getByRole('button', { name: /sign in/i }));
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: /welcome back, maya sharma/i })).toBeInTheDocument();
    });
  });
});
