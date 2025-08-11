import { render, screen } from '@testing-library/react';
import App from './App';

test('renders concept2 monitor', () => {
  render(<App />);
  const titleElement = screen.getByText(/Concept2 PM5/i);
  expect(titleElement).toBeInTheDocument();
});
