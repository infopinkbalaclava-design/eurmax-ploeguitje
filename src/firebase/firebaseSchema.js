// Firebase Schema for Work Shift Manager

// Teams Collection
// Document ID: Auto-generated
// Fields:
// - name: string
// - description: string
// - logo: string (URL to team logo/avatar)
// - members: array of member document references
// - shifts: array of shift document references
// - announcements: array of objects { title: string, content: string, date: timestamp }

// Members Collection
// Document ID: Auto-generated
// Fields:
// - name: string
// - email: string (unique)
// - role: string (e.g., 'Head Admin', 'Admin', 'Member')
// - team: document reference to a team

// Shifts Collection
// Document ID: Auto-generated
// Fields:
// - team: document reference to a team
// - date: timestamp
// - startTime: string (e.g., '09:00 AM')
// - endTime: string (e.g., '05:00 PM')
// - assignedMembers: array of member document references

// Roles Collection
// Document ID: Auto-generated
// Fields:
// - name: string (e.g., 'Head Admin', 'Admin', 'Member')
// - permissions: array of strings (e.g., ['manage_team', 'view_schedule'])
