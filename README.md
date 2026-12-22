<p align="center">
  <img src="assets/tutorhub-logo.png" alt="TutorHub Logo" width="130">
</p>

# TutorHub

### Campus Peer Tutoring Application

**IT313 – Mobile Programming Performance Innovative Task**

**Developer:** Angie Monte Cuarteros

## Project Description

TutorHub is a mobile application that allows students to discover, book, and attend campus peer tutoring sessions while managing their academic schedules, reminders, and personal profiles.

## Application Screenshots

| Login | Create Account | Sessions |
| :---: | :---: | :---: |
| <img src="screenshot/login.png" width="220"> | <img src="screenshot/createaccount.png" width="220"> | <img src="screenshot/session.png" width="220"> |

| Session Details | Book Session | My Bookings |
| :---: | :---: | :---: |
| <img src="screenshot/sessiondetails.png" width="220"> | <img src="screenshot/booksession.png" width="220"> | <img src="screenshot/mybooking.png" width="220"> |

| Profile |
| :---: |
| <img src="screenshot/profile.png" width="220"> |

## Application Features

- Student registration, login, and logout.
- Browse available tutoring sessions.
- Search sessions by subject or tutor.
- Filter sessions by category.
- View session details, schedules, tutors, and available seats.
- Book tutoring sessions with form validation.
- Detect overlapping tutoring schedules.
- View and manage personal bookings.
- GPS-based check-in within 200 meters of the tutoring venue.
- Schedule and cancel local reminders.
- Cancel existing bookings.
- Choose, capture, and remove profile photos.
- Restore authentication and locally saved preferences.
- Display loading, error, and empty states.

## User Interface Design

TutorHub uses a burgundy and cream color theme to provide a clean, consistent, and welcoming interface for students.

The design includes rounded cards, readable typography, navigation icons, clear form fields, and consistent action buttons.

## Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Cross-platform mobile application development |
| Expo | Development environment and native device integration |
| TypeScript | Type safety and code organization |
| React Navigation | Stack and bottom tab navigation |
| Zustand | Shared application state management |
| TanStack React Query | Server data fetching, caching, and mutations |
| Supabase | Database and student authentication |
| AsyncStorage | Local data persistence |
| Expo Image Picker | Profile photo selection and camera access |
| Expo Location | GPS location and attendance check-in |
| Expo Notifications | Local tutoring session reminders |
| Expo Vector Icons | Application and navigation icons |
| Jest | Automated testing |
| React Native Testing Library | Component and screen testing |
| EAS Build | Android APK generation |
| Git and GitHub | Version control and repository management |

## Project Structure

```text
TutorHub/
├── assets/
│   └── tutorhub-logo.png
├── screenshot/
│   ├── booksession.png
│   ├── createaccount.png
│   ├── login.png
│   ├── mybooking.png
│   ├── profile.png
│   ├── session.png
│   └── sessiondetails.png
├── src/
│   ├── __tests__/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── navigation/
│   ├── screens/
│   │   ├── BookSessionScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── MyBookingsScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── SessionDetailsScreen.tsx
│   │   ├── SessionsScreen.tsx
│   │   └── SplashScreen.tsx
│   ├── services/
│   ├── store/
│   ├── theme/
│   │   └── colors.ts
│   ├── types/
│   └── utils/
├── supabase/
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Navigation Structure

TutorHub uses React Navigation with stack navigation for individual screens and bottom tab navigation for the main application.

```text
Splash Screen
│
├── Authentication Stack
│   ├── Login
│   └── Register
│
└── Main Application
    ├── Sessions
    │   ├── Sessions List
    │   ├── Session Details
    │   └── Book Session
    │
    ├── My Bookings
    │
    └── Profile
