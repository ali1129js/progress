import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { App } from './App';
import { data } from './schema';

afterEach(cleanup);

function tabs(): HTMLElement[] {
  return screen.getAllByRole('tab');
}

describe('week switch follows the ARIA tabs pattern', () => {
  it('shows one tab per week, newest first, inside a labelled tablist', () => {
    render(<App />);
    expect(screen.getByRole('tablist', { name: 'ISO week' })).toBeInTheDocument();
    expect(tabs()).toHaveLength(data.weeks.length);
    const newest = data.weeks[data.weeks.length - 1];
    expect(tabs()[0]).toHaveTextContent(newest?.label ?? 'missing');
  });

  it('connects each tab to the single panel and labels the panel by the selected tab', () => {
    render(<App />);
    const panel = screen.getByRole('tabpanel');
    for (const tab of tabs()) {
      expect(tab).toHaveAttribute('aria-controls', panel.id);
      expect(tab.id).not.toBe('');
    }
    const selected = tabs().find((t) => t.getAttribute('aria-selected') === 'true');
    expect(selected).toBeDefined();
    expect(panel).toHaveAttribute('aria-labelledby', selected?.id);
    expect(panel).toHaveAccessibleName(selected?.textContent ?? 'missing');
  });

  it('wraps the week summary and the completed-cards table in the panel', () => {
    render(<App />);
    const panel = screen.getByRole('tabpanel');
    expect(panel.querySelector('table')).not.toBeNull();
    expect(panel).toHaveTextContent(/public commits\./);
  });

  it('keeps only the selected tab in the Tab order', () => {
    render(<App />);
    const stops = tabs().filter((t) => t.tabIndex === 0);
    expect(stops).toHaveLength(1);
    expect(stops[0]).toHaveAttribute('aria-selected', 'true');
    for (const t of tabs().filter((x) => x !== stops[0])) expect(t.tabIndex).toBe(-1);
  });

  it('moves, selects and focuses with the arrow keys, wrapping at both ends', () => {
    render(<App />);
    const first = tabs()[0] as HTMLElement;
    first.focus();
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(tabs()[1]).toHaveAttribute('aria-selected', 'true');
    expect(tabs()[1]).toHaveFocus();
    expect(tabs()[1]?.tabIndex).toBe(0);
    expect(tabs()[0]?.tabIndex).toBe(-1);

    fireEvent.keyDown(tabs()[1] as HTMLElement, { key: 'ArrowLeft' });
    fireEvent.keyDown(tabs()[0] as HTMLElement, { key: 'ArrowLeft' });
    const lastTab = tabs()[tabs().length - 1] as HTMLElement;
    expect(lastTab).toHaveAttribute('aria-selected', 'true');
    expect(lastTab).toHaveFocus();

    fireEvent.keyDown(lastTab, { key: 'ArrowRight' });
    expect(tabs()[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('jumps with Home and End and ignores other keys', () => {
    render(<App />);
    fireEvent.keyDown(tabs()[0] as HTMLElement, { key: 'End' });
    expect(tabs()[tabs().length - 1]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(tabs()[tabs().length - 1] as HTMLElement, { key: 'Home' });
    expect(tabs()[0]).toHaveAttribute('aria-selected', 'true');
    fireEvent.keyDown(tabs()[0] as HTMLElement, { key: 'a' });
    expect(tabs()[0]).toHaveAttribute('aria-selected', 'true');
  });

  it('changes the panel content and its label when another week is selected', () => {
    render(<App />);
    const before = screen.getByRole('tabpanel').textContent;
    fireEvent.click(tabs()[1] as HTMLElement);
    const panel = screen.getByRole('tabpanel');
    expect(panel.textContent).not.toBe(before);
    expect(panel).toHaveAttribute('aria-labelledby', tabs()[1]?.id);
  });
});
