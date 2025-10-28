# React Native Chat App

A real-time chat application built with React Native, Expo, TypeScript, and Supabase.

## Features

- 🔐 User authentication (Sign up/Login)
- 👥 Search for users by username
- 💬 Real-time messaging
- 👤 User profiles
- 🗑️ Delete chats
- 🎯 TypeScript for type safety

## Tech Stack

- **Frontend**: React Native with Expo
- **Language**: TypeScript
- **Backend**: Supabase (PostgreSQL + Real-time)
- **Navigation**: React Navigation
- **State Management**: React Context

## Setup Instructions

### Prerequisites

- Node.js
- Expo CLI
- Supabase account

### Installation

1. Clone the repository:
\`\`\`bash
git clone <your-repository-url>
cd chatapp
\`\`\`

2. Install dependencies:
\`\`\`bash
npm install
\`\`\`

3. Set up Supabase:
   - Create a new project at [Supabase](https://supabase.com)
   - Run the SQL schema from the setup instructions
   - Update Supabase credentials in \`src/lib/supabase.ts\`

4. Start the development server:
\`\`\`bash
npx expo start
\`\`\`

## Screens

- **Login Screen**: User authentication
- **Home Screen**: Chat list and user search
- **Chat Screen**: Real-time messaging
- **Profile Screen**: User profile and settings

## License

This project is licensed under the MIT License.