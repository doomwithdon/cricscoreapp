# Cricket Tournament Management System

A comprehensive web and mobile application for managing cricket tournaments, teams, players, matches, and real-time scoring.

## Features

### 🏏 Core Features
- **League Management**: Create and manage cricket leagues with role-based access control
- **Tournament Organization**: Schedule knockout, league, and mixed-format tournaments
- **Team & Player Management**: Register teams, manage player rosters and profiles
- **Match Scheduling**: Schedule matches with venues, umpires, and timing
- **Real-time Scoring**: Live ball-by-ball scoring with WebSocket updates
- **Comprehensive Statistics**: Detailed player and team statistics with performance analytics
- **Multi-platform Support**: Web application and Android mobile app

### 📱 Mobile App Features
- Live scoring during matches
- Offline mode for basic functionality
- Push notifications for match updates
- Touch-optimized interface for quick data entry
- Photo uploads for teams and players

### 🌐 Web Application Features
- Dashboard with overview and quick actions
- Detailed league and tournament management
- Advanced statistics and reporting
- Export functionality for data
- Responsive design for all devices

## Technology Stack

### Backend
- **Node.js** with Express.js
- **PostgreSQL** database
- **Socket.IO** for real-time features
- **JWT** authentication
- **Bcrypt** for password hashing

### Frontend (Web)
- **React** 18 with Hooks
- **Material-UI** components
- **React Router** for navigation
- **React Query** for API state management
- **Chart.js** for statistics visualization

### Mobile App (Android)
- **React Native** with Expo
- **React Navigation** for mobile navigation
- **AsyncStorage** for local data
- **Vector Icons** for UI elements
- **React Native Paper** components

## Project Structure

```
cricket-score/
├── backend/                 # Node.js API server
│   ├── config/             # Database and app configuration
│   ├── routes/             # API route handlers
│   ├── middleware/         # Authentication and validation
│   ├── utils/              # Utility functions
│   ├── database/           # Database schema and migrations
│   └── scripts/            # Database scripts
├── frontend/               # React web application
│   ├── src/
│   │   ├── components/     # Reusable React components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React Context providers
│   │   ├── services/       # API service functions
│   │   └── hooks/          # Custom React hooks
│   └── public/             # Static assets
└── mobile-app/             # React Native Android app
    ├── src/
    │   ├── screens/        # Mobile app screens
    │   ├── components/     # Mobile UI components
    │   ├── navigation/     # Navigation configuration
    │   ├── services/       # API services
    │   └── context/        # App context providers
    └── android/            # Android-specific files
```

## Installation & Setup

### Prerequisites
- Node.js 16+ 
- PostgreSQL 12+
- npm or yarn
- Android Studio (for mobile development)

### Database Setup
1. Install PostgreSQL and create a database:
```sql
CREATE DATABASE cricket_tournament;
CREATE USER cricket_user WITH PASSWORD 'cricket_password';
GRANT ALL PRIVILEGES ON DATABASE cricket_tournament TO cricket_user;
```

2. Run database migration:
```bash
cd backend
npm install
npm run db:migrate
```

### Backend Setup
1. Navigate to backend directory and install dependencies:
```bash
cd backend
npm install
```

2. Configure environment variables:
```bash
cp .env.example .env
# Edit .env with your database configuration
```

3. Start the development server:
```bash
npm run dev
```

The backend API will run on `http://localhost:5000`

### Frontend Setup
1. Navigate to frontend directory and install dependencies:
```bash
cd frontend
npm install
```

2. Start the development server:
```bash
npm start
```

The web app will run on `http://localhost:3000`

### Mobile App Setup
1. Navigate to mobile-app directory and install dependencies:
```bash
cd mobile-app
npm install
```

2. Start the Metro bundler:
```bash
npm start
```

3. In a new terminal, run the Android app:
```bash
npm run android
```

## API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login

### Leagues
- `GET /api/leagues` - Get user's leagues
- `POST /api/leagues` - Create new league
- `GET /api/leagues/:id` - Get league details
- `PUT /api/leagues/:id` - Update league
- `DELETE /api/leagues/:id` - Delete league

### Tournaments
- `GET /api/leagues/:leagueId/tournaments` - Get league tournaments
- `POST /api/leagues/:leagueId/tournaments` - Create tournament
- `PUT /api/leagues/:leagueId/tournaments/:id` - Update tournament
- `DELETE /api/leagues/:leagueId/tournaments/:id` - Delete tournament

### Teams & Players
- `GET /api/leagues/:leagueId/teams` - Get league teams
- `POST /api/leagues/:leagueId/teams` - Create team
- `GET /api/leagues/:leagueId/teams/:teamId/players` - Get team players
- `POST /api/leagues/:leagueId/teams/:teamId/players` - Add player

### Matches & Scoring
- `GET /api/leagues/:leagueId/matches` - Get matches
- `POST /api/leagues/:leagueId/matches/:matchId/start` - Start match
- `POST /api/leagues/:leagueId/matches/:matchId/ball` - Record ball event
- `GET /api/leagues/:leagueId/matches/:matchId/scorecard` - Get scorecard

## Database Schema

The application uses PostgreSQL with the following main tables:
- `users` - User accounts and authentication
- `leagues` - League information
- `league_members` - League membership with roles
- `tournaments` - Tournament details and formats
- `teams` - Team information
- `players` - Player profiles
- `matches` - Match schedules and results
- `innings` - Individual innings data
- `batting_scores` - Batting performance per innings
- `bowling_figures` - Bowling performance per innings
- `ball_events` - Ball-by-ball events for live scoring
- `player_statistics` - Aggregated player statistics
- `team_statistics` - Team performance data

## Real-time Features

The application uses Socket.IO for real-time updates:
- Live match scoring updates
- Score changes broadcast to connected clients
- Match status notifications
- Live leaderboard updates

## Deployment

### Backend Deployment
1. Set up production database
2. Configure environment variables for production
3. Build and deploy using PM2 or similar process manager:
```bash
npm run build
pm2 start ecosystem.config.js
```

### Frontend Deployment
1. Build the React app:
```bash
npm run build
```
2. Deploy the build folder to a web server or CDN

### Mobile App Deployment
1. Build the APK:
```bash
cd android
./gradlew assembleRelease
```
2. Upload to Google Play Store or distribute manually

## Security Features

- JWT token-based authentication
- Password hashing with bcrypt
- Role-based access control (Owner, Admin, Member)
- Input validation and sanitization
- SQL injection prevention with parameterized queries
- CORS configuration for API security

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Create an issue in the GitHub repository
- Email: support@cricketscore.com
- Check the documentation at docs.cricketscore.com

## Roadmap

- [ ] iOS app development
- [ ] Live streaming integration
- [ ] Advanced analytics dashboard
- [ ] Multiple language support
- [ ] Video highlights upload
- [ ] Weather integration for match scheduling
- [ ] Integration with cricket scoring devices