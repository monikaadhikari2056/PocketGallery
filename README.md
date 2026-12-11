
# Pocket Gallery

## Project Overview

Pocket Gallery is a mobile application developed using
React Native and Expo for the User Interface course
at Savonia University of Applied Sciences.

The application allows users to explore artworks from
the Cleveland Museum of Art and manage a personal gallery.

## Features

- Search museum artworks
- Display artworks in a grid layout
- View artwork details
- Save and remove favourite artworks
- Load more artworks using pagination
- Personal photo gallery
- Camera and photo selection
- Large text mode
- High contrast mode
- Persistent accessibility settings
- Local data storage

## Target Users

### Raili

Raili has poor eyesight. The application provides
large text, high contrast colours, clear navigation
and accessible buttons.

### Mikko

Mikko has a poor internet connection, limited mobile
data and uses the application with one hand.
Pagination and local storage help address his needs.

## Technologies Used

- React Native
- TypeScript
- Expo SDK 58
- Expo package version ~58.1.1
- AsyncStorage
- Cleveland Museum of Art Open Access API
- Git and GitHub

## Installation

Install the project dependencies:

    npm install

Start the application:

    npx expo start

For Windows PowerShell, if scripts are blocked:

    npx.cmd expo start

For network connection problems:

    npx.cmd expo start --tunnel

Scan the QR code using Expo Go on a mobile phone.

## Project Structure

- App.tsx - Main application and navigation
- PersonalGallery.tsx - Personal photo gallery
- screens/ - Application screens
- services/ - Museum API service
- db/ - Database and schema
- design/ - Design sketches and decision records
- assets/ - Application assets

## Testing

The application was opened and tested on an iPhone
using Expo Go.

The TypeScript check was completed without errors.

Further testing includes network error recovery,
offline persistence and accessibility.

## Developer

Monika Adhikari

Internet of Things Engineering

Savonia University of Applied Sciences

2026
