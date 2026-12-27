'use client';

import { createContext, createElement, useContext, useMemo } from 'react';
import type { ReactNode } from 'react';

/**
 * Built-in labels that have no prop of their own (close buttons, month
 * navigation, "No matches", and so on). Defaults are English. Wrap your app in
 * `MessagesProvider` to translate them. Strings you can already pass as props
 * (label, placeholder, title) are not listed here.
 */
export interface Messages {
  dismiss: string;
  closeDialog: string;
  noMatches: string;
  noMatchesTitle: string;
  options: string;
  remove: (name: string) => string;
  clearSearch: string;
  clearSelection: string;
  matches: string;
  nothingFoundFor: (query: string) => string;
  decrease: string;
  increase: string;
  // Date, range and time pickers
  chooseDate: string;
  chooseDateRange: string;
  chooseTime: string;
  clearDate: string;
  clearRange: string;
  clearTime: string;
  previousMonth: string;
  nextMonth: string;
  chooseMonth: string;
  previousYear: string;
  nextYear: string;
  chooseYear: string;
  previousYears: string;
  nextYears: string;
  monthsOf: (year: number) => string;
  yearsRange: (from: number, to: number) => string;
  yearLabel: (year: number) => string;
  pickFirstDay: string;
  pickLastDay: string;
  hour: string;
  selectAllRows: string;
  otpDigit: (n: number, count: number) => string;
  ratingValue: (n: number, max: number) => string;
  selectRow: string;
  minute: string;
  // Carousel, pagination, navigation
  previousSlide: string;
  nextSlide: string;
  goToSlide: (n: number) => string;
  slideOf: (n: number, count: number) => string;
  pagination: string;
  page: (n: number | string) => string;
  breadcrumb: string;
  notifications: string;
  expand: string;
  collapse: string;
  // Viewers
  filterLogs: string;
  clearLogs: string;
  logs: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  // Sortable list
  reorder: (name: string) => string;
  sortGrabbed: (name: string, pos: number, count: number) => string;
  sortMoved: (name: string, pos: number, count: number) => string;
  sortDropped: (name: string, pos: number, count: number) => string;
  sortCancelled: (name: string) => string;
  boardGrabbed: (name: string, column: string, pos: number, count: number) => string;
  boardMoved: (name: string, column: string, pos: number, count: number) => string;
  boardDropped: (name: string, column: string, pos: number, count: number) => string;
  boardEmpty: string;
  // Default names of controls whose label prop is optional
  tabs: string;
  rating: string;
  slider: string;
  copy: string;
  copied: string;
  confirm: string;
  cancel: string;
  removeTag: (name: string) => string;
  addTag: string;
  prev: string;
  next: string;
}

export const defaultMessages: Messages = {
  dismiss: 'Dismiss',
  closeDialog: 'Close dialog',
  noMatches: 'No matches.',
  noMatchesTitle: 'No matches',
  options: 'Options',
  remove: (name) => `Remove ${name}`,
  clearSearch: 'Clear search',
  clearSelection: 'Clear selection',
  matches: 'Matches',
  nothingFoundFor: (query) => `Nothing found for “${query}”.`,
  decrease: 'Decrease',
  increase: 'Increase',
  chooseDate: 'Choose date',
  chooseDateRange: 'Choose date range',
  chooseTime: 'Choose time',
  clearDate: 'Clear date',
  clearRange: 'Clear range',
  clearTime: 'Clear time',
  previousMonth: 'Previous month',
  nextMonth: 'Next month',
  chooseMonth: 'Choose month',
  previousYear: 'Previous year',
  nextYear: 'Next year',
  chooseYear: 'Choose year',
  previousYears: 'Previous years',
  nextYears: 'Next years',
  monthsOf: (year) => `Months of ${year}`,
  yearsRange: (from, to) => `Years ${from} to ${to}`,
  yearLabel: (year) => `Year ${year}`,
  pickFirstDay: 'Pick the first day.',
  pickLastDay: 'Pick the last day.',
  hour: 'Hour',
  selectAllRows: 'Select all rows',
  otpDigit: (n, count) => `Digit ${n} of ${count}`,
  ratingValue: (n, max) => `${n} of ${max}`,
  selectRow: 'Select row',
  minute: 'Minute',
  previousSlide: 'Previous slide',
  nextSlide: 'Next slide',
  goToSlide: (n) => `Go to slide ${n}`,
  slideOf: (n, count) => `${n} of ${count}`,
  pagination: 'Pagination',
  page: (n) => `Page ${n}`,
  breadcrumb: 'Breadcrumb',
  notifications: 'Notifications',
  expand: 'Expand',
  collapse: 'Collapse',
  filterLogs: 'Filter logs',
  clearLogs: 'Clear logs',
  logs: 'Logs',
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  resetView: 'Reset view',
  reorder: (name) => `Reorder ${name}`,
  sortGrabbed: (name, pos, count) => `${name} grabbed, position ${pos} of ${count}. Use arrow keys to move, Space to drop, Escape to cancel.`,
  sortMoved: (name, pos, count) => `${name} moved to position ${pos} of ${count}`,
  sortDropped: (name, pos, count) => `${name} dropped at position ${pos} of ${count}`,
  sortCancelled: (name) => `${name} returned to its original position`,
  boardGrabbed: (name, column, pos, count) => `${name} grabbed in ${column}, position ${pos} of ${count}. Arrow keys move it, left and right change column, Space drops, Escape cancels.`,
  boardMoved: (name, column, pos, count) => `${name} moved to ${column}, position ${pos} of ${count}`,
  boardDropped: (name, column, pos, count) => `${name} dropped in ${column} at position ${pos} of ${count}`,
  boardEmpty: 'No items',
  tabs: 'Tabs',
  rating: 'Rating',
  slider: 'Slider',
  copy: 'Copy',
  copied: 'Copied',
  confirm: 'Confirm',
  cancel: 'Cancel',
  removeTag: (name) => `Remove ${name}`,
  addTag: 'Add a tag',
  prev: 'Prev',
  next: 'Next',
};

const MessagesContext = createContext<Messages>(defaultMessages);

export interface MessagesProviderProps {
  /** Only the entries you want to change. The rest stay English. */
  messages: Partial<Messages>;
  children: ReactNode;
}

export function MessagesProvider({ messages, children }: MessagesProviderProps) {
  const parent = useContext(MessagesContext);
  const merged = useMemo(() => ({ ...parent, ...messages }), [parent, messages]);
  return createElement(MessagesContext.Provider, { value: merged }, children);
}

/** The active messages: the defaults, or what the nearest MessagesProvider says. */
export function useMessages(): Messages {
  return useContext(MessagesContext);
}
