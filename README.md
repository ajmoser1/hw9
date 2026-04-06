This is a simple habit tracker app built with Expo for iOS. It allows users to create and edit habits, track their completion, and aid their self-improvement journey. 

The first screen is the habit list screen, which starts off empty, then displays any habits the user has created. Each habit is displayed in a card with its name, description, and completion status. The user can tap on a habit to toggle its completion status, edit it, or delete it. It has a button at the bottom to create a new habit.

The second screen is the habit form screen, which allows users to create or edit a habit. It has a text input for the habit name, a text input for the habit description, and options for the completion type. It has a selector for the days of the week on which to track the habit.


To setup and run the app, the following dependencies are required:
- Expo CLI
- Node.js
- npm

Run the following commands to setup and run the app:
```bash
npm install
npx expo start
```

One thing I learned about mobile development is that we can use the device's native features, like the camera, accelerometer, GPS, and so forth. Although my app doesn't need any of the device's features, I can definitely see how useful they could be.