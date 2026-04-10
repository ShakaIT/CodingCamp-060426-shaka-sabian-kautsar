# Requirements Document

## Introduction

To-Do List Life Dashboard adalah aplikasi web single-page berbasis HTML, CSS, dan Vanilla JavaScript yang berjalan sepenuhnya di browser. Aplikasi ini menggabungkan greeting personal, focus timer, manajemen tugas, dan quick links dalam satu antarmuka minimalis. Semua data disimpan secara client-side menggunakan Browser Local Storage API.

## Glossary

- **Dashboard**: Antarmuka utama aplikasi yang menampilkan semua widget sekaligus
- **Task**: Item tugas yang dapat ditambahkan, diedit, ditandai selesai, atau dihapus
- **Timer**: Komponen focus timer berbasis Pomodoro 25 menit
- **QuickLink**: Tautan ke website favorit yang tersimpan di Local Storage
- **LocalStorage**: Browser Local Storage API untuk persistensi data client-side
- **Theme**: Skema warna antarmuka (light atau dark mode)
- **Greeting**: Pesan salam yang menampilkan nama pengguna, waktu, dan tanggal

## Requirements

### Requirement 1: Greeting & Waktu

**User Story:** As a user, I want to see a personalized greeting with the current time and date, so that I feel welcomed and oriented when opening the dashboard.

#### Acceptance Criteria

1. THE Dashboard SHALL display the current time in HH:MM format, updated every second.
2. THE Dashboard SHALL display the current date in a human-readable format (e.g., "Senin, 14 Juli 2025").
3. WHEN the current hour is between 05:00 and 11:59, THE Dashboard SHALL display the greeting "Good Morning".
4. WHEN the current hour is between 12:00 and 17:59, THE Dashboard SHALL display the greeting "Good Afternoon".
5. WHEN the current hour is between 18:00 and 04:59, THE Dashboard SHALL display the greeting "Good Evening".
6. WHEN a user enters their name and saves it, THE Dashboard SHALL display the greeting with the user's name (e.g., "Good Morning, [name]").
7. WHEN a user saves their name, THE Dashboard SHALL persist the name in LocalStorage so it is restored on page reload.

### Requirement 2: Focus Timer

**User Story:** As a user, I want a 25-minute focus timer, so that I can manage my work sessions using the Pomodoro technique.

#### Acceptance Criteria

1. THE Timer SHALL initialize with a countdown of 25 minutes (25:00).
2. WHEN the Start button is clicked, THE Timer SHALL begin counting down one second at a time.
3. WHEN the Stop button is clicked while the Timer is running, THE Timer SHALL pause the countdown.
4. WHEN the Reset button is clicked, THE Timer SHALL reset the countdown to 25:00 and stop any active countdown.
5. WHEN the countdown reaches 00:00, THE Timer SHALL stop automatically and display a visual or audio notification.
6. WHILE the Timer is running, THE Timer SHALL disable the Start button to prevent duplicate intervals.

### Requirement 3: To-Do List

**User Story:** As a user, I want to manage a list of tasks with full CRUD operations, so that I can track what I need to accomplish.

#### Acceptance Criteria

1. WHEN a user submits a non-empty task name, THE TaskManager SHALL add the task to the list and persist it in LocalStorage.
2. IF a user submits a task name that already exists in the list (case-insensitive), THEN THE TaskManager SHALL reject the submission and display a duplicate warning message.
3. WHEN a user clicks the complete button on a task, THE TaskManager SHALL toggle the task's done status and update the visual style accordingly.
4. WHEN a user clicks the edit button on a task, THE TaskManager SHALL allow inline editing of the task name.
5. WHEN a user confirms an edit with a non-empty name, THE TaskManager SHALL update the task name and persist the change in LocalStorage.
6. WHEN a user clicks the delete button on a task, THE TaskManager SHALL remove the task from the list and update LocalStorage.
7. THE TaskManager SHALL persist all tasks in LocalStorage so the list is restored on page reload.

### Requirement 4: Quick Links

**User Story:** As a user, I want to save and access my favorite website links, so that I can quickly navigate to frequently used sites.

#### Acceptance Criteria

1. WHEN a user submits a valid URL and label, THE QuickLinkManager SHALL add the link to the quick links panel and persist it in LocalStorage.
2. WHEN a user clicks a quick link, THE Dashboard SHALL open the URL in a new browser tab.
3. WHEN a user clicks the delete button on a quick link, THE QuickLinkManager SHALL remove the link and update LocalStorage.
4. THE QuickLinkManager SHALL persist all links in LocalStorage so they are restored on page reload.

### Requirement 5: Light/Dark Mode

**User Story:** As a user, I want to switch between light and dark themes, so that I can use the dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

1. WHEN a user clicks the theme toggle button, THE Dashboard SHALL switch between light mode and dark mode.
2. WHEN the theme is changed, THE Dashboard SHALL persist the selected theme in LocalStorage.
3. WHEN the page is loaded, THE Dashboard SHALL restore the previously saved theme from LocalStorage.
4. THE Dashboard SHALL apply the theme to all visible components simultaneously without page reload.
