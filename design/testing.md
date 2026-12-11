# Pocket Gallery - Testing Report

## 1. Testing Overview

The purpose of testing was to check the functionality,
usability, accessibility and offline capabilities
of the Pocket Gallery application.

## 2. Testing Environment

- Device: iPhone
- Platform: iOS
- Development framework: React Native and Expo
- Testing application: Expo Go
- Testing method: Manual functional testing
- Testing date: 11 December 2026

## 3. Testing Results

| ID | Test | Expected Result | Status |
|---|---|---|---|
| T01 | Artwork search | Relevant artworks are displayed | Passed |
| T02 | Load More | Additional artworks are displayed | Passed |
| T03 | Favourite persistence | Favourites remain saved after restart | Passed |
| T04 | Add personal photos | Photos appear in the gallery | Passed |
| T05 | Delete photos | Selected photos are removed | Passed |
| T06 | Share photos | Photo sharing works correctly | Passed |
| T07 | Large text | Text size increases | Passed |
| T08 | High contrast | High contrast colours are displayed | Passed |
| T09 | Offline access | Saved content remains accessible | Passed |

## 4. Accessibility Testing

Large text and high contrast settings were tested.

Both features worked correctly during manual testing.

These features support users such as Raili, who
benefit from improved readability.

## 5. Offline Testing

Saved content was tested without an internet connection.

The saved content remained accessible.

This feature supports users such as Mikko, who
may have limited internet connectivity.

## 6. Technical Testing

TypeScript was checked using:

npx.cmd tsc --noEmit

No TypeScript errors were reported during the check.

The application was successfully launched on an
iPhone using Expo Go.

## 7. Limitations

Testing was performed on an iPhone.

Android compatibility has not been verified.

New museum artwork searches require internet access.

Data saver performance and mobile data consumption
require further testing.

Independent usability testing with other users
has not been documented.

## 8. Testing Summary

- Total documented functional tests: 9
- Passed: 9
- Failed: 0

## 9. Conclusion

The tested features of Pocket Gallery worked correctly.

The application supports museum artwork exploration,
personal photo management, persistent favourites,
accessibility settings and offline access to saved
content.

Further testing on different devices and with
additional users would help improve the application.