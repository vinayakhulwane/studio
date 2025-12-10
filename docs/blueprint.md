# **App Name**: IngeniLearn

## Core Features:

- Interactive Lessons: JSON-driven lessons with various step types (info, numeric_input, open_text, etc.)
- Admin User Management: Create, reset password, update user metadata (name, role, active/inactive), and deactivate/delete user accounts with superadmin/admin roles.
- Role-Based Access Control: Restrict access to lessons and admin functions based on user roles (superadmin, admin, instructor, student).
- Lesson Protection: Admins can mark lessons as 'protected', restricting deletion/modification to superadmins.
- Admin Lesson Management: Create, update, delete, preview, export (JSON), and bulk upload (JSON) lessons with validation.
- Personalized Learning Dashboard: Users can view their usage history and progress (lessons started, attempts, accuracy, time spent) with export option.
- Adaptive Revision Tips: LLM tool generates personalized revision tips based on the user's incorrect-step patterns. Note: a generative tool analyzes user performance, selects/combines from a bank of revision tips, and suggests where to focus review.

## Style Guidelines:

- Primary color: Deep indigo (#3F51B5) to invoke feelings of focus and intellect.
- Background color: Very light grey (#F5F5F5), to ensure readability and reduce eye strain.
- Accent color: Soft lavender (#C5CAE9) for highlighting interactive elements and providing subtle contrast.
- Headline font: 'Space Grotesk' sans-serif for headlines. Body font: 'Inter' sans-serif for the lesson contents and explanations.
- Code font: 'Source Code Pro' monospaced font for code examples in lessons.
- Clear and concise icons to represent lesson types and user actions.
- Clean and intuitive layout to ensure seamless navigation and lesson consumption.