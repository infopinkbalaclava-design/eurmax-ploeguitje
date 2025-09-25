# Work Shift Manager

This is a web application for managing work shifts, teams, and schedules, built with React, Vite, and Firebase.

## Features


## Tech Stack


## Getting Started

### Prerequisites


### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd work-shift-manager
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Duplicate the provided sample environment file and adjust it with your Firebase values (or copy the values from your Firebase console):
  ```bash
  cp .env.local.example .env.local
  ```

  `src/firebase/init.ts` reads the following variables:

  ```
  VITE_FIREBASE_API_KEY=your-api-key
  VITE_FIREBASE_AUTH_DOMAIN=your-auth-domain
  VITE_FIREBASE_DATABASE_URL=your-database-url
  VITE_FIREBASE_PROJECT_ID=your-project-id
  VITE_FIREBASE_STORAGE_BUCKET=your-storage-bucket
  VITE_FIREBASE_MESSAGING_SENDER_ID=your-messaging-sender-id
  VITE_FIREBASE_APP_ID=your-app-id
  VITE_ADMIN_EMAIL=admin@example.com
  VITE_ADMIN_PASSWORD=super-secure-password
  ```

  The `.env.local.example` file ships with placeholder values—replace every field with the credentials from your own Firebase project before running the app. Never commit the populated `.env.local` file.

4. Place your Firebase Admin service account JSON (downloaded from **Project Settings → Service accounts → Generate new private key**) at `public/euramax-ploeguitje-app-firebase-adminsdk-fbsvc-42f162e6c3.json`. The scripts in `scripts/admin.ts` expect the credential file at that location when seeding users or running admin utilities.

### Seeding the Head Admin

To create the initial Head Admin user, run the following command:

```bash
npx ts-node scripts/seedAdmin.ts
```

### Running the Development Server

```bash
npm run dev
```

### Data Migration

To import existing data from a JSON file, use the migration script:

```bash
npx ts-node scripts/migrateExistingData.ts path/to/your/data.json
```

The JSON file should have the following structure:

```json
{
  "teams": [
    { "name": "Team A", "description": "First team" }
  ],
  "users": [
    { "email": "user@example.com", "displayName": "Test User", "teamAdmins": ["teamId1"] }
  ],
  "shifts": [
    { "teamId": "teamId1", "startAt": 1672531200000, "endAt": 1672560000000 }
  ]
}

## Navigation & Auth Gating (Updated)

The application uses an internal view state plus a smart navigation tracker (`useNavigationTracker`). Recent enhancements:

- Authenticated users are automatically redirected from the base `/` (home) to the `dashboard` view.
- Home resolution now returns `/dashboard` for authenticated users and `/` for guests (replacing prior `/team-overview` default).
- Dutch label semantics added:
  - Button text `ga terug` maps to a standard back action.
  - Button text `ga terug naar homepage` is interpreted as an explicit home navigation trigger.
- `SmartNavigationBar` inspects `customBackText` to decide whether to render a back or home action if the Dutch phrase is used.

### Accessibility

Vote buttons and submission interactions now include ARIA labels. Navigation groups declare `aria-label` and rank indicators provide `aria-label` (e.g., `Rang 1`). A utility `layout.css` introduces structural classes replacing large inline style blocks, improving maintainability and reducing cognitive load.

## Responsive Design Additions

New stylesheet `src/styles/layout.css` establishes:
- Stack utilities (`.stack-sm`, etc.)
- Submission list structural classes (`.submission-list`, `.submission-item-row`, `.chip-btn`)
- Accessible utility `.visually-hidden`

Benefits:
- Reduced inline style duplication
- Clearer mobile adaptations (flex wrapping + smaller gaps under 600px)
- Easier future migrations to a design system (tokens already live in `responsive-global.css`)

## Testing

Added Playwright spec: `tests/navigation-auth.spec.js` covering:
1. Guest stays on home (no dashboard redirect).
2. Logged-in cookie simulation triggers dashboard redirect.
3. Dutch home-back label semantics (skips gracefully if label not present in current UI state).
4. Presence of accessible labels on vote buttons.

Run selectively:
```
npm run test -- tests/navigation-auth.spec.js
```

If tests require a running dev server, start it first:
```
npm run dev
```

## Future Improvements

- Introduce a URL router (`react-router`) to align browser history with internal view state.
- Extract ranking & grouping logic in `App.jsx` to a pure utility module with unit tests.
- Expand accessibility audit (focus outlines, color contrast validation).
```