```

### Route Parameters

| Screen | Parameters |
|---|---|
| Splash Screen | None |
| Login | None |
| Register | None |
| Sessions | None |
| Session Details | `{ sessionId: number }` |
| Book Session | `{ sessionId: number }` |
| My Bookings | None |
| Profile | None |

The selected session ID is passed to the corresponding details and booking screens.

## State Management

TutorHub separates application state according to its purpose.

| State | Management | Purpose |
|---|---|---|
| Authentication | AuthContext and Supabase Auth | Manage the signed-in student |
| Search and category filters | Zustand | Maintain shared filtering preferences |
| Tutoring sessions | TanStack React Query | Retrieve and cache session information |
| Bookings | TanStack React Query | Manage booking data and server updates |
| Form inputs | Local component state | Manage user input and validation |
| Profile photo | AsyncStorage | Preserve locally selected photos |
| Theme colors | colors.ts | Maintain consistent application styling |

## Database

TutorHub uses Supabase as its backend service.

### Sessions Table

The sessions table stores available peer tutoring sessions.

| Column | Description |
|---|---|
| id | Session identifier |
| subject | Tutoring subject |
| tutor | Assigned tutor |
| category | Subject category |
| description | Session description |
| day | Scheduled day |
| start_time | Starting time |
| end_time | Ending time |
| room | Tutoring venue |
| lat | Latitude |
| lng | Longitude |
| seats | Available seats |
| color | Session category color |

### Bookings Table

The bookings table stores student reservations.

| Column | Description |
|---|---|
| id | Booking identifier |
| user_id | Authenticated user identifier |
| session_id | Selected session identifier |
| student_id | Student identification number |
| topic | Requested learning topic |
| checked_in | Attendance status |
| created_at | Booking creation timestamp |

### Row Level Security

Supabase Row Level Security is used to protect student booking records.

The intended booking policies allow authenticated students to access and manage only their own records through the following ownership condition:

```sql
auth.uid() = user_id
```

The SELECT, INSERT, UPDATE, and DELETE policies should be verified in the Supabase dashboard.

## Schedule Conflict Detection

TutorHub checks whether a selected tutoring session overlaps with an existing booking.

Two sessions conflict when:

- Both sessions occur on the same day.
- The first session starts before the second session ends.
- The second session starts before the first session ends.

```typescript
firstStart < secondEnd &&
secondStart < firstEnd
```

Sessions on different days do not conflict. Sessions that only touch at their starting and ending times do not conflict.

### Example

| Subject | Day | Schedule |
|---|---|---|
| Data Structures | Monday | 3:00 PM - 4:30 PM |
| Calculus 1 | Monday | 3:30 PM - 5:00 PM |

The two sessions overlap between 3:30 PM and 4:30 PM. TutorHub detects the conflict and informs the student before completing the booking.

## Application Enhancement

### Favorite Tutoring Sessions

If enabled in the current implementation, the favorites feature allows students to identify and quickly access tutoring sessions they are interested in.

This helps students organize preferred subjects and find relevant tutoring sessions more conveniently.

## GPS Check-In

TutorHub uses Expo Location to retrieve the student's current geographical coordinates.

The Haversine formula calculates the distance between the student's location and the assigned tutoring venue.

A student can successfully check in when their distance from the tutoring venue is within 200 meters.

Location permission is required to perform this feature.

## Reminder Notifications

TutorHub uses Expo Notifications to schedule local reminders for booked tutoring sessions.

Students can activate or cancel scheduled reminders using the available reminder action.

A notification includes information about the selected tutoring session.

## Profile Management

The Profile screen allows students to:

- View account information.
- Choose a photo from the device gallery.
- Capture a profile photo using the camera.
- Remove the selected profile photo.
- Log out of the application.

## Installation and Setup

### Requirements

- Node.js compatible with the project's Expo SDK
- npm
- Visual Studio Code
- Expo Go
- Android device
- Supabase account

### Step 1: Install Dependencies

Open the project folder and run:

```bash
npm install
```

### Step 2: Configure Environment Variables

Create a local environment file using `.env.example`.

For Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Configure the following environment variables:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_KEY=your_supabase_publishable_key
```

Replace the placeholder values with the corresponding Supabase project credentials.

Do not upload the real `.env` file or Supabase service role key to GitHub.

### Step 3: Configure Supabase

Open the Supabase SQL Editor and execute the database schema provided in the project's `supabase` folder.

The schema should contain the required tables, sample tutoring sessions, and Row Level Security policies.

### Step 4: Run the Application

```bash
npx expo start
```

Scan the generated QR code using Expo Go.

## Demo Account

A demonstration account can be created through the Create Account screen.

1. Register a student account.
2. Confirm the email address if required.
3. Log in using the registered credentials.
4. Browse and book tutoring sessions.

Dedicated demonstration credentials should be provided privately to the instructor.

## Testing and Verification

The project contains a testing directory for application tests.

### Run Automated Tests

```bash
npm test -- --runInBand
```

### TypeScript Verification

```bash
npx tsc --noEmit
```

### Expo Project Verification

```bash
npx expo-doctor
```

### Manual Testing Checklist

- [ ] Student registration
- [ ] Login and logout
- [ ] Search functionality
- [ ] Category filtering
- [ ] Session details navigation
- [ ] Booking form validation
- [ ] Schedule conflict detection
- [ ] Booking creation
- [ ] GPS check-in
- [ ] Reminder notification
- [ ] Booking cancellation
- [ ] Profile photo selection and camera
- [ ] Authentication persistence
- [ ] Booking privacy between accounts
- [ ] Android APK installation

## Debugging Story

### Problem Encountered

Describe an actual application error encountered during development.

### Reproduce

Explain the steps that caused the error.

### Locate

Identify the affected source file or configuration using the error messages and debugging tools.

### Explain

Describe the reason the error occurred.

### Fix

Explain the changes made and the verification performed to confirm that the problem was resolved.

## Android APK

| Information | Details |
|---|---|
| Application Name | TutorHub |
| Developer | Angie Monte Cuarteros |
| Platform | Android |
| Build Service | Expo EAS Build |
| Distribution | Preview APK |

### Download Application

[Download TutorHub Android APK](https://expo.dev/accounts/cuartz/projects/tutorhub/builds/cfb6697d-a1fe-473f-904d-6ac7cbc6e796)

### Installation Instructions

1. Open the download link on an Android device.
2. Download the APK file.
3. Allow installation from the selected source if prompted.
4. Install TutorHub.
5. Open the application.
6. Register or log in using a student account.

The standalone APK does not require Expo Go or a running development server.

## Build and Deployment

Generate an Android preview APK using Expo EAS Build:

```bash
eas build --platform android --profile preview
```

## Conclusion

TutorHub provides students with an organized platform for discovering and attending peer tutoring sessions.

The application combines mobile development, database integration, authentication, state management, GPS-based attendance, local notifications, and schedule conflict detection.

## Developer

**Angie Monte Cuarteros**

IT313 – Mobile Programming

University of Science and Technology of Southern Philippines

Performance Innovative Task – TutorHub