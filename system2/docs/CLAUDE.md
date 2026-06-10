# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a location-based attendance management system (위치 기반 근태 관리 시스템) built for both desktop and mobile devices. It's a Korean-language system that tracks employee attendance using GPS location verification.

## Technology Stack

### Frontend
- **Vanilla JavaScript (ES6+)** - Main application logic in `script.js`
- **HTML5** - Multiple page interfaces (`index.html`, `mobile.html`, `test.html`, etc.)
- **CSS3** - Responsive design in `styles.css`
- **Geolocation API** - GPS-based attendance tracking

### Backend
- **PHP 7.4+** - RESTful API in `api.php`
- **SQLite** - Local database (`attendance_system.db`)
- **PDO** - Database abstraction layer

## Core Architecture

### Database Layer (`config.php`)
- SQLite database with automatic table creation
- Three main tables: `employees`, `attendance_records`, `school_location`
- Uses PDO with prepared statements for security

### API Layer (`api.php`)
- RESTful endpoints: `/employees`, `/attendance`, `/school-location`, `/admin`, `/sync`
- CORS-enabled for cross-origin requests
- JSON request/response format

### Frontend Architecture (`script.js`)
- Dual-mode operation: online (server) + offline (localStorage)
- Role-based UI: Admin vs Employee interfaces
- Real-time GPS location tracking and validation
- Automatic data synchronization

## Key Development Commands

### Database Setup
```bash
# Initialize database and tables
php create-db.php
```

### Testing and Debugging
```bash
# Test API connectivity and system status
# Open test.html in browser for interactive testing

# Debug API endpoints
php debug-api.php

# Check user data
php check-users.php

# Test data synchronization
php test-sync.php
```

### File Structure
- `index.html` - Main application interface
- `mobile.html` - Mobile-optimized version
- `test.html` - System testing and setup interface
- `script.js` - Core application logic (2000+ lines)
- `api.php` - Backend API (300+ lines)
- `config.php` - Database configuration and table management
- `styles.css` - Complete responsive styling

## Development Patterns

### Location-Based Features
- Uses Haversine formula for distance calculation
- Configurable school location and radius settings
- GPS permission handling with detailed error messages

### Data Synchronization
- Automatic online/offline mode detection
- localStorage backup when server unavailable
- Manual sync functionality via test interface

### Security Practices
- SQL injection prevention via PDO prepared statements
- Input sanitization and validation
- No hardcoded credentials (configured in `config.php`)

### Korean Language Support
- All UI text in Korean
- UTF-8 encoding throughout
- Korean error messages and user feedback

## Testing

Access `test.html` for comprehensive system testing:
- Database connectivity verification
- API endpoint testing
- Data synchronization testing
- Location permission testing

## Mobile Optimization

The system is fully responsive with:
- Touch-friendly UI (44px+ touch targets)
- Mobile-specific HTML template (`mobile.html`)
- Progressive Web App features
- Cross-platform GPS functionality